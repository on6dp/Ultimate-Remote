// PSK31 / PSK63 / PSK125 (BPSK, varicode de G3PLX) : démodulateur et générateur, écrits pour Ultimate Remote.
// Même interface que lib/rtty.js (process → texte, levels → indicateur d'accord, generate → signal + charMs) :
// la page RTTY, ses macros et son émission servent aussi au PSK.
'use strict';

// Varicode : un caractère = suite de bits commençant et finissant par 1, sans « 00 » ; « 00 » sépare les caractères
const VARICODE = [
  '1010101011', '1011011011', '1011101101', '1101110111', '1011101011', '1101011111', '1011101111', '1011111101',
  '1011111111', '11101111', '11101', '1101101111', '1011011101', '11111', '1101110101', '1110101011',
  '1011110111', '1011110101', '1110101101', '1110101111', '1101011011', '1101101011', '1101101101', '1101010111',
  '1101111011', '1101111101', '1110110111', '1101010101', '1101011101', '1110111011', '1011111011', '1101111111',
  '1', '111111111', '101011111', '111110101', '111011011', '1011010101', '1010111011', '101111111',
  '11111011', '11110111', '101101111', '111011111', '1110101', '110101', '1010111', '110101111',
  '10110111', '10111101', '11101101', '11111111', '101110111', '101011011', '101101011', '110101101',
  '110101011', '110110111', '11110101', '110111101', '111101101', '1010101', '111010111', '1010101111',
  '1010111101', '1111101', '11101011', '10101101', '10110101', '1110111', '11011011', '11111101',
  '101010101', '1111111', '111111101', '101111101', '11010111', '10111011', '11011101', '10101011',
  '11010101', '111011101', '10101111', '1101111', '1101101', '101010111', '110110101', '101011101',
  '101110101', '101111011', '1010101101', '111110111', '111101111', '111111011', '1010111111', '101101101',
  '1011011111', '1011', '1011111', '101111', '101101', '11', '111101', '1011011',
  '101011', '1101', '111101011', '10111111', '11011', '111011', '1111', '111',
  '111111', '110111111', '10101', '10111', '101', '110111', '1111011', '1101011',
  '11011111', '1011101', '111010101', '1010110111', '110111011', '1010110101', '1011010111', '1110110101'
];
const DECODE = new Map();
for (let i = 0; i < 128; i++) DECODE.set(parseInt(VARICODE[i], 2), i);
const BAUDS = { 31: 31.25, 63: 62.5, 125: 125 };
const TAU = 2 * Math.PI;

function lowpass(fc, N) {
  const h = new Float64Array(N), M = (N - 1) / 2;
  let s = 0;
  for (let i = 0; i < N; i++) {
    const n = i - M, x = n ? Math.sin(TAU * fc * n) / (Math.PI * n) : 2 * fc;
    h[i] = x * (0.42 - 0.5 * Math.cos(TAU * i / (N - 1)) + 0.08 * Math.cos(2 * TAU * i / (N - 1)));
    s += h[i];
  }
  for (let i = 0; i < N; i++) h[i] /= s;
  return h;
}

class PskDemod {
  /**
   * Démodulateur BPSK différentiel :
   *  - mélange à la fréquence choisie (+ AFC), moyenne et décimation à 16 points par symbole, filtre étroit ;
   *  - horloge des symboles sur l'enveloppe (le signal s'annule à chaque inversion de phase) ;
   *  - décision sur l'écart de phase entre deux symboles (inversion = 0, pas d'inversion = 1) ;
   *  - AFC en deux temps : recherche large (signal élevé au carré, ± 0,9 fois la rapidité) tant que rien n'est suivi,
   *    puis suivi fin sur l'erreur de phase de chaque symbole ;
   *  - silencieux à hystérésis sur la netteté des phases (0 ou 180°).
   * @param {{rate:number, f:number, psk:number, squelch?:number}} o  psk : 31, 63 ou 125
   */
  constructor(o) {
    this.rate = o.rate || 12000;
    this.baud = BAUDS[o.psk] || 31.25;
    this.f0 = o.f;
    this.afc = 0;
    this.D = Math.round(this.rate / this.baud / 16);   // décimation : 16 points par symbole
    this.fs = this.rate / this.D;
    this.h = lowpass(0.62 / 16, 65);
    this.hw = lowpass(1.5 / 16, 33);                    // recherche large : ± 1,5 fois la rapidité
    this.fr = new Float64Array(130); this.fi = new Float64Array(130); this.fp = 0;
    this.ph = 0; this.ar = 0; this.ai = 0; this.an = 0;
    this.sync = new Float64Array(16); this.clk = 0;
    this.pr = 1; this.pi = 0;                           // symbole précédent
    this.qr = 0; this.qi = 0;                           // netteté (moyenne de e^{2jφ})
    this.metric = 0; this.open = false;
    this.sq = Math.max(4, Math.min(25, o.squelch || 9));
    this.shreg = 0; this.out = '';
    this.amp = 0; this.floor = 1e-9;
    // Recherche large : z² d'un point à l'autre
    this.lr = new Float64Array(4); this.li = new Float64Array(4); this.lp = 0; this.cr = 0; this.ci = 0; this.cn = 0; this.ca = 0;
  }

  levels() {
    // Barres de la page (0 à 40) : netteté des phases à gauche, signal au-dessus du plancher (dB) à droite
    const c = Math.round(10 * Math.log10((this.amp + 1e-12) / (this.floor + 1e-12)));
    return { m: Math.round(this.metric * 0.4), s: Math.max(0, Math.min(40, c)), c, afc: Math.round(this.afc * 10) / 10 };
  }

  process(x) {
    const w = TAU * (this.f0 + this.afc) / this.rate, D = this.D;
    let ph = this.ph;
    for (let i = 0; i < x.length; i++) {
      const v = x[i];
      this.ar += v * Math.cos(ph); this.ai -= v * Math.sin(ph);
      ph += w; if (ph > TAU) ph -= TAU;
      if (++this.an === D) { this._dec(this.ar / D, this.ai / D); this.ar = this.ai = 0; this.an = 0; }
    }
    this.ph = ph;
    const t = this.out; this.out = '';
    return t;
  }

  // Un point à 16 par symbole : recherche large, filtre, horloge
  _dec(r, i) {
    // z² : la modulation BPSK disparaît, reste une rotation de 2·Δω par point,
    const p = this.fp;
    this.fr[p] = this.fr[p + 65] = r; this.fi[p] = this.fi[p + 65] = i;
    this.fp = (p + 1) % 65;
    const h = this.h, hw = this.hw, fr = this.fr, fi = this.fi, b = this.fp;
    let wr = 0, wi = 0;
    for (let k = 0; k < 33; k++) { wr += fr[b + 32 + k] * hw[k]; wi += fi[b + 32 + k] * hw[k]; }
    const sr = wr * wr - wi * wi, si = 2 * wr * wi;
    // comparé au point d'il y a 4 (un quart de symbole) : le bruit filtré n'y est presque plus corrélé
    const lp = this.lp, or = this.lr[lp], oi = this.li[lp];
    this.cr += sr * or + si * oi; this.ci += si * or - sr * oi;
    this.ca += Math.hypot(sr, si) * Math.hypot(or, oi);
    this.lr[lp] = sr; this.li[lp] = si; this.lp = (lp + 1) & 3;
    if (++this.cn >= 16 * 24) {
      // Toutes les 24 périodes de symbole : décalage mesuré, appliqué seulement si rien n'est suivi et s'il est net
      const coh = Math.hypot(this.cr, this.ci) / (this.ca + 1e-30), df = Math.atan2(this.ci, this.cr) / (2 * TAU * 4) * this.fs;
      // (suivi en cours : seulement un grand écart, signe d'un faux accrochage à une demi-rapidité)
      if (coh > (this.open ? 0.6 : 0.4) && Math.abs(df) > this.baud * (this.open ? 0.3 : 0.04) && Math.abs(this.afc + df) <= this.baud * 0.9) { this.afc += df; this.qr = this.qi = 0; }
      else if (!this.open && coh < 0.25) this.afc *= 0.8; // plus de signal : retour vers la fréquence choisie
      this.cr = this.ci = this.ca = 0; this.cn = 0;
    }
    // Filtre étroit (tampon doublé : pas de modulo dans la boucle)
    let zr = 0, zi = 0;
    for (let k = 0; k < 65; k++) { zr += fr[b + k] * h[k]; zi += fi[b + k] * h[k]; }
    // Horloge : l'enveloppe est minimale aux inversions ; le symbole est pris au maximum
    const idx = this.clk | 0, a = Math.hypot(zr, zi);
    this.sync[idx] = 0.8 * this.sync[idx] + 0.2 * a;
    let sum = 0, amps = 0;
    for (let k = 0; k < 8; k++) { sum += this.sync[k] - this.sync[k + 8]; amps += this.sync[k] + this.sync[k + 8]; }
    this.clk += 1 - (amps > 0 ? sum / amps : 0) / 5;
    if (this.clk < 0) this.clk += 16;
    if (this.clk >= 16) { this.clk -= 16; this._sym(zr, zi, a); }
  }

  _sym(zr, zi, a) {
    // Écart de phase avec le symbole précédent
    const dr = zr * this.pr + zi * this.pi, di = zi * this.pr - zr * this.pi;
    this.pr = zr; this.pi = zi;
    const phi = Math.atan2(di, dr);
    const bit = Math.abs(phi) < Math.PI / 2 ? 1 : 0;
    // Netteté : e^{2jφ} vaut 1 pour 0° comme pour 180° ; moyenne glissante (≈ 50 symboles, 20 une fois ouvert)
    const k = this.open ? 0.05 : 0.02;
    this.qr += (Math.cos(2 * phi) - this.qr) * k; this.qi += (Math.sin(2 * phi) - this.qi) * k;
    this.metric = 100 * (this.qr * this.qr + this.qi * this.qi);
    this.amp += (a * a - this.amp) * 0.05;
    if (a * a < this.floor) this.floor = a * a; else this.floor *= 1.002;
    const thr = this.sq * 2.2;
    if (this.open ? this.metric < thr * 0.55 : this.metric > thr) { this.open = !this.open; this.shreg = 0; }
    // Suivi fin de la fréquence : erreur de phase ramenée autour de 0
    if (this.metric > thr * 0.5) {
      let e = bit ? phi : phi - Math.PI;
      if (e < -Math.PI) e += TAU;
      if (e > Math.PI / 2) e -= Math.PI; else if (e < -Math.PI / 2) e += Math.PI;
      this.afc += e * this.baud / TAU * 0.02;
      const lim = this.baud * 0.9;
      if (this.afc > lim) this.afc = lim; else if (this.afc < -lim) this.afc = -lim;
    }
    // Varicode
    this.shreg = ((this.shreg << 1) | bit) >>> 0;
    if ((this.shreg & 3) === 0) {
      const c = DECODE.get(this.shreg >>> 2);
      if (this.open && c != null && (c === 10 || c >= 32) && c !== 127) this.out += String.fromCharCode(c);
      this.shreg = 0;
    }
  }
}

/** Générateur BPSK : texte → échantillons ; inversions de phase à enveloppe en cosinus ; charMs comme lib/rtty.js */
function generate(text, o) {
  const rate = o.rate || 12000, baud = BAUDS[o.psk] || 31.25, spb = Math.round(rate / baud);
  const bits = [];
  for (let i = 0; i < 32; i++) bits.push(0);                    // préambule : inversions (accord et horloge en face)
  const ends = [];
  for (const ch of text) {
    const c = ch === '\n' ? 13 : ch.charCodeAt(0);
    if (c < 128) {
      for (const b of VARICODE[c]) bits.push(b === '1' ? 1 : 0);
      bits.push(0, 0);
      if (ch === '\n') { for (const b of VARICODE[10]) bits.push(b === '1' ? 1 : 0); bits.push(0, 0); }
    }
    ends.push(bits.length);
  }
  for (let i = 0; i < 32; i++) bits.push(1);                    // fin : porteuse continue
  const out = new Float32Array((bits.length + 1) * spb);
  const w = TAU * o.f / rate;
  let sym = 1, k = 0;
  for (const b of bits) {
    const nx = b ? sym : -sym;
    for (let i = 0; i < spb; i++, k++) {
      const a = sym === nx ? sym : sym * Math.cos(Math.PI * i / spb);
      out[k] = a * Math.sin(w * k);
    }
    sym = nx;
  }
  // Extinction douce sur le dernier symbole
  for (let i = 0; i < spb; i++, k++) out[k] = sym * (0.5 + 0.5 * Math.cos(Math.PI * i / spb)) * Math.sin(w * k);
  out.charMs = ends.map((b) => Math.round((b * 1000) / baud));
  return out;
}

module.exports = { PskDemod, generate, VARICODE, BAUDS };
