'use strict';
/*
 * digi-worker.js — décodage des modes numériques (FT8, FT4) dans un fil séparé du serveur.
 *
 * Reçoit la BF du TRX (12 kHz) avec l'heure d'arrivée de chaque trame, la date sur l'horloge du VPS
 * (synchronisée NTP : l'heure du PC du club n'intervient pas), découpe les périodes UTC (15 s en FT8,
 * 7,5 s en FT4), les décode et renvoie les messages. Produit aussi les lignes de la cascade (6,25 Hz, 160 ms).
 *
 * Messages reçus :  { t:'audio', samples:Float32Array, at:ms }  { t:'modes', modes:['FT8',…] }  { t:'latency', ms }
 * Messages émis :   { t:'wf', row:Uint8Array, f0, df }  { t:'decodes', mode, slot:ms, list, latency }
 */
const { parentPort } = require('worker_threads');
const ftxLib = require('./ftx.js');
const { Wsjtx } = require('./wsjtx.js');
const { RttyDemod } = require('./rtty.js');
const { PskDemod } = require('./psk.js');
const { CwDecoder } = require('./cw.js');
const { SstvDecoder } = require('./sstv-dec.js');
const { DrmReceiver } = require('./drm-rx.js');
// SSTV numérique (HamDRM) : décodé en même temps que la SSTV analogique quand quelqu'un regarde l'onglet SSTV
const drm = new DrmReceiver(
  (m) => parentPort.postMessage({ t: 'drm_st', m }),
  (p) => parentPort.postMessage({ t: 'drm_prog', p }),
  (f) => { const data = new Uint8Array(f.data); parentPort.postMessage({ t: 'drm_file', f: Object.assign({}, f, { data }) }, [data.buffer]); },
  (msg) => parentPort.postMessage({ t: 'log', msg }));
// SSTV : un seul décodeur (images communes à tous les membres), actif si quelqu'un regarde l'onglet
let sstv = null;
const sstvEvent = (e) => {
  if (e.t === 'line') parentPort.postMessage({ t: 'sstv', e }, [e.rgb.buffer]);
  else if ((e.t === 'end' || e.t === 'redo') && e.rgb) { const c = new Uint8Array(e.rgb); parentPort.postMessage({ t: 'sstv', e: Object.assign({}, e, { rgb: c }) }, [c.buffer]); }
  else parentPort.postMessage({ t: 'sstv', e });
};
const wspr = require('./wspr.js');
const jt65 = require('./jt65.js');
const { JttyDecoder } = require('./jtty.js');
// JTTY : décodage en continu (messages non synchronisés sur l'UTC)
const jtty = new JttyDecoder((u) => parentPort.postMessage({ t: 'jtty', u }), (msg) => parentPort.postMessage({ t: 'log', msg }));
// Récepteur SUB (FTDX101 en double réception) : son propre décodeur JTTY sur la voie droite
const jttyB = new JttyDecoder((u) => parentPort.postMessage({ t: 'jtty', u, ch: 1 }), (msg) => parentPort.postMessage({ t: 'log', msg: 'SUB : ' + msg }));
// MSK144 (météores, 6 m / 4 m / 2 m) : décodage en continu par blocs de 0,6 s (pings de quelques dixièmes de seconde),
// portage en JavaScript du décodeur temps réel de WSJT-X (lib/msk144dec.js) ; actif seulement si la page MSK144 est ouverte
let msk = null;
let mskP = 15;                             // période T/R (s) : 15 s sur 6 m et 4 m, 30 s sur 2 m (réglage de la station)
function mskStart() {
  if (msk) return;
  const { Msk144Stream } = require('./msk144dec.js');
  msk = new Msk144Stream({ period: mskP, depth: 2, ntol: 50, onDecode: (r) => {
    parentPort.postMessage({ t: 'decodes', mode: 'MSK144', slot: r.slot, list: [{ db: r.db, dt: r.dt, f: r.f, msg: r.msg, navg: r.navg }], ms: 0, latency: Math.round(latency * 1000) });
  } });
  if (apCtx.mycall) msk.setCalls(apCtx.mycall);
}
let dialHz = 0;                            // fréquence du VFO (affichage des fréquences WSPR)
let dialHzB = 0;                           // fréquence du VFO-B (WSPR du récepteur SUB)

const RATE = 12000;
const CORES = require('os').cpus().length;
const ftx = ftxLib.load();
// FT8 / FT4 / FT2 : moteur de WSJT-X (bien plus sensible) ; ft8_lib si le programme natif manque ou s'arrête
const wsj = new Wsjtx((msg) => parentPort.postMessage({ t: 'log', msg }));
// Passe profonde FT8 (la plus lente) dans un second processus : elle ne retarde jamais la passe anticipée ni la normale
const wsjDeep = new Wsjtx((msg) => parentPort.postMessage({ t: 'log', msg: 'passe profonde : ' + msg }));
// Récepteur SUB (FTDX101 en double réception) : son propre décodeur — le moteur garde l'état de chaque période
// (décodages déjà trouvés), une 2e voie dans le même processus n'y trouverait plus rien
const wsjB = new Wsjtx((msg) => parentPort.postMessage({ t: 'log', msg: 'récepteur SUB : ' + msg }));
// Passe profonde du récepteur SUB : son propre processus (lancé à la première double réception), jamais en même temps
// que la passe profonde du MAIN (une seule passe profonde à la fois : la machine reste libre pour les passes rapides)
const wsjDeepB = new Wsjtx((msg) => parentPort.postMessage({ t: 'log', msg: 'passe profonde SUB : ' + msg }));
// Passe « QSO » (FT8, QSO en cours) : dès 13,5 s d'audio (le signal d'une station à l'heure est alors entier), décodage
// seulement autour de la fréquence du correspondant et de la nôtre (± 200 Hz, profondeur 3, AP et a8), dans un processus à
// part, en 0,4 s environ. Sa réponse (report, R-report, RR73) est connue avant notre émission suivante même
// quand la passe normale (bande chargée, machine lente : 2 à 3 s) arrive trop tard pour changer le message.
const wsjQ = [new Wsjtx((msg) => parentPort.postMessage({ t: 'log', msg: 'passe QSO : ' + msg })), new Wsjtx((msg) => parentPort.postMessage({ t: 'log', msg: 'passe QSO SUB : ' + msg }))];
const Q_AT = 47 * 3456; // 13,536 s d'audio (stade 47 de WSJT-X)
// Passe normale FT8 rapide (« fast ») : dès 13,5 s d'audio (stade 47 de WSJT-X, comme la passe QSO), sur un état neuf
// (sans les signaux de la passe anticipée à soustraire et à affiner), dans des processus à part ; sur un serveur d'au
// moins 4 cœurs, la bande est coupée en 3 morceaux décodés en même temps. Mesuré (bande de 30 à 40 signaux, DT jusqu'à
// +0,6 s) : mêmes messages qu'à 14,4 s d'audio, 0,7 à 1 s au lieu de 1 à 1,4 s sur un cœur, et environ 3 fois moins avec
// 3 cœurs. Elle marque la fin de la période (« normal »). La passe normale classique (14,4 s, signaux de la passe
// anticipée soustraits, DT jusqu'à +2 s) suit pour les quelques signaux en plus (« normal2 »).
const N_SPLIT = CORES >= 4 ? 3 : 1;
const N_PARTS = { 1: [[100, 3000]], 3: [[100, 1050], [1000, 2050], [2000, 3000]] };
const mkN = (tag, n) => Array.from({ length: n }, (_, i) => new Wsjtx((msg) => parentPort.postMessage({ t: 'log', msg: 'passe normale ' + tag + (n > 1 ? (i + 1) : '') + ' : ' + msg })));
const wsjN = [mkN('', N_SPLIT), mkN('SUB ', 1)];
const qBusy = [0, 0];
const qP = [null, null]; // passe QSO en cours (promesse) : la 2e passe normale, moins pressée, attend qu'elle finisse
// Passe profonde en pause (SIGSTOP) pendant les passes rapides (anticipée, QSO, normale) : elle prend plusieurs cœurs
// et plusieurs secondes ; en même temps qu'elles, elle les ralentissait de 2 à 4 fois (réponses trop tardives)
let fastN = 0;
function fastStart() { if (fastN++ === 0) { wsjDeep.pause(); wsjDeepB.pause(); } }
function fastEnd() { if (fastN > 0 && --fastN === 0) { wsjDeep.resume(); wsjDeepB.resume(); } }
let apCtx = {};                            // { mycall, hiscall, mygrid, hisgrid, qp, rx, tx } envoyé par le serveur
const utcOf = (ms) => { const d = new Date(ms); return d.getUTCHours() * 10000 + d.getUTCMinutes() * 100 + d.getUTCSeconds(); };
async function decodeFt(mode, samples, slot, phase, ch) {
  const eng = ch === 1 ? wsjB : wsj; // ch 1 : récepteur SUB, sur son propre décodeur
  if (eng.ok()) {
    try {
      const r = await eng.decode(mode, samples, Object.assign({}, ch === 1 ? apCtxB : apCtx, { phase, utc: utcOf(slot) }));
      return { list: r.list, engine: 'wsjtx' };
    } catch (e) { /* repli sur ft8_lib */ }
  }
  return { list: ftx.decode(mode, samples), engine: 'ft8_lib' };
}
const ftBusy = { FT8: 0, FT4: 0, FT2: 0 }; // décodages en attente par mode (machine trop lente : on saute l'anticipé)
const RING = RATE * 135;                   // 135 s d'audio en mémoire (une période WSPR = 2 min)
const ring = new Float32Array(RING);
let written = 0;                           // nombre total d'échantillons reçus
let base = null;                           // heure (s, époque UNIX) de l'échantillon n° 0
let latency = 0.15;                        // délai capture + réseau estimé (s), ajusté d'après le DT des décodages
let modes = new Set();
const rtty = new Map();                    // clé → { demod, lvlAt } : un démodulateur RTTY par réglage demandé
const cw = new Map();                      // clé → { dec, lvlAt } : un décodeur CW par réglage demandé
const done = { FT8: 0, FT4: 0, FT2: 0, WSPR: 0, JT65: 0, WSPRB: 0, JT65B: 0 };
// Décodage anticipé (comme WSJT-X) : dès la fin d'un signal parti à l'heure (0,5 s + durée + marge), sans attendre
// la fin de la fenêtre d'analyse — la réponse peut partir dans la période suivante. Le décodage complet suit et
// n'ajoute que les messages nouveaux.
const EARLY_AT = { FT8: 0.5 + 12.64 + 0.3, FT4: 0.5 + 5.04 + 0.3 };
const early = { FT8: 0, FT4: 0 };
const earlySeen = { FT8: new Set(), FT4: new Set() };           // dernière période décodée (ms)
const dtHist = [];                         // DT récents, pour recaler le délai

// ------------------------------------------------------------------ cascade
const wfBlock = ftx.wfBlock();
const wfBuf = new Float32Array(wfBlock);
let wfN = 0;
const WF_F0 = ftx.wfF0();
// Cascade fine (comme JTDX) : FFT de 8192 points (1,46 Hz par case), fenêtre de Hann, une ligne toutes les 160 ms,
// 0–4000 Hz ; chaque ligne porte l'heure de capture (repères de période dans la cascade)
const WFN = 8192;
const WF_DF = RATE / WFN;
const WF_BINS = Math.ceil(4000 / WF_DF); // 0–4000 Hz (cascade RTTY « bande 4 kHz » ; les autres onglets n’en affichent que 3000)
const wfWin = new Float32Array(WFN).map((_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (WFN - 1)));
const wfRe = new Float32Array(WFN), wfIm = new Float32Array(WFN);
const wfRev = (() => { const r = new Uint16Array(WFN); const bits = Math.log2(WFN); for (let i = 0; i < WFN; i++) { let x = i, y = 0; for (let b = 0; b < bits; b++) { y = (y << 1) | (x & 1); x >>= 1; } r[i] = y; } return r; })();
const wfCos = new Float32Array(WFN / 2).map((_, i) => Math.cos((-2 * Math.PI * i) / WFN));
const wfSin = new Float32Array(WFN / 2).map((_, i) => Math.sin((-2 * Math.PI * i) / WFN));
const WF_AVG = 5; // 5 lignes de 160 ms ≈ 0,8 s
// État d'une cascade : anneau d'audio lu, moyenne des derniers spectres. A = voie gauche (ou unique),
// B = voie droite d'un TRX à deux récepteurs (FTDX101 : récepteur SUB), pour la cascade du décodeur RTTY B
const mkWf = (ringArr, len) => ({ ring: ringArr, len, pow: Array.from({ length: WF_AVG }, () => new Float32Array(WF_BINS)), pi: 0, pn: 0 });
const wfA = mkWf(ring, RING);
// Voie droite : même durée que la gauche (décodage FT8 / FT4 / FT2 du récepteur SUB), indices alignés sur la voie
// gauche (la trame droite suit toujours la trame gauche de la même capture : elle s'écrit aux mêmes indices)
const RING_B = RING;
const ringB = new Float32Array(RING_B);
const wfB = mkWf(ringB, RING_B);
let writtenB = 0, wfNB = 0;
let ftB = false;                           // décodage FT du récepteur SUB demandé (FTDX101 en double réception)
let apCtxB = {};                           // contexte a priori du côté B (indicatif appelé, fréquences RX / TX)
const WIN_GAIN = 10 * Math.log10((WFN * 0.5) * (WFN * 0.5)); // normalisation (somme de la fenêtre)²
function wfFine(end, st) {
  if (end < WFN) return null; // pas encore assez d'audio pour une ligne complète
  // end : nombre d'échantillons reçus ; on prend les WFN derniers dans l'anneau
  for (let i = 0; i < WFN; i++) {
    const k = end - WFN + i;
    const v = k >= 0 ? st.ring[k % st.len] : 0;
    const j = wfRev[i];
    wfRe[j] = v * wfWin[i];
    wfIm[j] = 0;
  }
  for (let size = 2; size <= WFN; size <<= 1) {
    const half = size >> 1, step = WFN / size;
    for (let s = 0; s < WFN; s += size) {
      for (let k = 0; k < half; k++) {
        const c = wfCos[k * step], sn = wfSin[k * step];
        const a = s + k, b = a + half;
        const tr = wfRe[b] * c - wfIm[b] * sn, ti = wfRe[b] * sn + wfIm[b] * c;
        wfRe[b] = wfRe[a] - tr; wfIm[b] = wfIm[a] - ti;
        wfRe[a] += tr; wfIm[a] += ti;
      }
    }
  }
  // Moyenne des WF_AVG derniers spectres (comme « Avg » de JTDX) : bruit plus lisse, un signal FT8 devient un bloc plein
  const cur = st.pow[st.pi];
  st.pi = (st.pi + 1) % WF_AVG;
  for (let k = 0; k < WF_BINS; k++) cur[k] = wfRe[k] * wfRe[k] + wfIm[k] * wfIm[k];
  if (st.pn < WF_AVG) st.pn++;
  const row = new Uint8Array(WF_BINS);
  for (let k = 0; k < WF_BINS; k++) {
    let p = 0;
    for (let a = 0; a < st.pn; a++) p += st.pow[a][k];
    p /= st.pn;
    const db = 10 * Math.log10(p + 1e-20) - WIN_GAIN;
    const v = Math.round(db * 2 + 240);
    row[k] = v < 0 ? 0 : v > 255 ? 255 : v;
  }
  return row;
}

// Voie droite (récepteur SUB d'un TRX à deux récepteurs) : cascade B, décodeurs RTTY B et CW B
function pushAudioB(samples, at) {
  // Même capture que la dernière trame gauche : mêmes indices (décodage FT du SUB sur la même horloge)
  if (written >= samples.length) writtenB = written - samples.length;
  if (jttyB.proc && base !== null) jttyB.feed(samples, base + writtenB / RATE);
  for (let i = 0; i < samples.length; i++) {
    ringB[(writtenB + i) % RING_B] = samples[i];
    if (++wfNB === wfBlock) {
      wfNB = 0;
      const row = wfFine(writtenB + i + 1, wfB);
      if (row) parentPort.postMessage({ t: 'wf', ch: 1, row, f0: 0, df: WF_DF, at: at || Date.now() }, [row.buffer]);
    }
  }
  writtenB += samples.length;
  const now = Date.now();
  for (const [key, r] of rtty) {
    if (r.ch !== 1) continue;
    const text = r.demod.process(samples);
    if (text) parentPort.postMessage({ t: 'rtty_text', key, text });
    if (now - r.lvlAt > 200) {
      r.lvlAt = now;
      const l = r.demod.levels();
      parentPort.postMessage({ t: 'rtty_lvl', key, m: l.m, s: l.s, c: l.c });
    }
  }
  cwRun(samples, 1, now);
}
// CW : décodage en continu ; ch 1 = décodeurs du récepteur SUB (voie droite)
function cwRun(samples, ch, now) {
  for (const [key, r] of cw) {
    if (r.ch !== ch) continue;
    const text = r.dec.process(samples);
    if (text) parentPort.postMessage({ t: 'cw_text', key, text });
    if (now - r.lvlAt > 150) {
      r.lvlAt = now;
      const l = r.dec.levels();
      parentPort.postMessage({ t: 'cw_lvl', key, s: l.s, wpm: l.wpm, on: l.on });
    }
  }
}
// Trames arrivées en retard d'un coup (serveur ou liaison momentanément bloqués, puis rattrapage en rafale) : l'heure
// d'arrivée n'est alors pas l'heure de capture. On garde l'horloge de l'audio, et on ne se recale sur un retard que s'il
// dure (vrai trou : échantillons perdus, page Station rechargée), d'après le plus petit retard vu pendant 2 s.
let lateSince = 0, lateMin = 0;
function pushAudio(samples, at) {
  const arrive = at / 1000 - latency;      // heure de capture du dernier échantillon de la trame
  const end = written + samples.length;
  if (base === null) base = arrive - end / RATE;
  else {
    const err = arrive - (base + end / RATE);
    if (err < -0.5) { base += err; lateSince = 0; }           // audio en avance sur l'horloge : recalage immédiat
    else if (err > 0.5) {
      const now = Date.now();
      if (!lateSince) { lateSince = now; lateMin = err; } else lateMin = Math.min(lateMin, err);
      if (now - lateSince > 2000) { base += lateMin; lateSince = 0; }
    } else {
      lateSince = 0;
      // Correction douce ; plus rapide vers l'avance (arrivées les plus rapides = délai réel de la liaison)
      base += err < 0 ? err * 0.05 : err * 0.005;
    }
  }
  if (jtty.proc) jtty.feed(samples, base + written / RATE);
  if (msk) msk.feed(samples, (base + written / RATE) * 1000);
  for (let i = 0; i < samples.length; i++) {
    ring[(written + i) % RING] = samples[i];
    wfBuf[wfN++] = samples[i];
    if (wfN === wfBlock) {
      wfN = 0;
      const end = written + i + 1;
      const row = wfFine(end, wfA);
      if (!row) continue;
      const at = Math.round((base + end / RATE) * 1000); // heure de capture du dernier échantillon (ms)
      parentPort.postMessage({ t: 'wf', row, f0: 0, df: WF_DF, at }, [row.buffer]);
    }
  }
  written = end;
  // RTTY : démodulation en continu, texte envoyé dès qu'il arrive
  const now = Date.now();
  for (const [key, r] of rtty) {
    if (r.ch === 1) continue; // décodeur B sur la voie droite (pushAudioB)
    const text = r.demod.process(samples);
    if (text) parentPort.postMessage({ t: 'rtty_text', key, text });
    if (now - r.lvlAt > 200) {
      r.lvlAt = now;
      const l = r.demod.levels();
      parentPort.postMessage({ t: 'rtty_lvl', key, m: l.m, s: l.s, c: l.c });
    }
  }
  if (sstv) sstv.process(samples);
  if (drm.proc) drm.feed(samples);
  cwRun(samples, 0, now);
}

function extract(t0, n, ch) {
  // t0 : heure (s) du premier échantillon voulu ; ch 1 : voie droite (récepteur SUB)
  const out = new Float32Array(n);
  const start = Math.round((t0 - base) * RATE);
  const rg = ch === 1 ? ringB : ring, wr = ch === 1 ? writtenB : written;
  for (let i = 0; i < n; i++) {
    const k = start + i;
    if (k >= 0 && k < wr && k >= wr - RING) out[i] = rg[k % RING];
  }
  return out;
}

function tick() {
  if (base === null || !modes.size) return;
  const newest = base + written / RATE;    // heure du dernier échantillon reçu
  for (const mode of modes) {
    if (mode === 'JTTY' || mode === 'MSK144') continue; // JTTY, MSK144 : décodage en continu (nourris par l'audio)
    if (mode === 'WSPR') { tickWspr(newest, 0); if (ftB) tickWspr(newest, 1); continue; }
    if (mode === 'JT65') { tickJt65(newest, 0); if (ftB) tickJt65(newest, 1); continue; }
    if (mode === 'FT2') { tickFt2(newest, 0); if (ftB) tickFt2(newest, 1); continue; }
    if ((mode === 'FT8' || mode === 'FT4') && wsj.ok()) { tickWsj(mode, newest, 0); if (ftB) tickWsj(mode, newest, 1); continue; }
    const g = ftx.geometry(mode);
    const L = g.slot * 1000;
    const dur = (g.block * g.blocks) / RATE;
    // Décodage anticipé de la période en cours
    if (EARLY_AT[mode]) {
      const es = Math.floor((newest - EARLY_AT[mode]) * 1000 / L) * L;
      if (es > early[mode] && es > done[mode] && Date.now() - es < 2 * L) {
        early[mode] = es;
        if (!ftBusy[mode]) {
          const n = Math.min(g.block * g.blocks, Math.max(0, Math.round((newest - es / 1000) * RATE)));
          const t0 = Date.now();
          ftBusy[mode]++;
          decodeFt(mode, extract(es / 1000, n), es, 'early').then(({ list }) => {
            ftBusy[mode]--;
            earlySeen[mode] = new Set(list.map((d) => d.msg));
            earlySeen[mode].slot = es;
            if (list.length) parentPort.postMessage({ t: 'decodes', mode, slot: es, list, ms: Date.now() - t0, latency: Math.round(latency * 1000), early: true });
          }, () => { ftBusy[mode]--; });
        }
      }
    }
    // Période terminée la plus récente dont tout l'audio est arrivé
    let slot = Math.floor((newest - dur) * 1000 / L) * L;
    if (slot <= done[mode]) continue;
    if (Date.now() - slot > 3 * L) { done[mode] = slot; continue; } // trop ancien
    done[mode] = slot;
    const t0 = Date.now();
    ftBusy[mode]++;
    decodeFt(mode, extract(slot / 1000, g.block * g.blocks), slot, 'final').then(({ list, engine }) => {
      ftBusy[mode]--;
      for (const d of list) if (Math.abs(d.dt) < 2.5) dtHist.push(d.dt);
      while (dtHist.length > 60) dtHist.shift();
      if (dtHist.length >= 15) {
        const s = dtHist.slice().sort((a, b) => a - b);
        const med = s[s.length >> 1];
        if (Math.abs(med) > 0.15) {
          const adj = Math.max(-0.3, Math.min(0.3, med * 0.5));
          latency = Math.max(-1, Math.min(3, latency + adj));
          base -= adj; // les échantillons déjà reçus suivent le nouveau délai
          for (let i = 0; i < dtHist.length; i++) dtHist[i] -= adj;
        }
      }
      // Messages déjà donnés par le décodage anticipé : pas répétés
      const seen = earlySeen[mode] && earlySeen[mode].slot === slot ? earlySeen[mode] : null;
      const fresh = seen ? list.filter((d) => !seen.has(d.msg)) : list;
      parentPort.postMessage({ t: 'decodes', mode, slot, list: fresh, ms: Date.now() - t0, latency: Math.round(latency * 1000), engine });
    }, () => { ftBusy[mode]--; });
  }
}
// ------------------------------------------------------------------ FT8 / FT4 avec le moteur WSJT-X
// FT8, comme WSJT-X : passe anticipée à 11,8 s d'audio (stade 41 : la réponse peut partir à la période suivante),
// passe normale à 14,4 s (stade 50, signaux de la passe anticipée soustraits), puis passe profonde multi-passes
// (MTD, type JTDX) sur la période complète, qui ajoute les signaux les plus faibles.
// FT4 : une passe à la fin de la fenêtre d'analyse (6,05 s). Chaque message n'est envoyé qu'une fois par période.
const W_AT = { FT8: { early: 141696, fast: 47 * 3456, normal: 172800, deep: 180000 }, FT4: { normal: 72576 } };
const wsjSlots = { FT8: new Map(), FT4: new Map() };
const wsjSlotsB = { FT8: new Map(), FT4: new Map() }; // récepteur SUB (voie droite)
const ftBusyB = { FT8: 0, FT4: 0, FT2: 0 };
let deepBusy = 0;   // période (ms) → { id, done:Set(phases), seen:Set(messages) }
function tickWsj(mode, newest, ch) {
  const L = (mode === 'FT8' ? 15 : 7.5) * 1000;
  const B = ch === 1;
  const map = (B ? wsjSlotsB : wsjSlots)[mode];
  const busy = B ? ftBusyB : ftBusy;
  const cur = Math.floor(newest * 1000 / L) * L;
  for (const slot of [cur - L, cur]) {
    if (Date.now() - slot > 3 * L) continue; // trop ancien (audio arrivé en retard)
    const have = Math.round((newest - slot / 1000) * RATE); // échantillons de la période déjà reçus
    let st = map.get(slot);
    if (mode === 'FT8') { if (!st) { st = { id: 0, done: new Set(), seen: new Set() }; map.set(slot, st); } quickPass(slot, have, st, ch); }
    for (const ph of ['early', 'fast', 'normal', 'deep']) {
      const need = W_AT[mode][ph];
      if (!need || have < need) continue;
      // HOUND SuperFox : la 1re période (paire) est celle du SuperFox → son décodeur, sur la période complète seulement
      const ctx = B ? apCtxB : apCtx;
      const sf = mode === 'FT8' && ctx.hound === 2 && Math.round(slot / L) % 2 === 0;
      if (sf && ph !== 'normal') continue;
      if (!st) { st = { id: 0, done: new Set(), seen: new Set() }; map.set(slot, st); }
      if (st.done.has(ph)) continue;
      st.done.add(ph);
      // Machine trop lente : la passe anticipée est sautée si la précédente n'est pas finie ; la profonde aussi
      // Passe profonde : une seule à la fois (MAIN ou SUB) ; celle qui attend part dès que l'autre est finie
      // (période encore dans la mémoire audio, 45 s au plus)
      const deep = ph === 'deep';
      // Passe profonde : jamais en même temps qu'une passe anticipée ou normale (MAIN ou SUB). Elle prend tous les cœurs ;
      // lancée pendant la passe normale, elle la ralentissait (2 s au lieu de 0,5 s sur une bande chargée) et les
      // réponses arrivaient trop tard pour la période suivante. Elle part dès que la passe normale est finie.
      if (deep && (deepBusy || ftBusy[mode] || ftBusyB[mode] || qBusy[0] || qBusy[1] || !(B ? wsjDeepB : wsjDeep).ok())) { st.done.delete(ph); continue; }
      if (ph === 'early' && busy[mode] > 1) continue;
      // FT8, passe rapide à 13,5 s d'audio (voir wsjN) : envoyée comme passe « normal » (fin de la période)
      if (ph === 'fast') {
        const set = wsjN[B ? 1 : 0];
        if (sf || !set.every((w) => w.ok())) continue; // sinon : passe normale classique à 14,4 s
        st.fast = true;
        const t0 = Date.now();
        busy[mode]++; fastStart();
        // 13,5 s d'audio complétées de silence jusqu'à 14,4 s (stade 50) : la fin manquante est après les signaux
        const pcm = new Float32Array(W_AT.FT8.normal);
        pcm.set(extract(slot / 1000, need, ch));
        const parts = N_PARTS[set.length] || N_PARTS[1];
        Promise.all(set.map((w, i) => w.decode(mode, pcm, Object.assign({}, ctx, { hisgrid: '', phase: 'normal', utc: utcOf(slot), depth: 2, lo: parts[i][0], hi: parts[i][1], date: yymmdd(slot) }))
          .catch(() => ({ list: [] })))).then((rs) => {
          busy[mode]--; fastEnd();
          const all = [];
          for (const r of rs) for (const d of r.list) if (!all.some((x) => x.msg === d.msg)) all.push(d);
          if (!B) recalDt(all);
          const fresh = all.filter((d) => !st.seen.has(d.msg));
          for (const d of fresh) st.seen.add(d.msg);
          parentPort.postMessage({ t: 'decodes', mode, slot, list: fresh, ms: Date.now() - t0, latency: Math.round(latency * 1000), early: false, engine: 'wsjtx', phase: 'normal', ch: B ? 1 : 0 });
        });
        continue;
      }
      // FT8 après la passe rapide : passe normale classique à 14,4 s sur l'état de la passe anticipée (ses signaux
      // soustraits et affinés) : quelques signaux faibles cachés sous les forts, et ceux partis en retard (« normal2 »).
      // La passe QSO en cours (sa réponse décide de notre prochain message) passe d'abord.
      if (ph === 'normal' && st.fast) {
        if (!st.id) continue; // pas de passe anticipée (serveur occupé) : la passe rapide suffit
        const e2 = B ? wsjB : wsj;
        const eid = st.id;
        st.id = 0;
        const go2 = () => {
          const t2 = Date.now();
          busy[mode]++; fastStart();
          e2.decode(mode, extract(slot / 1000, need, ch), Object.assign({}, ctx, { hisgrid: '', phase: 'normal', id: eid, utc: utcOf(slot), depth: 2, sf: false, date: yymmdd(slot), sfRx: 0 })).then((r) => {
            busy[mode]--; fastEnd();
            const fresh = r.list.filter((d) => !st.seen.has(d.msg));
            for (const d of fresh) st.seen.add(d.msg);
            if (fresh.length) parentPort.postMessage({ t: 'decodes', mode, slot, list: fresh, ms: Date.now() - t2, latency: Math.round(latency * 1000), engine: 'wsjtx', phase: 'normal2', ch: B ? 1 : 0 });
          }, () => { busy[mode]--; fastEnd(); });
        };
        const q = qP[B ? 1 : 0];
        if (q) q.then(go2, go2); else go2();
        continue;
      }
      const eng = deep ? (B ? wsjDeepB : wsjDeep) : B ? wsjB : wsj;
      if (ph === 'normal' && !st.id) st.id = eng.newId();
      if (ph === 'early') st.id = eng.newId();
      const t0 = Date.now();
      if (deep) deepBusy++; else { busy[mode]++; fastStart(); }
      const id = deep ? 0 : st.id;
      // Passes anticipée et normale en profondeur 2 (rapides : la réponse peut partir à la période suivante) ;
      // la passe profonde (profondeur 3 + MTD) ajoute ensuite les signaux les plus faibles
      const depth = mode === 'FT8' && !deep ? 2 : 3;
      // Décodage « a8 » de WSJT-X (liste des messages attendus du correspondant, à sa fréquence) : il demande son locator
      // et coûte 1,5 s par passe sur une bande chargée (passe normale de 0,9 à 2,5 s : réponses trop tardives pour la
      // période suivante). Seulement dans la passe profonde ; les passes rapides gardent l'AP sur son indicatif (a3).
      const hisgrid = deep ? ctx.hisgrid : '';
      eng.decode(mode, extract(slot / 1000, need, ch), Object.assign({}, ctx, { hisgrid, phase: ph, id, utc: utcOf(slot), depth, sf, date: yymmdd(slot), sfRx: sfF[B ? 1 : 0] })).then((r) => {
        // SuperFox : fréquence du signal décodé, gardée pour chercher au même endroit la fois suivante
        if (sf) { const x = r.list.find((d) => d.sf); if (x) sfF[B ? 1 : 0] = Math.round(x.f); }
        if (deep) deepBusy--; else { busy[mode]--; fastEnd(); }
        if (ph === 'normal' && !B) recalDt(r.list);
        const fresh = r.list.filter((d) => !st.seen.has(d.msg));
        for (const d of fresh) st.seen.add(d.msg);
        // La passe normale est toujours envoyée (même vide) : elle marque la fin de la période pour l'affichage
        parentPort.postMessage({ t: 'decodes', mode, slot, list: fresh, ms: Date.now() - t0, latency: Math.round(latency * 1000), early: ph === 'early', engine: 'wsjtx', phase: ph, ch: B ? 1 : 0 });
      }, () => {
        if (deep) deepBusy--; else { busy[mode]--; fastEnd(); }
        // Moteur indisponible : ft8_lib pour cette période (passe normale seulement)
        if (ph !== 'normal') return;
        const list = ftx.decode(mode, extract(slot / 1000, ftx.geometry(mode).block * ftx.geometry(mode).blocks, ch)).filter((d) => !st.seen.has(d.msg));
        for (const d of list) st.seen.add(d.msg);
        parentPort.postMessage({ t: 'decodes', mode, slot, list, ms: Date.now() - t0, latency: Math.round(latency * 1000), engine: 'ft8_lib', ch: B ? 1 : 0 });
      });
    }
  }
  for (const k of map.keys()) if (k < cur - 4 * L) map.delete(k);
}
/** Passe « QSO » d'une période FT8 (voir wsjQ) : une fois, dès Q_AT échantillons, si un QSO est en cours de ce côté */
function quickPass(slot, have, st, ch) {
  const B = ch === 1;
  const ctx = B ? apCtxB : apCtx;
  if (have < Q_AT || st.done.has('quick') || !ctx.hiscall || ctx.hound || !wsjQ[B ? 1 : 0].ok()) return;
  st.done.add('quick');
  // Réponse du correspondant déjà trouvée par la passe anticipée : rien à gagner
  const me = String(ctx.mycall || '').toUpperCase(), him = String(ctx.hiscall || '').toUpperCase();
  for (const m of st.seen) { const w = m.toUpperCase().replace(/[<>]/g, '').split(/\s+/); if (w[0] === me && w[1] === him) return; }
  // Fenêtres de ± 200 Hz autour de la fréquence du correspondant et de la nôtre (réunies si elles se touchent) : assez
  // large pour que le décodeur estime le bruit (rapport S/B juste), assez étroite pour rester rapide (0,2 à 0,4 s)
  // « 2 à la fois » : aussi autour du 2e correspondant et de notre 2e signal
  const fs = [ctx.rx, ctx.tx, ctx.rx2, ctx.tx2].map(Number).filter((f) => f >= 100 && f <= 3000).sort((a, b) => a - b);
  const wins = [];
  for (const f of fs) { const w = wins[wins.length - 1]; if (w && f - 200 <= w[1]) w[1] = Math.min(3000, f + 200); else wins.push([Math.max(100, f - 200), Math.min(3000, f + 200)]); }
  if (!wins.length) return;
  // 13,5 s d'audio complétées de silence jusqu'à 14,4 s (stade 50) : la fin manquante est après le signal
  const pcm = new Float32Array(W_AT.FT8.normal);
  pcm.set(extract(slot / 1000, Q_AT, ch));
  const eng = wsjQ[B ? 1 : 0];
  const t0 = Date.now();
  qBusy[B ? 1 : 0]++;
  fastStart();
  const post = (list, t) => {
    const fresh = list.filter((d) => !st.seen.has(d.msg));
    for (const d of fresh) st.seen.add(d.msg);
    if (fresh.length) parentPort.postMessage({ t: 'decodes', mode: 'FT8', slot, list: fresh, ms: Date.now() - t, latency: Math.round(latency * 1000), early: true, engine: 'wsjtx', phase: 'quick', ch: B ? 1 : 0 });
  };
  const his = (list) => list.some((d) => { const w = String(d.msg).toUpperCase().replace(/[<>]/g, '').split(/\s+/); return w[0] === me && w[1] === him; });
  qP[B ? 1 : 0] = (async () => {
    // Le serveur retient notre émission tant que la réponse du correspondant peut encore arriver (1,3 s au plus)
    const tell = (on) => parentPort.postMessage({ t: 'qbusy', mode: 'FT8', slot, on, ch: B ? 1 : 0 });
    tell(true);
    const at = [ctx.rx, ctx.rx2].map(Number).filter((f) => f >= 100 && f <= 3000);
    const win = (f) => [Math.max(100, f - 200), Math.min(3000, f + 200)];
    let got = false;
    try {
      // 1) Autour du correspondant, profondeur 2 (AP sur son indicatif) : 0,1 à 0,2 s
      for (const f of at) {
        const [lo, hi] = win(f);
        const r = await eng.decode('FT8', pcm, Object.assign({}, ctx, { hisgrid: '', phase: 'normal', utc: utcOf(slot), depth: 2, lo, hi, rx: f }));
        post(r.list, t0);
        if (his(r.list)) { got = true; break; }
      }
      // 2) Pas trouvée (réponse faible) : profondeur 3 (« Deep » de WSJT-X) avec le décodage a8 (messages attendus, avec
      // son locator), toujours ± 200 Hz autour de lui : 2 à 3 dB de mieux (mesuré : R-report / RR73 / 73 décodés 8 fois
      // sur 8 à −21 dB, la moitié à −22 / −23 dB, au lieu de 5 sur 8 à −21 dB et 1 à 2 sur 8 en dessous). Sur toute la
      // bande, la profondeur 3 prendrait 2,8 s.
      if (!got) {
        for (const f of at) {
          const t1 = Date.now();
          const [lo, hi] = win(f);
          const r = await eng.decode('FT8', pcm, Object.assign({}, ctx, { phase: 'normal', utc: utcOf(slot), depth: 3, lo, hi, rx: f }));
          post(r.list, t1);
          if (his(r.list)) break;
        }
      }
    } finally { tell(false); }
    // 3) Le reste (autour de notre fréquence : ceux qui nous appellent), profondeur 2
    const all = [];
    for (const [lo, hi] of wins) {
      if (at.some((f) => f - 200 >= lo && f + 200 <= hi) && hi - lo <= 400) continue; // déjà fait
      const r = await eng.decode('FT8', pcm, Object.assign({}, ctx, { hisgrid: '', phase: 'normal', utc: utcOf(slot), depth: 2, lo, hi, rx: ctx.rx || lo + 200 }));
      for (const d of r.list) if (!all.some((x) => x.msg === d.msg)) all.push(d);
    }
    post(all, t0);
  })().then(() => {
    qBusy[B ? 1 : 0]--;
    fastEnd();
    qP[B ? 1 : 0] = null;
  }, () => { qBusy[B ? 1 : 0]--; fastEnd(); qP[B ? 1 : 0] = null; });
}
// SuperFox (HOUND) : dernière fréquence où le signal a été décodé (voie A, voie B) ; 0 = pas encore trouvé
const sfF = [0, 0];
// Date AAMMJJ d'une période (décodeur SuperFox)
function yymmdd(ms) { const d = new Date(ms); return (d.getUTCFullYear() % 100) * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate(); }
// Recalage automatique : le DT médian d'une bande active est proche de 0 (stations synchronisées)
function recalDt(list) {
  for (const d of list) if (Math.abs(d.dt) < 2.5) dtHist.push(d.dt);
  while (dtHist.length > 60) dtHist.shift();
  if (dtHist.length >= 15) {
    const s = dtHist.slice().sort((a, b) => a - b);
    const med = s[s.length >> 1];
    if (Math.abs(med) > 0.15) {
      const adj = Math.max(-0.3, Math.min(0.3, med * 0.5));
      latency = Math.max(-1, Math.min(3, latency + adj));
      base -= adj; // les échantillons déjà reçus suivent le nouveau délai
      for (let i = 0; i < dtHist.length; i++) dtHist[i] -= adj;
    }
  }
}
// FT2 (Decodium) : périodes de 3,75 s, mais beaucoup de stations émettent en « asynchrone » (à n'importe quel
// moment). ft8_lib : fenêtres de 3,75 s analysées toutes les 1,25 s : chaque signal (2,5 s) tient entier dans l'une d'elles.
// Doublons retirés (même message, même fréquence à 20 Hz près, moins de 3 s d'écart).
// Avec le moteur WSJT-X (FT4 étiré ×2, fenêtre de 3,024 s qui accepte un départ entre 0 et 0,75 s) : toutes les 0,5 s.
const ft2Seen = [], ft2SeenB = [];
const ft2DoneB = { at: 0 };
function tickFt2(newest, ch) {
  const B = ch === 1;
  const g = ftx.geometry('FT2');
  const L = g.slot * 1000;
  const W = wsj.ok();
  const FT2_STEP = W ? 500 : 1250;
  const n = W ? 36288 : g.block * g.blocks;
  const dur = n / RATE;
  const win = Math.floor((newest - dur) * 1000 / FT2_STEP) * FT2_STEP;
  const dn = B ? ft2DoneB.at : done.FT2;
  if (win <= dn) return;
  if (B) ft2DoneB.at = win; else done.FT2 = win;
  if (Date.now() - win > 4 * L) return;
  const busy = B ? ftBusyB : ftBusy;
  if (busy.FT2 > 1) return; // machine trop lente : fenêtre sautée
  const t0 = Date.now();
  busy.FT2++;
  decodeFt('FT2', extract(win / 1000, n, ch), win, 'final', ch).then(({ list }) => { busy.FT2--; ft2Done(win, list, t0, ch); }, () => { busy.FT2--; });
}
function ft2Done(win, raw, t0, ch) {
  const L = ftx.geometry('FT2').slot * 1000;
  const now = win;
  const seenL = ch === 1 ? ft2SeenB : ft2Seen;
  while (seenL.length && seenL[0].at < now - 6000) seenL.shift();
  const bySlot = new Map();
  for (const d of raw) {
    const start = win + d.t * 1000;                  // début du signal (ms, époque)
    if (seenL.some((s) => s.msg === d.msg && Math.abs(s.f - d.f) < 20 && Math.abs(s.start - start) < 3000)) continue;
    seenL.push({ msg: d.msg, f: d.f, start, at: now });
    const slot = Math.floor((start - 250) / L) * L;  // période dont le signal part (tolérance : 250 ms avant)
    const it = { db: d.db, dt: Math.round((start - slot) / 100 - 5) / 10, f: d.f, msg: d.msg, ap: d.ap || 0 };
    if (!bySlot.has(slot)) bySlot.set(slot, []);
    bySlot.get(slot).push(it);
  }
  for (const [slot, list] of bySlot) {
    list.sort((p, q) => p.f - q.f);
    parentPort.postMessage({ t: 'decodes', mode: 'FT2', slot, list, ms: Date.now() - t0, latency: Math.round(latency * 1000), ch: ch === 1 ? 1 : 0 });
  }
}
// WSPR : périodes de 2 minutes (minutes paires), 114 s analysées
// ch 1 : récepteur SUB (voie droite, fréquences rapportées au VFO-B)
function tickWspr(newest, ch) {
  const L = wspr.SLOT * 1000;
  const slot = Math.floor((newest - wspr.LEN) * 1000 / L) * L;
  const k = ch === 1 ? 'WSPRB' : 'WSPR';
  if (slot <= done[k]) return;
  done[k] = slot;
  if (Date.now() - slot > 2 * L) return; // trop ancien
  try {
    const r = wspr.decode(extract(slot / 1000, wspr.LEN * RATE, ch), slot, ch === 1 ? dialHzB : dialHz);
    parentPort.postMessage({ t: 'decodes', mode: 'WSPR', slot, list: r.list, ms: r.ms, latency: Math.round(latency * 1000), ch: ch === 1 ? 1 : 0 });
  } catch (e) {
    parentPort.postMessage({ t: 'log', msg: 'WSPR : ' + e.message });
  }
}
// JT65 : périodes d'une minute, 52 s analysées par le décodeur de WSJT-X (programme natif, voir lib/jt65.js)
const jt65Busy = [false, false]; // MAIN, SUB (un décodeur par récepteur : programmes séparés)
function tickJt65(newest, ch) {
  const L = 60000;
  const B = ch === 1 ? 1 : 0;
  const slot = Math.floor((newest - jt65.LEN) * 1000 / L) * L;
  const k = B ? 'JT65B' : 'JT65';
  if (slot <= done[k] || jt65Busy[B]) return;
  done[k] = slot;
  if (Date.now() - slot > 2 * L) return;
  jt65Busy[B] = true;
  const t0 = Date.now();
  jt65.decode(extract(slot / 1000, jt65.LEN * RATE, B), slot, (err, list) => {
    jt65Busy[B] = false;
    if (err) return parentPort.postMessage({ t: 'log', msg: 'JT65 : ' + err.message });
    parentPort.postMessage({ t: 'decodes', mode: 'JT65', slot, list, ms: Date.now() - t0, latency: Math.round(latency * 1000), ch: B });
  });
}
// JTTY du récepteur SUB : en marche seulement si JTTY est ouvert et le SUB demandé
function jttyBUpdate() {
  const want = modes.has('JTTY') && ftB;
  if (want && !jttyB.proc) jttyB.start();
  else if (!want && jttyB.proc) jttyB.stop();
}
setInterval(tick, 200);

parentPort.on('message', (m) => {
  if (m.t === 'audio' && m.samples) { if (m.ch === 1) pushAudioB(m.samples, m.at); else pushAudio(m.samples, m.at); }
  else if (m.t === 'modes') {
    modes = new Set((m.modes || []).filter((x) => ['FT8', 'FT4', 'FT2', 'WSPR', 'JT65', 'JTTY', 'MSK144'].indexOf(x) >= 0));
    if (m.mskP === 15 || m.mskP === 30) { mskP = m.mskP; if (msk) msk.setPeriod(mskP); }
    if (modes.has('MSK144')) mskStart(); else msk = null;
    if ((m.modes || []).indexOf('JTTY') >= 0) { if (!jtty.proc && !jtty.start()) parentPort.postMessage({ t: 'log', msg: 'JTTY : décodeur indisponible (lib/bin/jttyd ou jttyd.exe : Linux ou Windows x86-64 requis)' }); }
    else if (jtty.proc) jtty.stop();
    jttyBUpdate();
    if ((m.modes || []).indexOf('SSTV') >= 0) { if (!sstv) sstv = new SstvDecoder(sstvEvent); drm.start(); }
    else { if (sstv) { if (sstv.img) sstv.endImage(false, 'fenêtre fermée'); sstv = null; } drm.stop(); }
  }
  else if (m.t === 'dial' && Number.isFinite(m.hz)) { dialHz = m.hz; if (Number.isFinite(m.hzB)) dialHzB = m.hzB; }
  else if (m.t === 'latency' && Number.isFinite(m.ms)) latency = m.ms / 1000;
  else if (m.t === 'ap') {
    const c = { mycall: m.mycall, hiscall: m.hiscall, mygrid: m.mygrid, hisgrid: m.hisgrid, qp: m.qp, rx: m.rx, tx: m.tx, hound: m.hound || 0, rx2: m.rx2 || 0, tx2: m.tx2 || 0 };
    if (m.ch === 1) apCtxB = c; else { apCtx = c; if (msk && c.mycall) msk.setCalls(c.mycall); }
  }
  else if (m.t === 'drm_restart') drm.restart();
  else if (m.t === 'sstv_ctl') {
    // Synchro SSTV (choix d'un membre qui a la main) : départ sans VIS, pente automatique, image redressée
    if (!sstv) return;
    if (m.op === 'force') sstv.force(String(m.mode || ''));
    else if (m.op === 'auto') sstv.autoSlant = !!m.on;
    else if (m.op === 'redo') sstv.redo(m.ppm, m.dx);
  }
  else if (m.t === 'ftb') { ftB = !!m.on; jttyBUpdate(); } // décodage du récepteur SUB (voie droite) : FT, JT65, WSPR, JTTY
  else if (m.t === 'rtty') {
    const want = new Map((m.cfgs || []).map((c) => [c.key, c]));
    for (const k of Array.from(rtty.keys())) if (!want.has(k)) rtty.delete(k);
    for (const [k, c] of want) if (!rtty.has(k)) rtty.set(k, { demod: c.psk ? new PskDemod(Object.assign({ rate: RATE }, c)) : new RttyDemod(Object.assign({ rate: RATE }, c)), lvlAt: 0, ch: c.ch === 1 ? 1 : 0 });
  }
  else if (m.t === 'cw') {
    const want = new Map((m.cfgs || []).map((c) => [c.key, c]));
    for (const k of Array.from(cw.keys())) if (!want.has(k)) cw.delete(k);
    for (const [k, c] of want) if (!cw.has(k)) cw.set(k, { dec: new CwDecoder(Object.assign({ rate: RATE }, c)), lvlAt: 0, ch: c.ch === 1 ? 1 : 0 });
  }
  else if (m.t === 'reset') { if (msk) msk.reset(); base = null; written = 0; writtenB = 0; lateSince = 0; latency = 0.15; dtHist.length = 0; }
});
