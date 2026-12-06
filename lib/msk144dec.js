'use strict';
/*
 * msk144dec.js — décodeur MSK144 en continu (diffusion météoritique), portage en JavaScript du décodeur temps réel
 * de WSJT-X : mskrtd.f90 (blocs de 7168 échantillons à 12 kHz, analysés toutes les 0,3 s), analytic.f90,
 * msk144spd.f90 (« pings » courts : 1 à 3 trames), msk144sync.f90 et msk144_freq_search.f90 (moyennes de 4 à
 * 7 trames), msk144decodeframe.f90 et le déballage des messages de 77 bits (packjt77.f90, unpack77).
 * Copyright Joe Taylor (K1JT), Steven Franke (K9AN) et l'équipe WSJT-X — GPL v3.
 * Les messages courts MSK40 (« <A B> R+05 ») et l'égalisation de phase apprise ne sont pas repris.
 *
 *   const d = new Msk144Stream({ period: 15, onDecode: (r) => … });  d.feed(float32 à 12 kHz, ms de l'échantillon 0)
 *   r = { slot: ms de début de période, utc: 'HHMMSS', db, dt: s dans la période, f: Hz, msg }
 */
const MSK = require('../public/js/msk144.js');

const FS = 12000, NSPM = 864, NZ = 7168, NFFT1 = 8192, STEP = NZ / 2;

// ------------------------------------------------------------------ FFT complexe (tailles 2^a · 3^b), non normalisée
const twCache = new Map();
function twiddles(n, sign) {
  const k = n + ':' + sign;
  let t = twCache.get(k);
  if (!t) {
    t = { re: new Float64Array(n), im: new Float64Array(n) };
    for (let i = 0; i < n; i++) { const a = sign * 2 * Math.PI * i / n; t.re[i] = Math.cos(a); t.im[i] = Math.sin(a); }
    twCache.set(k, t);
  }
  return t;
}
function fftRec(re, im, n, sign, off, stride, ore, oim, oo) {
  if (n === 1) { ore[oo] = re[off]; oim[oo] = im[off]; return; }
  const r = n % 2 === 0 ? 2 : 3, m = n / r;
  for (let q = 0; q < r; q++) fftRec(re, im, m, sign, off + q * stride, stride * r, ore, oim, oo + q * m);
  const tw = twiddles(n, sign);
  if (r === 2) {
    for (let k = 0; k < m; k++) {
      const a = oo + k, b = oo + m + k;
      const wr = tw.re[k], wi = tw.im[k];
      const xr = ore[b] * wr - oim[b] * wi, xi = ore[b] * wi + oim[b] * wr;
      const ur = ore[a], ui = oim[a];
      ore[a] = ur + xr; oim[a] = ui + xi; ore[b] = ur - xr; oim[b] = ui - xi;
    }
  } else {
    const t0r = new Float64Array(3), t0i = new Float64Array(3);
    for (let k = 0; k < m; k++) {
      const yr = [ore[oo + k], 0, 0], yi = [oim[oo + k], 0, 0];
      for (let q = 1; q < 3; q++) {
        const w = (q * k) % n, br = ore[oo + q * m + k], bi = oim[oo + q * m + k];
        yr[q] = br * tw.re[w] - bi * tw.im[w]; yi[q] = br * tw.im[w] + bi * tw.re[w];
      }
      for (let s = 0; s < 3; s++) {
        let sr = 0, si = 0;
        for (let q = 0; q < 3; q++) { const w = (q * s * m) % n; sr += yr[q] * tw.re[w] - yi[q] * tw.im[w]; si += yr[q] * tw.im[w] + yi[q] * tw.re[w]; }
        t0r[s] = sr; t0i[s] = si;
      }
      for (let s = 0; s < 3; s++) { ore[oo + s * m + k] = t0r[s]; oim[oo + s * m + k] = t0i[s]; }
    }
  }
}
/** Transformée en place ; sign -1 : directe, +1 : inverse (sans 1/n), comme four2a de WSJT-X */
function fft(re, im, sign) {
  const n = re.length, ore = new Float64Array(n), oim = new Float64Array(n);
  fftRec(re, im, n, sign, 0, 1, ore, oim, 0);
  re.set(ore); im.set(oim);
}

// ------------------------------------------------------------------ constantes
const PP = Float64Array.from({ length: 12 }, (_, i) => Math.sin(i * Math.PI / 12));
const RCW = Float64Array.from({ length: 12 }, (_, i) => (1 - Math.cos(i * Math.PI / 12)) / 2);
// Mot de synchro en forme d'onde (42 échantillons complexes)
const CB = (() => {
  const s8 = MSK.SYNC.map((x) => 2 * x - 1), re = new Float64Array(42), im = new Float64Array(42);
  for (let i = 0; i < 6; i++) im[i] = PP[6 + i] * s8[0];
  for (let i = 0; i < 12; i++) { im[6 + i] = PP[i] * s8[2]; im[18 + i] = PP[i] * s8[4]; im[30 + i] = PP[i] * s8[6]; }
  for (let i = 0; i < 12; i++) { re[i] = PP[i] * s8[1]; re[12 + i] = PP[i] * s8[3]; re[24 + i] = PP[i] * s8[5]; }
  for (let i = 0; i < 6; i++) re[36 + i] = PP[i] * s8[7];
  return { re, im };
})();
// Filtre passe-bande du signal analytique : cosinus surélevé autour de 1500 Hz (2000 bauds, β = 0,1)
const H = (() => {
  const df = FS / NFFT1, nh = NFFT1 / 2, h = new Float64Array(nh + 1), t = 1 / 2000, beta = 0.1;
  for (let i = 0; i <= nh; i++) {
    const f = Math.abs(i * df - 1500);
    h[i] = 1;
    if (f > (1 - beta) / (2 * t) && f <= (1 + beta) / (2 * t)) h[i] = 0.5 * (1 + Math.cos((Math.PI * t / beta) * (f - (1 - beta) / (2 * t))));
    else if (f > (1 + beta) / (2 * t)) h[i] = 0;
  }
  return h;
})();

/** Signal réel normalisé (NZ échantillons) → signal analytique filtré (NFFT1 échantillons complexes) */
function analytic(d) {
  const re = new Float64Array(NFFT1), im = new Float64Array(NFFT1), fac = 2 / NFFT1, nh = NFFT1 / 2;
  for (let i = 0; i < d.length; i++) re[i] = fac * d[i];
  fft(re, im, -1);
  for (let i = 0; i <= nh; i++) { re[i] *= H[i]; im[i] *= H[i]; }
  re[0] *= 0.5; im[0] *= 0.5;
  for (let i = nh + 1; i < NFFT1; i++) { re[i] = 0; im[i] = 0; }
  fft(re, im, 1);
  return { re, im };
}

// ------------------------------------------------------------------ synchronisation (recherche de fréquence)
/** msk144sync : meilleure fréquence et décalage du mot de synchro sur `nframes` trames moyennées selon `mask` */
function sync(c, base, nframes, ntol, delf, mask, npeaks, fc) {
  const n = nframes * NSPM, nlim = Math.round(ntol / delf);
  let navg = 0; for (const x of mask) navg += x;
  const fac = 1 / (48 * Math.sqrt(navg));
  let xmax = 0, bestf = 0, best = null;
  const ar = new Float64Array(NSPM), ai = new Float64Array(NSPM), xcc = new Float64Array(NSPM);
  for (let ifr = -nlim; ifr <= nlim; ifr++) {
    const ferr = ifr * delf;
    const dphi = 2 * Math.PI * -(fc + ferr) / FS, wsr = Math.cos(dphi), wsi = Math.sin(dphi);
    ar.fill(0); ai.fill(0);
    let wr = 1, wi = 0;
    for (let i = 0; i < n; i++) {
      const nr = wr * wsr - wi * wsi; wi = wr * wsi + wi * wsr; wr = nr;
      const fr = Math.floor(i / NSPM);
      if (!mask[fr]) continue;
      const k = i - fr * NSPM, xr = c.re[base + i], xi = c.im[base + i];
      ar[k] += wr * xr - wi * xi; ai[k] += wr * xi + wi * xr;
    }
    // Corrélation circulaire avec le mot de synchro (début de trame et 56 bits plus loin) : Σ conj(c)·cb
    let mx = 0;
    for (let sh = 0; sh < NSPM; sh++) {
      let sr = 0, si = 0;
      for (let j = 0; j < 42; j++) {
        const a = (sh + j) % NSPM, b = (sh + 336 + j) % NSPM;
        const xr = ar[a] + ar[b], xi = ai[a] + ai[b];
        sr += xr * CB.re[j] + xi * CB.im[j]; si += xr * CB.im[j] - xi * CB.re[j];
      }
      const v = Math.hypot(sr, si);
      xcc[sh] = v;
      if (v > mx) mx = v;
    }
    const xb = mx * fac;
    if (xb > xmax) { xmax = xb; bestf = ferr; best = { re: ar.slice(), im: ai.slice(), xcc: xcc.slice() }; }
  }
  if (!best) return null;
  const peaks = [], x = best.xcc;
  for (let p = 0; p < npeaks; p++) {
    let k = 0; for (let i = 1; i < NSPM; i++) if (x[i] > x[k]) k = i;
    peaks.push(k);
    for (let i = Math.max(0, k - 6); i <= Math.min(NSPM - 1, k + 8); i++) x[i] = 0;
  }
  return { ok: xmax >= 1.3, xmax, fest: fc + bestf, c: best, peaks };
}

// ------------------------------------------------------------------ décodage d'une trame
function decodeFrame(cr, ci, shift, ctx) {
  const c = (i) => (i + shift) % NSPM; // cshift(c, shift)
  let ar = 0, ai = 0, br = 0, bi = 0;
  for (let j = 0; j < 42; j++) {
    const a = c(j), b = c(336 + j);
    ar += cr[a] * CB.re[j] + ci[a] * CB.im[j]; ai += ci[a] * CB.re[j] - cr[a] * CB.im[j];
    br += cr[b] * CB.re[j] + ci[b] * CB.im[j]; bi += ci[b] * CB.re[j] - cr[b] * CB.im[j];
  }
  const ph = Math.atan2(ai + bi, ar + br), pr = Math.cos(ph), pi = -Math.sin(ph);
  const R = new Float64Array(NSPM), I = new Float64Array(NSPM);
  for (let i = 0; i < NSPM; i++) { const xr = cr[c(i)], xi = ci[c(i)]; R[i] = xr * pr - xi * pi; I[i] = xr * pi + xi * pr; }
  const sb = new Float64Array(144);
  for (let k = 0; k < 6; k++) sb[0] += I[k] * PP[6 + k] + I[NSPM - 6 + k] * PP[k];
  for (let k = 0; k < 12; k++) sb[1] += R[k] * PP[k];
  for (let i = 2; i <= 72; i++) {
    let s1 = 0, s2 = 0;
    for (let k = 0; k < 12; k++) { s1 += I[(i - 1) * 12 - 6 + k] * PP[k]; s2 += R[6 + (i - 1) * 12 - 6 + k] * PP[k]; }
    sb[2 * i - 2] = s1; sb[2 * i - 1] = s2;
  }
  // Mots de synchro : plus de 4 bits faux sur 16 → trame écartée
  let bad = 0;
  for (let i = 0; i < 8; i++) { const s = 2 * MSK.SYNC[i] - 1; if ((sb[i] >= 0 ? 1 : -1) !== s) bad++; if ((sb[56 + i] >= 0 ? 1 : -1) !== s) bad++; }
  if (bad > 4) return null;
  let sav = 0, s2av = 0;
  for (let i = 0; i < 144; i++) { sav += sb[i]; s2av += sb[i] * sb[i]; }
  sav /= 144; s2av /= 144;
  const ssig = Math.sqrt(Math.max(1e-12, s2av - sav * sav)), k2 = 2 / (0.6 * 0.6);
  const llr = new Float64Array(128);
  for (let i = 0; i < 48; i++) llr[i] = k2 * sb[8 + i] / ssig;
  for (let i = 0; i < 80; i++) llr[48 + i] = k2 * sb[64 + i] / ssig;
  const d = MSK.bpdecode(llr, 10);
  if (!d || d.nhard >= 18) return null;
  const b = d.bits77;
  const n3 = (b[71] << 2) | (b[72] << 1) | b[73], i3 = (b[74] << 2) | (b[75] << 1) | b[76];
  if ((i3 === 0 && (n3 === 1 || n3 === 3 || n3 === 4 || n3 > 5)) || i3 === 3 || i3 > 5) return null;
  const msg = unpack77(b, ctx);
  return msg ? { msg, bits: b } : null;
}

// ------------------------------------------------------------------ déballage des messages de 77 bits (unpack77)
const A38 = ' 0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ/', A37 = ' 0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ', A36 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const A10 = '0123456789', A27 = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ', A42 = ' 0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ+-./?';
const NTOKENS = 2063592, MAX22 = 4194304, MAXGRID4 = 32400;
function field(b, s, n) { let v = 0; for (let i = 0; i < n; i++) v = v * 2 + b[s + i]; return v; }
function fieldBig(b, s, n) { let v = 0n; for (let i = 0; i < n; i++) v = v * 2n + BigInt(b[s + i]); return v; }
/** Empreinte d'un indicatif sur m bits (ihashcall de WSJT-X) */
function ihashcall(call, m) {
  const c = (String(call).toUpperCase() + '             ').slice(0, 11);
  let n8 = 0n;
  for (let i = 0; i < 11; i++) { const j = A38.indexOf(c[i]); n8 = 38n * n8 + BigInt(j < 0 ? 0 : j); }
  return Number(((47055833459n * n8) & 0xffffffffffffffffn) >> BigInt(64 - m));
}
/** Tables des indicatifs entendus (empreintes 10, 12 et 22 bits) */
class HashTable {
  constructor() { this.h10 = new Map(); this.h12 = new Map(); this.h22 = new Map(); this.my = ''; }
  setMy(call) { this.my = String(call || '').toUpperCase(); if (this.my.length > 2) this.save(this.my, true); }
  save(call, mine) {
    let c = String(call || '').toUpperCase().replace(/[<>]/g, '').trim();
    if (c.length < 3 || c === '...') return;
    if (!mine) { this.h10.set(ihashcall(c, 10), c); this.h12.set(ihashcall(c, 12), c); }
    this.h22.delete(ihashcall(c, 22)); this.h22.set(ihashcall(c, 22), c);
    if (this.h22.size > 1000) this.h22.delete(this.h22.keys().next().value);
  }
  get(table, n) { const c = this[table].get(n); return c ? '<' + c + '>' : '<...>'; }
}
function unpack28(n28, ht) {
  if (n28 < NTOKENS) {
    if (n28 === 0) return 'DE';
    if (n28 === 1) return 'QRZ';
    if (n28 === 2) return 'CQ';
    if (n28 <= 1002) return 'CQ_' + String(n28 - 3).padStart(3, '0');
    if (n28 <= 532443) {
      let n = n28 - 1003;
      const i1 = Math.floor(n / 19683); n -= 19683 * i1;
      const i2 = Math.floor(n / 729); n -= 729 * i2;
      const i3 = Math.floor(n / 27), i4 = n - 27 * i3;
      return 'CQ_' + (A27[i1] + A27[i2] + A27[i3] + A27[i4]).trim();
    }
  }
  let n = n28 - NTOKENS;
  if (n < MAX22) return ht ? ht.get('h22', n) : '<...>';
  n -= MAX22;
  const i1 = Math.floor(n / (36 * 10 * 27 * 27 * 27)); n -= 36 * 10 * 27 * 27 * 27 * i1;
  const i2 = Math.floor(n / (10 * 27 * 27 * 27)); n -= 10 * 27 * 27 * 27 * i2;
  const i3 = Math.floor(n / (27 * 27 * 27)); n -= 27 * 27 * 27 * i3;
  const i4 = Math.floor(n / 729); n -= 729 * i4;
  const i5 = Math.floor(n / 27), i6 = n - 27 * i5;
  if (i1 > 36 || i2 > 35 || i3 > 9) return null;
  const c = (A37[i1] + A36[i2] + A10[i3] + A27[i4] + A27[i5] + A27[i6]).trim();
  if (!c || c.indexOf(' ') >= 0) return null;
  return c;
}
function grid4(n) {
  const j1 = Math.floor(n / 1800); n -= j1 * 1800;
  const j2 = Math.floor(n / 100); n -= j2 * 100;
  const j3 = Math.floor(n / 10), j4 = n - j3 * 10;
  if (j1 > 17 || j2 > 17) return null;
  return String.fromCharCode(65 + j1, 65 + j2, 48 + j3, 48 + j4);
}
function grid6(n) {
  const d = [18, 10, 10, 24, 24];
  const j = [];
  let m = n;
  for (let k = 0; k < 5; k++) { const w = d.slice(k).reduce((a, x) => a * x, 1); j.push(Math.floor(m / w)); m -= j[k] * w; }
  j.push(m);
  if (j[0] > 17 || j[1] > 17 || j[2] > 9 || j[3] > 9 || j[4] > 23 || j[5] > 23) return null;
  return String.fromCharCode(65 + j[0], 65 + j[1], 48 + j[2], 48 + j[3], 65 + j[4], 65 + j[5]);
}
function fmtRpt(v) { return (v >= 0 ? '+' : '-') + String(Math.abs(v)).padStart(2, '0'); }
/** 77 bits → texte du message (règles d'unpack77 de WSJT-X, cas reçus en MSK144), null si invalide */
function unpack77(b, ht) {
  const n3 = field(b, 71, 3), i3 = field(b, 74, 3);
  const my = ht && ht.my;
  if (i3 === 0 && n3 === 0) {
    let v = fieldBig(b, 0, 71), s = '';
    for (let i = 0; i < 13; i++) { s = A42[Number(v % 42n)] + s; v /= 42n; }
    s = s.trim();
    return s || null;
  }
  if (i3 === 0 && n3 === 5) {
    const t = [field(b, 0, 23), field(b, 23, 24), field(b, 47, 24)].map((x) => x.toString(16).toUpperCase().padStart(6, '0')).join('');
    return t.replace(/^0+/, '') || '0';
  }
  if (i3 === 1 || i3 === 2) {
    const n28a = field(b, 0, 28), ipa = b[28], n28b = field(b, 29, 28), ipb = b[57], ir = b[58], ig = field(b, 59, 15);
    let c1 = unpack28(n28a, ht);
    if (my && n28a - NTOKENS === ihashcall(my, 22)) c1 = '<' + my + '>';
    let c2 = unpack28(n28b, ht);
    if (!c1 || !c2) return null;
    if (/^CQ_/.test(c1)) c1 = 'CQ ' + c1.slice(3);
    const suf = i3 === 1 ? '/R' : '/P';
    if (c1.indexOf('<') < 0 && !/^(CQ|DE|QRZ)\b/.test(c1) && ipa) c1 += suf;
    if (c2.indexOf('<') < 0 && ipb) c2 += suf;
    if (c2.indexOf('<') < 0 && ht) ht.save(c2.replace(/\/[RP]$/, ''));
    let msg;
    if (ig <= MAXGRID4) {
      const g = grid4(ig);
      if (!g) return null;
      msg = c1 + ' ' + c2 + (ir ? ' R ' : ' ') + g;
      if (/^CQ /.test(msg) && ir) return null;
    } else {
      const irpt = ig - MAXGRID4;
      if (irpt === 1) msg = c1 + ' ' + c2;
      else if (irpt === 2) msg = c1 + ' ' + c2 + ' RRR';
      else if (irpt === 3) msg = c1 + ' ' + c2 + ' RR73';
      else if (irpt === 4) msg = c1 + ' ' + c2 + ' 73';
      else {
        let snr = irpt - 35;
        if (snr > 50) snr -= 101;
        msg = c1 + ' ' + c2 + ' ' + (ir ? 'R' : '') + fmtRpt(snr);
      }
      if (/^CQ /.test(msg) && irpt >= 2) return null;
    }
    if (/^CQ </.test(msg)) return null;
    return msg;
  }
  if (i3 === 4) {
    const n12 = field(b, 0, 12), iflip = b[70], nrpt = field(b, 71, 2), icq = b[73];
    let n58 = fieldBig(b, 12, 58), c11 = '';
    for (let i = 0; i < 11; i++) { c11 = A38[Number(n58 % 38n)] + c11; n58 /= 38n; }
    c11 = c11.trim();
    let h = ht ? ht.get('h12', n12) : '<...>';
    if (my && n12 === ihashcall(my, 12)) h = '<' + my + '>';
    let c1, c2;
    if (iflip === 0) { c1 = h; c2 = c11; if (ht) ht.save(c2); } else { c1 = c11; c2 = h; }
    if (icq) return 'CQ ' + c2;
    return c1 + ' ' + c2 + ['', ' RRR', ' RR73', ' 73'][nrpt];
  }
  if (i3 === 5) {
    const n12 = field(b, 0, 12), n22 = field(b, 12, 22), ir = b[34], irpt = field(b, 35, 3), iser = field(b, 38, 11), ig = field(b, 49, 25);
    if (ig > 18662399) return null;
    let c1 = ht ? ht.get('h12', n12) : '<...>';
    if (my && n12 === ihashcall(my, 12)) c1 = '<' + my + '>';
    const c2 = ht ? ht.get('h22', n22) : '<...>';
    const g = grid6(ig);
    if (!g) return null;
    const ex = String(52 + irpt) + String(iser).padStart(4, '0');
    return c1 + ' ' + c2 + (ir ? ' R ' : ' ') + ex + ' ' + g;
  }
  return null;
}

// ------------------------------------------------------------------ décodeur des pings courts (msk144spd)
const SPD_PAT = [[0, 1, 0], [1, 0, 0], [0, 0, 1], [1, 1, 0], [0, 1, 1], [1, 1, 1]];
function shortPing(c, n, ntol, fc, ctx) {
  const nstep = Math.floor((n - NSPM) / 216), df = FS / NSPM;
  const detmet = new Float64Array(nstep), detmet2 = new Float64Array(nstep), detfer = new Float64Array(nstep).fill(-999.99);
  const nfhi = 2 * (fc + 500), nflo = 2 * (fc - 500);
  const ihlo = Math.round((nfhi - 2 * ntol) / df), ihhi = Math.round((nfhi + 2 * ntol) / df);
  const illo = Math.round((nflo - 2 * ntol) / df), ilhi = Math.round((nflo + 2 * ntol) / df);
  const i2000 = Math.round(nflo / df), i4000 = Math.round(nfhi / df);
  const re = new Float64Array(NSPM), im = new Float64Array(NSPM), spec = new Float64Array(NSPM);
  const peak = (lo, hi) => {
    let k = lo; for (let i = lo; i <= hi; i++) if (spec[i] > spec[k]) k = i;
    let tot = 0; for (let i = lo; i <= hi; i++) tot += spec[i];
    // interpolation parabolique sur les valeurs complexes : -Re((c[k-1] - c[k+1]) / (2c[k] - c[k-1] - c[k+1]))
    const nr = re[k - 1] - re[k + 1], ni = im[k - 1] - im[k + 1];
    const dr = 2 * re[k] - re[k - 1] - re[k + 1], di = 2 * im[k] - im[k - 1] - im[k + 1];
    const den = dr * dr + di * di;
    const delta = den > 0 ? -((nr * dr + ni * di) / den) : 0;
    const a = spec[k], avp = (tot - a) / (hi - lo + 1);
    return { k, delta, a, rat: a / (avp + 0.01) };
  };
  for (let s = 0; s < nstep; s++) {
    const ns = 216 * s;
    for (let i = 0; i < NSPM; i++) {
      const xr = c.re[ns + i], xi = c.im[ns + i];
      let w = 1;
      if (i < 12) w = RCW[i]; else if (i >= NSPM - 12) w = RCW[NSPM - 1 - i];
      re[i] = (xr * xr - xi * xi) * w; im[i] = 2 * xr * xi * w;
    }
    fft(re, im, -1);
    for (let i = 0; i < NSPM; i++) spec[i] = re[i] * re[i] + im[i] * im[i];
    const h = peak(ihlo, ihhi), l = peak(illo, ilhi);
    const ferrh = (h.k + h.delta - i4000) * df / 2, ferrl = (l.k + l.delta - i2000) * df / 2;
    detmet[s] = Math.max(h.a, l.a);
    detmet2[s] = Math.max(h.rat, l.rat);
    detfer[s] = h.a >= l.a ? ferrh : ferrl;
  }
  if (!nstep) return null;
  const sorted = Array.from(detmet).sort((a, b) => a - b);
  const xmed = sorted[Math.max(0, Math.floor(nstep / 4) - 1)] || 1;
  for (let s = 0; s < nstep; s++) detmet[s] /= xmed;
  const cand = [];
  const pick = (arr, thr, max) => {
    for (let p = 0; p < max; p++) {
      let k = 0; for (let i = 1; i < nstep; i++) if (arr[i] > arr[k]) k = i;
      if (arr[k] < thr) break;
      if (Math.abs(detfer[k]) <= ntol) cand.push({ start: 216 * k + 1, ferr: detfer[k] });
      arr[k] = 0;
    }
  };
  pick(detmet, 3.0, 5);
  if (cand.length < 3) pick(detmet2, 12.0, 5 - cand.length);
  for (const cd of cand) {
    let ib = Math.max(0, cd.start - NSPM);
    if (ib + 3 * NSPM > n) ib = n - 3 * NSPM;
    const fo = fc + cd.ferr;
    for (const mask of SPD_PAT) {
      const sy = sync(c, ib, 3, 8, 2, mask, 2, fo);
      if (!sy || !sy.ok) continue;
      for (const pk of sy.peaks) {
        for (const dd of [0, -1, 1]) {
          const sh = Math.min(NSPM - 1, Math.max(0, pk + dd));
          const r = decodeFrame(sy.c.re, sy.c.im, sh, ctx);
          if (r) return Object.assign(r, { t: (cd.start + NSPM / 2) / FS, f: sy.fest, navg: mask.reduce((a, x) => a + x, 0) });
        }
      }
    }
  }
  return null;
}

// ------------------------------------------------------------------ décodeur temps réel (mskrtd)
const AV_PAT = [[1, 1, 1, 1, 0, 0, 0, 0], [0, 0, 1, 1, 1, 1, 0, 0], [1, 1, 1, 1, 1, 0, 0, 0], [1, 1, 1, 1, 1, 1, 1, 0]];
const XMC = [2.0, 4.5, 2.5, 3.5];
class Msk144Rtd {
  constructor(o) {
    o = o || {};
    this.ntol = o.ntol || 50;
    this.depth = o.depth || 2;
    this.fc = o.fc || 1500;
    this.ht = new HashTable();
    this.pnoise = -1;
    this.last = { slot: null, msg: '', snr: -99, tsec: 0 };
  }
  setCalls(my) { if (String(my || '').toUpperCase() !== this.ht.my) this.ht.setMy(my); }
  /** d : NZ échantillons (échelle ±32768), tsec : instant du bloc dans la période (s), slot : début de période (ms) */
  block(d, tsec, slot) {
    if (this.last.slot !== slot || tsec < this.last.tsec) this.last = { slot, msg: '', snr: -99, tsec };
    this.last.tsec = tsec;
    let s2 = 0;
    for (let i = 0; i < NZ; i++) s2 += d[i] * d[i];
    const rms = Math.sqrt(s2 / NZ);
    if (rms < 1) return null;
    const x = new Float64Array(NZ);
    for (let i = 0; i < NZ; i++) x[i] = d[i] / rms;
    const c = analytic(x);
    let pmax = -99, pavg = 0;
    for (let f = 0; f < 8; f++) {
      let p = 0;
      for (let i = f * NSPM; i < (f + 1) * NSPM; i++) p += c.re[i] * c.re[i] + c.im[i] * c.im[i];
      p *= rms * rms; pavg += p / 8; if (p > pmax) pmax = p;
    }
    let r = shortPing(c, 8 * NSPM, this.ntol, this.fc, this.ht);
    let tdec = r ? tsec + r.t : 0;
    if (!r) {
      const npat = this.depth <= 1 ? 0 : this.depth === 2 ? 2 : 4;
      for (let a = 0; a < npat && !r; a++) {
        const mask = AV_PAT[a], navg = mask.reduce((s, v) => s + v, 0);
        const sy = sync(c, 0, 8, this.ntol, 10 / navg, mask, 2, this.fc);
        if (!sy || !sy.ok) continue;
        for (const pk of sy.peaks) {
          for (const dd of [0, -1, 1]) {
            const res = decodeFrame(sy.c.re, sy.c.im, Math.min(NSPM - 1, Math.max(0, pk + dd)), this.ht);
            if (res) { r = Object.assign(res, { f: sy.fest, navg }); tdec = tsec + XMC[a] * NSPM / FS; break; }
          }
          if (r) break;
        }
      }
    }
    if (!r) {
      if (this.pnoise < 0) this.pnoise = pavg;
      else if (pavg > this.pnoise) this.pnoise = 0.9 * this.pnoise + 0.1 * pavg;
      else this.pnoise = pavg;
      return null;
    }
    let snr = this.pnoise > 0 && pmax > this.pnoise ? 10 * Math.log10(pmax / this.pnoise - 1) : 0;
    snr = Math.max(-8, Math.min(24, Math.round(snr)));
    // Doublons : même message dans la période, sauf s'il revient plus fort
    if (r.msg === this.last.msg && snr <= this.last.snr) return null;
    this.last.msg = r.msg; this.last.snr = snr;
    return { db: snr, dt: Math.round(tdec * 10) / 10, f: Math.round(r.f), msg: r.msg, navg: r.navg || 1 };
  }
}

/** Flux continu : blocs de 7168 échantillons tous les 3584 (0,3 s), découpés en périodes UTC de `period` s */
class Msk144Stream {
  constructor(o) {
    o = o || {};
    this.period = o.period || 15;
    this.onDecode = o.onDecode || (() => {});
    this.rtd = new Msk144Rtd(o);
    this.acc = new Float32Array(8 * NZ);
    this.n = 0;              // échantillons dans acc
    this.p = 0;              // début du prochain bloc à analyser
    this.t0 = 0;             // heure (ms) de acc[0]
    this.t = null;           // heure (ms) de l'échantillon suivant attendu
    this.busyMs = 0;         // temps de calcul cumulé (mesure)
  }
  setCalls(my) { this.rtd.setCalls(my); }
  setPeriod(p) { if (p === 15 || p === 30 || p === 5 || p === 10) this.period = p; }
  reset() { this.n = 0; this.p = 0; this.t = null; }
  /** samples : Float32Array (-1..1) à 12 kHz ; at : heure (ms) du premier échantillon */
  feed(samples, at) {
    if (this.t != null && Math.abs(at - this.t) > 250) this.reset(); // trou dans le flux : on repart
    if (this.n === 0) { this.t0 = at; this.p = 0; }
    if (this.n + samples.length > this.acc.length) {
      const keep = this.n - this.p;
      this.acc.copyWithin(0, this.p, this.n);
      this.t0 += this.p * 1000 / FS; this.n = keep; this.p = 0;
      if (this.n + samples.length > this.acc.length) { const a = new Float32Array(this.n + samples.length + 4 * NZ); a.set(this.acc.subarray(0, this.n)); this.acc = a; }
    }
    this.acc.set(samples, this.n);
    this.n += samples.length;
    while (this.n - this.p >= NZ) {
      const t0 = this.t0 + this.p * 1000 / FS;
      const P = this.period * 1000, slot = Math.floor(t0 / P) * P;
      const d = new Float32Array(NZ);
      for (let k = 0; k < NZ; k++) d[k] = this.acc[this.p + k] * 32768;
      this.p += STEP;
      let r = null;
      const c0 = Date.now();
      try { r = this.rtd.block(d, (t0 - slot) / 1000, slot); } catch (e) { r = null; }
      this.busyMs += Date.now() - c0;
      if (r) this.onDecode(Object.assign(r, { slot, utc: new Date(slot).toISOString().slice(11, 19).replace(/:/g, '') }));
    }
    this.t = at + samples.length * 1000 / FS;
  }
}

module.exports = { Msk144Stream, Msk144Rtd, unpack77, ihashcall, HashTable, analytic, fft, NZ, STEP, FS };
