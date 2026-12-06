'use strict';
/*
 * freedata-modem.js — modem OFDM de la page FreeDATA : lib/bin/fdatad (codec2, modes réglés comme FreeDATA 0.18).
 *   FdRx : la BF du TRX (12 kHz) ramenée à 8 kHz et écoutée en continu sur les modes de FreeDATA ; trames reçues → onFrame
 *   FdTx : trames → signal (8 kHz du modem, rendu en 12 kHz pour la page Station), crête ramenée à 0,8
 * Processus séparés : un problème du modem ne touche pas le serveur.
 */
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { Resampler } = require('./freedv.js');

const WIN = process.platform === 'win32';
const BIN = path.join(__dirname, 'bin', 'fdatad' + (WIN ? '.exe' : ''));
function available(bin) {
  try { fs.accessSync(bin || BIN, WIN ? fs.constants.R_OK : fs.constants.X_OK); } catch (e) { return false; }
  return (process.platform === 'linux' || WIN) && process.arch === 'x64';
}
const RX_MODES = 'DATAC13,DATAC14,DATAC4,OFDM500,DATAC1,OFDM2438';

class FdRx {
  constructor(onFrame, onBusy, onLog, bin) {
    this.onFrame = onFrame; this.onBusy = onBusy || (() => {}); this.onLog = onLog || (() => {});
    this.bin = bin || BIN;
    this.proc = null;
  }
  start() {
    if (this.proc) return true;
    if (!available(this.bin)) return false;
    this.down = new Resampler(2, 3); // 12 → 8 kHz
    this.out = '';
    const p = spawn(this.bin, ['rx', RX_MODES], { stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true });
    this.proc = p;
    p.stdout.setEncoding('latin1');
    p.stdout.on('data', (d) => {
      this.out += d;
      if (this.out.length > 4e6) this.out = '';
      let i;
      while ((i = this.out.indexOf('\n')) >= 0) {
        const line = this.out.slice(0, i);
        this.out = this.out.slice(i + 1);
        let m;
        try { m = JSON.parse(line); } catch (e) { continue; }
        if (m.t === 'f') this.onFrame(m);
        else if (m.t === 'b') this.onBusy(!!m.on, m.m);
      }
    });
    p.stderr.setEncoding('latin1');
    p.stderr.on('data', (d) => this.onLog('FreeDATA (modem) : ' + String(d).trim().slice(0, 200)));
    p.stdin.on('error', () => {});
    p.on('exit', (code) => { if (this.proc === p) { this.proc = null; if (code) this.onLog('FreeDATA : modem arrêté (code ' + code + ')'); } });
    return true;
  }
  /** BF du TRX : Float32 (-1..1) à 12 kHz */
  feed(f12) {
    if (!this.proc) return;
    const f8 = this.down.process(f12);
    for (let o = 0; o < f8.length; o += 4096) {
      const n = Math.min(4096, f8.length - o);
      const b = Buffer.allocUnsafe(5 + 2 * n);
      b[0] = 65; b.writeUInt32LE(n, 1);
      for (let i = 0; i < n; i++) { let v = f8[o + i]; v = v > 1 ? 1 : v < -1 ? -1 : v; b.writeInt16LE(Math.round(v * 32767), 5 + 2 * i); }
      try { this.proc.stdin.write(b); } catch (e) { /* processus arrêté */ }
    }
  }
  /** Fin de notre émission : synchro des démodulateurs remise à zéro (comme FreeDATA avant d'émettre) */
  reset() {
    if (!this.proc) return;
    const b = Buffer.alloc(5); b[0] = 82;
    try { this.proc.stdin.write(b); } catch (e) { /* */ }
  }
  stop() {
    const p = this.proc;
    this.proc = null;
    if (p) { try { p.stdin.end(); } catch (e) {} setTimeout(() => { try { p.kill(); } catch (e) {} }, 1000); }
  }
}

class FdTx {
  constructor(bin) { this.bin = bin || BIN; this.proc = null; this.q = []; this.buf = Buffer.alloc(0); }
  ensure() {
    if (this.proc) return true;
    if (!available(this.bin)) return false;
    const p = spawn(this.bin, ['tx'], { stdio: ['pipe', 'pipe', 'ignore'], windowsHide: true });
    this.proc = p;
    this.buf = Buffer.alloc(0);
    p.stdout.on('data', (d) => { this.buf = Buffer.concat([this.buf, d]); this.drain(); });
    p.stdin.on('error', () => {});
    p.on('exit', () => {
      if (this.proc !== p) return;
      this.proc = null;
      for (const r of this.q.splice(0)) r.reject(new Error('modem FreeDATA arrêté'));
    });
    return true;
  }
  drain() {
    while (this.q.length) {
      const nl = this.buf.indexOf(10);
      if (nl < 0) return;
      const hdr = this.buf.subarray(0, nl).toString();
      if (/^ERR/.test(hdr)) { this.buf = this.buf.subarray(nl + 1); this.q.shift().reject(new Error(hdr.slice(4) || 'erreur')); continue; }
      const n = Number((/^OK (\d+)/.exec(hdr) || [])[1]);
      if (!Number.isFinite(n)) { this.buf = this.buf.subarray(nl + 1); this.q.shift().reject(new Error('réponse inattendue')); continue; }
      if (this.buf.length < nl + 1 + 2 * n) return;
      const raw = this.buf.subarray(nl + 1, nl + 1 + 2 * n);
      this.buf = this.buf.subarray(nl + 1 + 2 * n);
      const pcm = new Int16Array(n);
      for (let i = 0; i < n; i++) pcm[i] = raw.readInt16LE(2 * i);
      this.q.shift().resolve(pcm);
    }
  }
  /** Signal à 8 kHz (Int16Array) : frames = Buffers (sans CRC), opts { repeats, pauseMs, delayMs } */
  modulate(mode, frames, opts) {
    const o = opts || {};
    if (!this.ensure()) return Promise.reject(new Error('modem FreeDATA indisponible (lib/bin/fdatad)'));
    return new Promise((resolve, reject) => {
      this.q.push({ resolve, reject });
      const line = mode + ' ' + (o.repeats || 1) + ' ' + (o.pauseMs || 0) + ' ' + (o.delayMs || 0) + ' ' + frames.map((f) => Buffer.from(f).toString('hex')).join(',') + '\n';
      try { this.proc.stdin.write(line); } catch (e) { reject(e); }
    });
  }
  /** Même signal, en Float32 à 12 kHz, crête 0,8 (page Station) */
  async audio12(mode, frames, opts) {
    const p8 = await this.modulate(mode, frames, opts);
    const f8 = new Float32Array(p8.length);
    let pk = 1;
    for (let i = 0; i < p8.length; i++) { f8[i] = p8[i] / 32768; pk = Math.max(pk, Math.abs(p8[i])); }
    const up = new Resampler(3, 2);
    const pad = new Float32Array(f8.length + 240); // fin du filtre de rééchantillonnage
    pad.set(f8);
    const f12 = up.process(pad);
    let m = 1e-9;
    for (let i = 0; i < f12.length; i++) m = Math.max(m, Math.abs(f12[i]));
    const g = 0.8 / m;
    for (let i = 0; i < f12.length; i++) f12[i] *= g;
    return f12;
  }
  stop() { const p = this.proc; this.proc = null; if (p) try { p.kill(); } catch (e) {} }
}
module.exports = { FdRx, FdTx, available, BIN, RX_MODES };
