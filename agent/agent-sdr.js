#!/usr/bin/env node
'use strict';
/*
 * agent-sdr.js — Agent SDR d'Ultimate Remote.
 *
 * Tourne sur le PC de la station où un récepteur SDR (RX888 MkII…) est piloté par SDR++. Le module « IQ Exporter » de
 * SDR++ (mode Baseband, protocole TCP serveur, Int16) envoie l'IQ en local à cet agent ; l'agent en calcule le spectre
 * (FFT jusqu'à 2^20 points, environ 61 Hz par point à 64 MS/s) et n'envoie au serveur Ultimate Remote que les lignes
 * des vues demandées par les pages SDR ouvertes (bas, haut, nombre de points) : quelques ko/s au lieu des 256 Mo/s
 * de l'IQ. Liaison chiffrée (WSS) ouverte par l'agent lui-même : rien à ouvrir dans le routeur.
 * Sans page SDR ouverte, l'agent ne lit plus l'IQ (SDR++ n'envoie rien) et ne calcule rien.
 *
 * Utilisation :
 *   node agent-sdr.js --serveur https://votre-serveur --appairer ABCD-EFGH   appairage (une fois, code de la page SDR)
 *   node agent-sdr.js                                                        fonctionnement
 *   node agent-sdr.js --etat                                                 réglages, et essai de lecture de l'IQ (5 s)
 *   node agent-sdr.js --oublier                                              retire l'appairage de ce PC
 * Réglages (gardés dans agent-sdr.json à côté de ce programme) :
 *   --iq HÔTE:PORT     IQ Exporter de SDR++ (défaut 127.0.0.1:1234)
 *   --centre MHZ       fréquence centrale de SDR++ (défaut : la moitié du débit, soit 32 MHz à 64 MS/s : 0 à 64 MHz)
 *   --debit MS/S       débit de l'IQ (défaut : mesuré)
 *   --bande A-B        plage montrée, en MHz (défaut 0-60)
 *   --ips N            images par seconde (défaut 10)
 *   --fft-max N        FFT de 2^N points au plus (défaut 20 ; 21 pour plus de détail si le PC suit)
 *   --nom NOM          nom de ce PC dans la remote
 *
 * Sans dépendance : Node.js 22 ou plus.
 */
const fs = require('fs');
const os = require('os');
const net = require('net');
const path = require('path');
const { Worker } = require('worker_threads');

const AGENT_VERSION = 1;
const argv = process.argv.slice(2);
const arg = (n) => { const i = argv.indexOf(n); return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : null; };
const has = (n) => argv.indexOf(n) >= 0;
const CFG_FILE = path.resolve(arg('--config') || process.env.RS_SDR_CONFIG || path.join(__dirname, 'agent-sdr.json'));
const log = (...a) => console.log(new Date().toISOString().slice(0, 19).replace('T', ' ') + ' ' + a.join(' '));

if (parseInt(process.versions.node, 10) < 22 || typeof WebSocket !== 'function') {
  console.error('Agent SDR : Node.js 22 ou plus est nécessaire (trouvé : ' + process.version + ').');
  process.exit(2);
}

// ------------------------------------------------------------------ réglages (fichier local)
function loadCfg() { try { return JSON.parse(fs.readFileSync(CFG_FILE, 'utf8')); } catch (e) { return {}; } }
function saveCfg(c) {
  const tmp = CFG_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(c, null, 2) + '\n', { mode: 0o600 });
  fs.renameSync(tmp, CFG_FILE);
}
function normServer(s) {
  s = String(s || '').trim().replace(/\/+$/, '');
  if (!s) return '';
  if (!/^[a-z]+:\/\//i.test(s)) s = 'https://' + s;
  return s;
}
const wsUrl = (server) => server.replace(/^http/i, 'ws') + '/ws';
const mhz = (v) => { const x = parseFloat(String(v).replace(',', '.')); return Number.isFinite(x) ? (x < 1e4 ? x * 1e6 : x) : null; };
function iqAddr(c) {
  const m = /^\[?([^\]]*?)\]?:(\d+)$/.exec(String(c.iq || '127.0.0.1:1234'));
  return m ? { host: m[1] || '127.0.0.1', port: Number(m[2]) } : { host: '127.0.0.1', port: 1234 };
}
function band(c) {
  const b = Array.isArray(c.band) ? c.band : [0, 60e6];
  return [Math.max(0, Number(b[0]) || 0), Math.max(1e5, Number(b[1]) || 60e6)];
}

// ------------------------------------------------------------------ calcul du spectre (fil d'exécution à part)
// FFT « quatre étapes » (N = N1 × N2, petites FFT qui tiennent dans le cache), fenêtre de Blackman-Harris,
// puissance moyennée (moyenne glissante) et remise dans l'ordre des fréquences (du bas au haut de la plage)
const WORKER = `
const { parentPort } = require('worker_threads');
function small(N) {
  const lg = Math.log2(N), rev = new Uint32Array(N), cs = new Float64Array(N / 2), sn = new Float64Array(N / 2);
  for (let i = 0; i < N; i++) { let r = 0, x = i; for (let b = 0; b < lg; b++) { r = (r << 1) | (x & 1); x >>= 1; } rev[i] = r; }
  for (let k = 0; k < N / 2; k++) { cs[k] = Math.cos(-2 * Math.PI * k / N); sn[k] = Math.sin(-2 * Math.PI * k / N); }
  return { N, rev, cs, sn };
}
function sfft(p, re, im) {
  const N = p.N, rev = p.rev, cs = p.cs, sn = p.sn;
  for (let i = 0; i < N; i++) { const j = rev[i]; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  for (let len = 2; len <= N; len <<= 1) {
    const h = len >> 1, st = N / len;
    for (let i = 0; i < N; i += len) for (let k = 0, w = 0; k < h; k++, w += st) {
      const a = i + k, b = a + h, wr = cs[w], wi = sn[w], tr = re[b] * wr - im[b] * wi, ti = re[b] * wi + im[b] * wr;
      re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
    }
  }
}
let P = null;
function plan(lg) {
  if (P && P.lg === lg) return P;
  P = null;
  const N = 1 << lg, N1 = 1 << (lg >> 1), N2 = N / N1, B = 8;
  const tw = new Float64Array(2 * N);
  for (let n1 = 0; n1 < N1; n1++) for (let k2 = 0; k2 < N2; k2++) { const a = -2 * Math.PI * n1 * k2 / N, t = 2 * (n1 * N2 + k2); tw[t] = Math.cos(a); tw[t + 1] = Math.sin(a); }
  // Fenêtre de Blackman-Harris (4 termes) : lobes secondaires à -92 dB (stations de radiodiffusion très fortes)
  const w = new Float32Array(N); let sw = 0;
  for (let i = 0; i < N; i++) { const x = 2 * Math.PI * i / (N - 1); w[i] = 0.35875 - 0.48829 * Math.cos(x) + 0.14128 * Math.cos(2 * x) - 0.01168 * Math.cos(3 * x); sw += w[i]; }
  const mk = (n) => { const a = []; for (let b = 0; b < B; b++) a.push([new Float64Array(n), new Float64Array(n)]); return a; };
  P = { lg, N, N1, N2, B, p1: small(N1), p2: small(N2), tw, w, sw, re: new Float64Array(N), im: new Float64Array(N), br: new Float64Array(N), bi: new Float64Array(N),
    or: new Float64Array(N), oi: new Float64Array(N), blk: mk(N2), blk2: mk(N1), avg: null };
  return P;
}
function fft4(P) {
  const { N1, N2, B, p1, p2, tw, re, im, br, bi, or, oi, blk, blk2 } = P;
  for (let c0 = 0; c0 < N1; c0 += B) {
    for (let n2 = 0; n2 < N2; n2++) { const o = n2 * N1 + c0; for (let b = 0; b < B; b++) { blk[b][0][n2] = re[o + b]; blk[b][1][n2] = im[o + b]; } }
    for (let b = 0; b < B; b++) {
      const n1 = c0 + b, xr = blk[b][0], xi = blk[b][1];
      sfft(p2, xr, xi);
      const ob = n1 * N2;
      for (let k2 = 0; k2 < N2; k2++) { const t = 2 * (ob + k2), wr = tw[t], wi = tw[t + 1]; br[ob + k2] = xr[k2] * wr - xi[k2] * wi; bi[ob + k2] = xr[k2] * wi + xi[k2] * wr; }
    }
  }
  for (let c0 = 0; c0 < N2; c0 += B) {
    for (let n1 = 0; n1 < N1; n1++) { const o = n1 * N2 + c0; for (let b = 0; b < B; b++) { blk2[b][0][n1] = br[o + b]; blk2[b][1][n1] = bi[o + b]; } }
    for (let b = 0; b < B; b++) sfft(p1, blk2[b][0], blk2[b][1]);
    for (let k1 = 0; k1 < N1; k1++) { const o = k1 * N2 + c0; for (let b = 0; b < B; b++) { or[o + b] = blk2[b][0][k1]; oi[o + b] = blk2[b][1][k1]; } }
  }
}
parentPort.on('message', (m) => {
  const t0 = Date.now();
  const p = plan(m.lg), N = p.N, s = new Int16Array(m.sab), w = p.w, k = 1 / 32768;
  for (let i = 0; i < N; i++) { p.re[i] = s[2 * i] * k * w[i]; p.im[i] = s[2 * i + 1] * k * w[i]; }
  fft4(p);
  // Puissance (pleine échelle d'une sinusoïde complexe = 1), remise en ordre : du bas (centre - débit/2) au haut
  const g = 1 / (p.sw * p.sw), out = new Float32Array(N), h = N >> 1, a = m.avg;
  if (!p.avg || m.reset) p.avg = null;
  const avg = p.avg || (p.avg = new Float64Array(N));
  const first = m.reset || !p.started;
  p.started = true;
  for (let i = 0; i < N; i++) {
    const v = (p.or[i] * p.or[i] + p.oi[i] * p.oi[i]) * g;
    avg[i] = first ? v : avg[i] + (v - avg[i]) * a;
    out[i < h ? i + h : i - h] = avg[i];
  }
  parentPort.postMessage({ pw: out, ms: Date.now() - t0, lg: m.lg }, [out.buffer]);
});
`;

// ------------------------------------------------------------------ lecture de l'IQ de SDR++ (IQ Exporter, TCP)
class IqIn {
  constructor() {
    this.sock = null; this.ok = false; this.err = ''; this.total = 0; this.cap = null;
    this.win = []; this.meas = 0; this.want = false; this.timer = null;
    this.rd = Buffer.allocUnsafe(1 << 20); // lecture sans nouvelle mémoire à chaque paquet (256 Mo/s)
    setInterval(() => this.tick(), 1000).unref();
  }
  start(addr) {
    this.want = true;
    this.addr = addr;
    if (this.sock) return;
    clearTimeout(this.timer);
    const sock = this.sock = net.connect({
      host: addr.host, port: addr.port,
      onread: { buffer: this.rd, callback: (n, buf) => { this.onData(n, buf); return true; } }
    });
    sock.setNoDelay(true);
    sock.on('connect', () => { this.ok = true; this.err = ''; this.total = 0; this.win = []; log('IQ : relié à SDR++ (' + addr.host + ':' + addr.port + ')'); });
    sock.on('error', (e) => { this.err = e.code === 'ECONNREFUSED' ? 'SDR++ : IQ Exporter pas en marche sur ' + addr.host + ':' + addr.port : e.message; });
    sock.on('close', () => {
      if (this.ok) log('IQ : liaison avec SDR++ fermée');
      this.ok = false; this.sock = null; this.meas = 0;
      if (this.cap) { const c = this.cap; this.cap = null; c.done(false); }
      if (this.want) this.timer = setTimeout(() => this.start(this.addr), 3000);
    });
  }
  stop() {
    this.want = false;
    clearTimeout(this.timer);
    if (this.sock) { try { this.sock.destroy(); } catch (e) { /* */ } }
  }
  onData(n, buf) {
    const c = this.cap;
    if (c) {
      let off = 0;
      // Début de la prise sur un échantillon entier (I et Q de 16 bits = 4 octets)
      if (c.got === 0 && this.total % 4) off = Math.min(n, 4 - (this.total % 4));
      const k = Math.min(n - off, c.need - c.got);
      if (k > 0) { buf.copy(c.u8, c.got, off, off + k); c.got += k; }
      if (c.got >= c.need) { this.cap = null; c.done(true); }
    }
    this.total += n;
  }
  /** n échantillons complexes, dans une mémoire partagée avec le calcul */
  capture(sab) {
    return new Promise((resolve) => {
      if (!this.ok) return resolve(false);
      this.cap = { u8: new Uint8Array(sab), need: sab.byteLength, got: 0, done: resolve };
    });
  }
  tick() {
    // Débit mesuré : octets des 3 dernières secondes / 4 (I et Q de 16 bits)
    this.win.push(this.total);
    if (this.win.length > 4) this.win.shift();
    if (this.ok && this.win.length >= 2) this.meas = (this.win[this.win.length - 1] - this.win[0]) / (this.win.length - 1) / 4;
  }
}
// Débits courants de SDR++ (RX888 : 4, 8, 16, 32, 64 MS/s) : le débit mesuré est arrondi à l'un d'eux s'il en est proche
const RATES = [0.25e6, 0.5e6, 1e6, 2e6, 2.4e6, 2.5e6, 3.2e6, 4e6, 5e6, 6e6, 8e6, 10e6, 12e6, 16e6, 20e6, 32e6, 40e6, 50e6, 64e6, 128e6];
function snapRate(r) {
  if (!(r > 0)) return 0;
  let best = 0, d = 1;
  for (const x of RATES) { const e = Math.abs(r - x) / x; if (e < d) { d = e; best = x; } }
  return d < 0.08 ? best : Math.round(r / 1000) * 1000;
}

// ------------------------------------------------------------------ fonctionnement permanent
function run() {
  let c = loadCfg();
  let ws = null, backoff = 5000, lastMsg = 0, updating = false;
  let views = [], noViewSince = Date.now();
  const iq = new IqIn();
  const worker = new Worker(WORKER, { eval: true });
  let busy = false, lgCur = 0, sab = null, msAvg = 0, lastInfo = '', lastStart = 0;
  worker.on('error', (e) => log('Calcul du spectre : ' + e.message));

  const rate = () => (c.rate > 0 ? c.rate : snapRate(iq.meas));
  const centre = (r) => (Number.isFinite(c.centre) ? c.centre : r / 2);
  function cover() {
    const r = rate(), ce = centre(r), [b0, b1] = band(c);
    return r > 0 ? { f0: Math.max(b0, ce - r / 2), f1: Math.min(b1, ce + r / 2), lo: ce - r / 2, r } : null;
  }
  // Taille de la FFT : assez fine pour la vue la plus zoomée (un point de FFT par point d'écran), 2^12 à 2^fftMax
  function lgFor(r) {
    let need = 12;
    for (const v of views) {
      const hz = (v.hi - v.lo) / v.n;
      need = Math.max(need, Math.ceil(Math.log2(r / Math.max(1, hz))));
    }
    return Math.min(Math.max(12, Math.min(21, Number(c.fftMax) || 20)), need);
  }
  const send = (o) => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); };
  function info(force) {
    const cv = cover(), r = rate();
    const i = { t: 'sdr_info', iq: iq.ok, rate: r || null, meas: Math.round(iq.meas) || null, centre: r ? centre(r) : null, f0: cv ? cv.f0 : null, f1: cv ? cv.f1 : null,
      fft: lgCur ? 1 << lgCur : null, binHz: lgCur && r ? r / (1 << lgCur) : null, ips: Number(c.ips) || 10, ms: Math.round(msAvg),
      src: 'SDR++ IQ Exporter ' + iqAddr(c).host + ':' + iqAddr(c).port, err: !iq.ok && views.length ? iq.err || 'liaison avec SDR++ en cours…' : '' };
    const s = JSON.stringify(Object.assign({}, i, { meas: Math.round((i.meas || 0) / 1e5) }));
    if (force || s !== lastInfo) { lastInfo = s; send(i); }
  }
  // Une image : prise de 2^lg échantillons, FFT, puis une ligne par vue
  async function frame() {
    if (busy || !views.length || !iq.ok) return;
    const r = rate();
    if (!(r > 0)) return; // débit pas encore mesuré
    busy = true;
    lastStart = Date.now();
    const lg = lgFor(r), N = 1 << lg, reset = lg !== lgCur;
    if (reset || !sab) { sab = new SharedArrayBuffer(N * 4); lgCur = lg; }
    const ok = await iq.capture(sab);
    if (!ok) { busy = false; return; }
    const res = await new Promise((resolve) => { worker.once('message', resolve); worker.postMessage({ sab, lg, reset, avg: 0.5 }); });
    msAvg = msAvg ? msAvg * 0.8 + res.ms * 0.2 : res.ms;
    const cv = cover();
    if (cv && res.lg === lgCur) for (const v of views) lineFor(v, res.pw, N, cv);
    busy = false;
  }
  // Ligne d'une vue : pour chaque point d'écran, le plus fort des points de FFT qu'il couvre ; 0 = pas de donnée
  const DB0 = -160, DBS = 0.625;
  function lineFor(v, pw, N, cv) {
    const out = Buffer.alloc(v.n), bin = cv.r / N, span = (v.hi - v.lo) / v.n;
    for (let i = 0; i < v.n; i++) {
      const fa = v.lo + i * span, fb = fa + span;
      if (fb <= cv.f0 || fa >= cv.f1) continue;
      const ka = (fa - cv.lo) / bin - 0.5, kb = (fb - cv.lo) / bin - 0.5;
      let p = 0;
      const a = Math.max(0, Math.ceil(ka)), b = Math.min(N - 1, Math.floor(kb));
      if (b >= a) { for (let k = a; k <= b; k++) if (pw[k] > p) p = pw[k]; }
      else { const x = Math.max(0, Math.min(N - 1, (ka + kb) / 2)), k0 = Math.floor(x), k1 = Math.min(N - 1, k0 + 1), t = x - k0; p = pw[k0] * (1 - t) + pw[k1] * t; }
      const db = 10 * Math.log10(p + 1e-30);
      out[i] = Math.max(1, Math.min(255, Math.round((db - DB0) / DBS)));
    }
    send({ t: 'sdr_line', id: v.id, lo: v.lo, hi: v.hi, db0: DB0, dbs: DBS, d: out.toString('base64') });
  }
  setInterval(() => {
    const per = 1000 / Math.max(1, Math.min(25, Number(c.ips) || 10));
    if (Date.now() - lastStart >= per - 5) frame().catch((e) => { busy = false; log('Image : ' + e.message); });
    // IQ lu seulement quand une page SDR est ouverte (15 s de grâce)
    if (views.length) { noViewSince = 0; if (!iq.want) iq.start(iqAddr(c)); }
    else if (!noViewSince) noViewSince = Date.now();
    else if (iq.want && Date.now() - noViewSince > 15000) { log('Plus de page SDR ouverte : lecture de l’IQ arrêtée'); iq.stop(); }
  }, 20);
  setInterval(() => info(false), 1000);
  setInterval(() => info(true), 15000);

  const connect = () => {
    c = loadCfg();
    if (!c.server || !c.id || !c.token) { log('Pas encore appairé : node agent-sdr.js --serveur https://votre-serveur --appairer CODE'); return setTimeout(connect, 15000); }
    log('Connexion à ' + c.server + '…');
    try { ws = new WebSocket(wsUrl(c.server)); } catch (e) { log('Erreur : ' + e.message); return retry(); }
    ws.onopen = () => { lastMsg = Date.now(); ws.send(JSON.stringify({ t: 'sdr_agent', id: c.id, token: c.token, name: c.name || os.hostname(), v: AGENT_VERSION })); };
    ws.onmessage = (ev) => {
      lastMsg = Date.now();
      let m; try { m = JSON.parse(ev.data); } catch (e) { return; }
      if (m.t === 'sdr_agent_ok') { backoff = 5000; log('Connecté au serveur'); info(true); if (m.agentV > AGENT_VERSION) selfUpdate(); }
      else if (m.t === 'sdr_agent_fail') log('Refusé par le serveur : ' + m.msg);
      else if (m.t === 'sdr_views' && Array.isArray(m.views)) {
        views = m.views.filter((v) => v && Number.isInteger(v.id) && Number.isFinite(v.lo) && Number.isFinite(v.hi) && v.hi > v.lo && v.n >= 64 && v.n <= 4096).slice(0, 16);
        log(views.length ? 'Vues demandées : ' + views.map((v) => (v.lo / 1e6).toFixed(3) + '–' + (v.hi / 1e6).toFixed(3) + ' MHz').join(', ') : 'Aucune page SDR ouverte');
      }
    };
    ws.onclose = (ev) => {
      log('Liaison fermée' + (ev && ev.reason ? ' : ' + ev.reason : ''));
      ws = null; views = [];
      // Un autre agent avec le même appairage a pris la place (agent lancé deux fois) : celui-ci s'arrête (code 3 :
      // agent-sdr.cmd ne le relance pas), sinon les deux se remplaceraient sans fin
      if (ev && ev.code === 4004) { log('Un autre agent SDR avec le même appairage est en service : cet agent s’arrête.'); iq.stop(); process.exit(3); }
      retry();
    };
    ws.onerror = () => { /* onclose suit */ };
  };
  const retry = () => { setTimeout(connect, backoff); backoff = Math.min(backoff * 2, 120000); };
  setInterval(() => {
    if (!ws || ws.readyState !== 1) return;
    if (Date.now() - lastMsg > 90000) { log('Serveur muet : reconnexion'); try { ws.close(); } catch (e) { /* */ } return; }
    send({ t: 'ping', ts: Date.now() });
  }, 30000);
  async function selfUpdate() {
    if (updating || has('--sans-maj')) return;
    updating = true;
    try {
      const r = await fetch(c.server + '/agent/agent-sdr.js', { signal: AbortSignal.timeout(30000) });
      const txt = await r.text();
      const mv = /const AGENT_VERSION = (\d+);/.exec(txt);
      if (r.status !== 200 || !mv || Number(mv[1]) <= AGENT_VERSION || !/^#!\/usr\/bin\/env node/.test(txt)) throw new Error('fichier inattendu');
      fs.writeFileSync(__filename + '.new', txt);
      fs.renameSync(__filename + '.new', __filename);
      log('Agent mis à jour (version ' + mv[1] + ') : redémarrage');
      process.exit(75); // agent-sdr.cmd (ou le service) relance l'agent
    } catch (e) { log('Mise à jour de l’agent impossible : ' + e.message); updating = false; }
  }
  log('Agent SDR ' + AGENT_VERSION + ' — réglages : ' + CFG_FILE);
  connect();
}

// ------------------------------------------------------------------ commandes ponctuelles
async function pair() {
  const c = loadCfg();
  const server = normServer(arg('--serveur') || c.server);
  const code = String(arg('--appairer') || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!server) { console.error('Indiquez le serveur : --serveur https://votre-serveur'); process.exit(2); }
  if (code.length !== 8) { console.error('Code d’appairage invalide : 8 lettres et chiffres, comme ABCD-EFGH (page SDR → ⚙ RX888 → Code d’appairage).'); process.exit(2); }
  const name = String(arg('--nom') || c.name || os.hostname()).slice(0, 40);
  const r = await new Promise((resolve) => {
    let ws;
    try { ws = new WebSocket(wsUrl(server)); } catch (e) { return resolve({ ok: false, msg: e.message }); }
    const t = setTimeout(() => { try { ws.close(); } catch (e) { /* */ } resolve({ ok: false, msg: 'pas de réponse du serveur' }); }, 20000);
    ws.onopen = () => ws.send(JSON.stringify({ t: 'sdr_agent_pair', code, name, v: AGENT_VERSION }));
    ws.onerror = () => { clearTimeout(t); resolve({ ok: false, msg: 'serveur injoignable (' + server + ')' }); };
    ws.onmessage = (ev) => {
      let m; try { m = JSON.parse(ev.data); } catch (e) { return; }
      if (m.t === 'sdr_agent_paired') { clearTimeout(t); resolve({ ok: true, m }); ws.close(); }
      if (m.t === 'sdr_agent_fail') { clearTimeout(t); resolve({ ok: false, msg: m.msg }); ws.close(); }
    };
  });
  if (!r.ok) { console.error('Appairage refusé : ' + r.msg); process.exit(1); }
  Object.assign(c, { server, id: r.m.id, token: r.m.token, name });
  saveCfg(c);
  console.log('Agent SDR appairé sur ' + server + ' (PC « ' + name + ' »).');
  await showState(c);
}
async function showState(c) {
  const a = iqAddr(c), [b0, b1] = band(c);
  console.log('Réglages   : ' + CFG_FILE);
  console.log('Serveur    : ' + (c.server || '(aucun)') + (c.token ? ' — appairé' : ' — pas appairé'));
  console.log('SDR++      : IQ Exporter sur ' + a.host + ':' + a.port + ' (Baseband, TCP serveur, Int16)');
  console.log('Plage      : ' + (b0 / 1e6) + ' à ' + (b1 / 1e6) + ' MHz ; centre ' + (Number.isFinite(c.centre) ? (c.centre / 1e6) + ' MHz' : 'la moitié du débit') + ' ; ' + (Number(c.ips) || 10) + ' images/s ; FFT 2^' + (Number(c.fftMax) || 20) + ' au plus');
  // Essai : 5 s de lecture de l'IQ, débit mesuré
  const iq = new IqIn();
  iq.start(a);
  await new Promise((r) => setTimeout(r, 5000));
  if (iq.ok) {
    const r = c.rate > 0 ? c.rate : snapRate(iq.meas);
    console.log('IQ         : reçu, ' + (iq.meas / 1e6).toFixed(2) + ' MS/s mesurés' + (r ? ' → débit ' + (r / 1e6) + ' MS/s, ' + ((Number.isFinite(c.centre) ? c.centre : r / 2) - r / 2) / 1e6 + ' à ' + ((Number.isFinite(c.centre) ? c.centre : r / 2) + r / 2) / 1e6 + ' MHz' : ''));
    if (iq.meas < 0.9 * r) console.log('             débit mesuré plus bas que prévu : ce PC ne suit peut-être pas (processeur, USB 3.0), ou SDR++ ne tourne pas en continu');
  } else console.log('IQ         : RIEN — ' + (iq.err || 'pas de liaison') + ' (dans SDR++ : Module Manager → iq_exporter, mode Baseband, TCP (Server), Int16, puis Start)');
  iq.stop();
  setTimeout(() => process.exit(0), 200);
}

// Réglages donnés sur la ligne de commande (aussi avec l'appairage) : gardés dans le fichier local
{
  const c = loadCfg();
  let ch = false;
  if (arg('--iq')) { c.iq = arg('--iq'); ch = true; }
  if (arg('--centre')) { c.centre = mhz(arg('--centre')); ch = true; }
  if (has('--centre-auto')) { delete c.centre; ch = true; }
  if (arg('--debit')) { const r = mhz(arg('--debit')); c.rate = r > 0 ? r : 0; ch = true; }
  if (arg('--bande')) { const m = /^([\d.,]+)\s*-\s*([\d.,]+)$/.exec(arg('--bande')); if (m) { c.band = [mhz(m[1]) || 0, mhz(m[2])]; ch = true; } }
  if (arg('--ips')) { c.ips = Math.max(1, Math.min(25, Number(arg('--ips')) || 10)); ch = true; }
  if (arg('--fft-max')) { c.fftMax = Math.max(12, Math.min(21, Number(arg('--fft-max')) || 20)); ch = true; }
  if (arg('--nom')) { c.name = String(arg('--nom')).slice(0, 40); ch = true; }
  if (arg('--serveur')) { c.server = normServer(arg('--serveur')); ch = true; }
  if (ch) saveCfg(c);
}
if (has('--appairer')) pair().catch((e) => { console.error(e.message); process.exit(1); });
else if (has('--etat')) showState(loadCfg());
else if (has('--oublier')) { const c = loadCfg(); delete c.token; delete c.id; saveCfg(c); console.log('Appairage retiré de ce PC (retirez-le aussi dans la page SDR : ⚙ RX888).'); }
else run();
