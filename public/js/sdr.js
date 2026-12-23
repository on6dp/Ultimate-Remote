/*
 * sdr.js — page SDR (/sdr), à la manière de SmartSDR (Flex).
 *
 * Panadapter (spectre) et cascade, un drapeau par récepteur du TRX (« slice » : lettre, antenne, largeur, TX, fréquence),
 * bande passante grisée, clic ou glisser pour accorder le TRX, molette : zoom autour de la souris comme KiwiSDR / OpenWebRX
 * (Ctrl + molette : pas d'accord ; inversable dans DISP), spots du DX cluster.
 * Deux sources :
 *   - le scope du TRX (IC-7300, IC-7760 : courbe envoyée par le CI-V, relayée par la page Station) ;
 *   - le récepteur SDR de la station (RX888 MkII par SDR++ et l'agent SDR) : 0 à 60 MHz, vue choisie par la page
 *     (bas, haut, nombre de points), calculée par l'agent.
 * AUTO : le RX888 quand le récepteur choisi est sur l'antenne du RX888 (ANT 2 par défaut), sinon le scope du TRX.
 * Les commandes passent par le serveur comme partout ailleurs (main, droits, sécurités).
 */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* stockage bloqué */ } }
  };
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const DPR = () => Math.min(2, window.devicePixelRatio || 1);

  // ------------------------------------------------------------ état
  let ws = null, me = null, st = null, creds = null, retry = 0, lastMsg = 0;
  const pend = {};
  const pendF = { A: null, B: null, atA: 0, atB: 0, newA: false, newB: false };
  const PEND_HOLD = 4000;
  const sendTimers = {};
  const SPANS = [2500, 5000, 10000, 25000, 50000, 100000, 250000, 500000];
  // Bandes : nom, bas, haut, fréquence et mode par défaut (comme le dashboard)
  const BANDS = [['160', 1.81e6, 2.0e6, 1840e3, 'LSB'], ['80', 3.5e6, 3.8e6, 3700e3, 'LSB'], ['60', 5.3515e6, 5.3665e6, 5357e3, null], ['40', 7.0e6, 7.2e6, 7100e3, 'LSB'],
    ['30', 10.1e6, 10.15e6, 10136e3, null], ['20', 14.0e6, 14.35e6, 14200e3, 'USB'], ['17', 18.068e6, 18.168e6, 18130e3, 'USB'], ['15', 21.0e6, 21.45e6, 21250e3, 'USB'],
    ['12', 24.89e6, 24.99e6, 24950e3, 'USB'], ['10', 28.0e6, 29.7e6, 28500e3, 'USB'], ['6', 50.0e6, 52.0e6, 50150e3, 'USB'], ['4', 69.9e6, 70.5e6, 70200e3, 'USB']];
  const bandOf = (hz) => BANDS.find((b) => hz >= b[1] - 1 && hz <= b[2] + 1) || null;
  const L = {
    src: store.get('rs.sdr.src', 'auto'),            // auto | trx | sdr
    pal: store.get('rs.sdr.pal', 'flex'),
    autoBlack: store.get('rs.sdr.ab', '1') === '1',
    black: Number(store.get('rs.sdr.black', '12')),   // niveau du noir (%)
    gain: Number(store.get('rs.sdr.gain', '100')),    // contraste (%)
    split: Number(store.get('rs.sdr.split', '45')),   // part du spectre dans la hauteur (%)
    peak: store.get('rs.sdr.peak', '0') === '1',
    avg: store.get('rs.sdr.avg', '1') === '1',
    spots: store.get('rs.sdr.spots', '1') === '1',
    edges: store.get('rs.sdr.edges', '1') === '1',
    step: store.get('rs.sdr.step', 'auto'),
    wheel: store.get('rs.sdr.wheel', 'zoom'),          // molette sur le spectre : zoom (KiwiSDR, OpenWebRX) ou accord ; Ctrl : l'autre
    wfSec: Number(store.get('rs.sdr.wfsec', '60')),     // durée de la cascade (s)
    dbAuto: store.get('rs.sdr.dba', '1') === '1',
    dbTop: Number(store.get('rs.sdr.dbt', '-40')),    // haut de l'échelle (dBFS), échelle manuelle
    dbRange: Number(store.get('rs.sdr.dbr', '90')),   // hauteur de l'échelle (dB)
    view: null,                                       // RX888 : vue { lo, hi } (Hz)
    act: null,                                        // récepteur actif sur cette page : 'A' (MAIN) ou 'B' (SUB)
    side: store.get('rs.sdr.side', window.innerWidth < 760 ? '0' : '1') === '1', // panneau de droite ouvert (fermé d'office sur un téléphone)
    listening: false,
    fly: null
  };
  // Vues du RX888 : [0] panorama du haut (VFO A, ou le seul panorama), [1] panorama du VFO B (TRX à deux récepteurs)
  L.vw = [null, null]; L.lastFw = [null, null];
  L.two = store.get('rs.sdr.two', '1') === '1';
  for (const [w, k] of [[0, 'rs.sdr.view'], [1, 'rs.sdr.viewB']]) { try { const v = JSON.parse(store.get(k, 'null')); if (v && v.hi > v.lo) L.vw[w] = v; } catch (e) { /* */ } }
  const saveView = (w) => { if (L.vw[w]) store.set(w ? 'rs.sdr.viewB' : 'rs.sdr.view', JSON.stringify(L.vw[w])); };
  const spots = new Map();

  function S() {
    const s = Object.assign({}, (st && st.radio) || {});
    const now = Date.now();
    for (const k in pend) { if (now - pend[k].at < 1500) s[k] = pend[k].v; else delete pend[k]; }
    if (pendF.A != null && now - pendF.atA < PEND_HOLD) s.freq = pendF.A;
    if (pendF.B != null && now - pendF.atB < PEND_HOLD) s.freqB = pendF.B;
    return s;
  }
  const model = () => (st && (st.rigModel || (st.radio && st.radio.model))) || null;
  const RIG = () => (window.RIGS || {})[model()] || null;
  const iControl = () => !!(st && me && st.controllerCid != null && st.controllerCid === me.cid);
  const otherTab = () => !!(st && me && st.controller === me.call && st.controllerCid !== me.cid);
  const hasScope = () => !!(RIG() && RIG().SCOPE && st && st.station);
  const dualRx = () => !!(RIG() && RIG().SUB_BADGES);
  const dualScope = () => !!(RIG() && RIG().CONTROL && RIG().CONTROL.scDual);
  const sdrInfo = () => (st && st.sdr) || null;
  const sdrAnt = () => (st && Number(st.sdrAnt)) || 2;
  const antCtl = (x) => { const R = RIG(); return R && R.CONTROL && (R.CONTROL['ant' + x] || (x ? null : R.CONTROL.ant)) ? (R.CONTROL['ant' + x] ? 'ant' + x : 'ant') : null; };
  const antOf = (x) => { const s = S(), id = antCtl(x); return id ? s[id] : null; };
  const actX = () => (L.act === 'B' && dualRx() ? 'B' : '');
  const txSide = (s) => (s.txVfo != null ? (s.txVfo === 1 ? 'B' : 'A') : (s.split ? 'B' : 'A'));
  // RX888 : un panorama par VFO (A en haut, B en bas) sur les TRX à deux récepteurs, quand le SUB sert
  const twoSdr = () => { const sc = source(); return (sc === 'sdr' || sc === 'sim') && L.two && dualRx() && subShown(S()); };
  // Vue du RX888 d'un panorama : 0 = haut (VFO A ou le seul), 1 = VFO B
  const slotOf = (p) => (p && p.kind === 'sdr' && p.side ? 1 : 0);
  // Slice propre au panorama (scope MAIN / SUB de l'IC-7760, ou panoramas A / B du RX888) ; null = celle du récepteur actif
  const panSlice = (p) => ((p.kind === 'trx' && dualScope()) || (p.kind === 'sdr' && pans.length > 1) ? (p.side ? 'B' : 'A') : null);

  // ------------------------------------------------------------ messages
  let msgTimer = 0;
  function say(t, cls, ms) {
    const m = $('msg');
    m.textContent = t || '';
    m.className = 'sdr-msg' + (cls ? ' ' + cls : '');
    clearTimeout(msgTimer);
    if (t && ms !== 0) msgTimer = setTimeout(() => { m.textContent = ''; m.className = 'sdr-msg'; }, ms || 5000);
  }
  function send(o) { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); }
  // Main partagée : même opérateur avec la main dans un autre onglet (dashboard sur l'autre écran) — la page SDR accorde
  // le TRX avec cette main sans la prendre ; l'émission reste sur l'autre onglet
  const shared = () => !iControl() && otherTab();
  function needControl() {
    if (iControl() || shared()) return true;
    say(st && st.controller && !otherTab() ? st.controller + ' a la main : demandez-la, ou attendez qu’elle soit libre.' : 'Prenez d’abord la main (bouton en haut à droite).', 'warn');
    const b = $('ctrlBtn');
    b.classList.remove('pulse'); void b.offsetWidth; b.classList.add('pulse');
    return false;
  }
  function setCtl(id, v) {
    if (!needControl()) return false;
    const R = RIG(), c = R && R.CONTROL[id];
    if (!c) { say('Cette commande n’existe pas sur le ' + ((R && R.NAME) || 'TRX') + '.', 'warn'); return false; }
    let val = v;
    try { val = R.validate(id, v, S()); } catch (e) { say(e.message, 'warn'); return false; }
    if (c.type !== 'action') pend[id] = { v: val, at: Date.now() };
    clearTimeout(sendTimers[id]);
    sendTimers[id] = setTimeout(() => send({ t: 'set', ctl: id, value: val }), c.type === 'level' ? 90 : 0);
    render();
    return true;
  }
  function tuneTo(side, hz) {
    if (!needControl()) return;
    const R = RIG();
    hz = Math.round(clamp(hz, (R && R.FREQ_MIN) || 30000, (R && R.FREQ_MAX) || 75e6));
    if (side === 'B') { pendF.B = hz; pendF.atB = Date.now(); pendF.newB = true; } else { pendF.A = hz; pendF.atA = Date.now(); pendF.newA = true; }
    if (!sendTimers.freq) {
      sendTimers.freq = setTimeout(() => {
        sendTimers.freq = 0;
        const m = { t: 'set' };
        if (pendF.A != null && pendF.newA) { m.freq = pendF.A; pendF.newA = false; }
        if (pendF.B != null && pendF.newB) { m.freqB = pendF.B; pendF.newB = false; }
        send(m);
      }, 70);
    }
    render();
  }
  function setMode(side, name) {
    if (!needControl()) return;
    const R = RIG(), k = R && (R.MODE_KEYS || []).find((x) => x[1] === name);
    if (!k) return say('Mode ' + name + ' non disponible.', 'warn');
    send({ t: 'set', mode: k[0], sub: side === 'B' });
  }

  // ------------------------------------------------------------ fréquences, pas, bande passante
  const pad3 = (n) => String(n).padStart(3, '0');
  const fmtF = (hz) => (hz == null ? '—' : Math.floor(hz / 1e6) + '.' + pad3(Math.floor(hz / 1e3) % 1000) + '.' + pad3(Math.round(hz) % 1000));
  const kTxt = (hz) => (hz >= 1000 ? (hz / 1000).toFixed(hz % 1000 ? (hz % 100 ? 2 : 1) : 1) + 'K' : Math.round(hz) + '');
  function stepHz(x) {
    if (L.step !== 'auto') return Number(L.step) || 100;
    const md = (x ? S().modeB : S().mode) || '';
    return /^(CW|RTTY|PSK|DATA)|-D$/.test(md) ? 10 : /^FM/.test(md) ? 1000 : 100;
  }
  const snap = (hz, stp) => Math.round(hz / stp) * stp;
  // Côté de la porteuse : -1 = bande latérale inférieure (LSB, DATA-L, CW-L / CW-R, RTTY des Icom, RTTY-L)
  const lsbLike = (md) => /^LSB|^DATA-L|^CW-L|^CW-R|^RTTY$|^RTTY-L|^D-L/.test(md || '');
  // Icom : largeur du filtre en service (1A 03), sinon largeurs d'origine FIL1 / FIL2 / FIL3
  function icomFw(md, x, s) {
    const R = RIG(), fil = s['fil' + x] || s.fil || 1, i = s['filWi' + x];
    if (/^FM/.test(md)) return [15000, 10000, 7000][clamp(fil - 1, 0, 2)];
    if (i != null) { const h = R && R.filHz ? R.filHz(md, i) : /^AM/.test(md) ? 200 + i * 200 : i <= 9 ? 50 + i * 50 : 600 + (i - 10) * 100; if (h) return h; }
    if (/-D$/.test(md)) return [3000, 1200, 500][clamp(fil - 1, 0, 2)];
    const t = /^CW/.test(md) ? [1200, 500, 250] : /^RTTY/.test(md) ? [2400, 500, 250] : /^AM/.test(md) ? [9000, 6000, 3000] : [3000, 2400, 1800];
    return t[clamp(fil - 1, 0, 2)];
  }
  /** Bande passante d'un récepteur (x : '' = MAIN / VFO-A, 'B' = SUB) en Hz RF ; adj = bords à tirer (TWIN PBT) */
  function pbOf(x) {
    const s = S(), R = RIG(), md = (x ? s.modeB : s.mode) || '', f = x ? s.freqB : s.freq;
    if (!f || !R) return null;
    const icom = !!(R.CONTROL && R.CONTROL.fil), sym = /^(AM|FM)|FM/.test(md), cen = /^(CW|RTTY)/.test(md);
    let fw, lo0, hi0, adj = false;
    if (icom) {
      fw = icomFw(md, x, s);
      const pi = s['pbtIn' + x] != null ? s['pbtIn' + x] : 128, po = s['pbtOut' + x] != null ? s['pbtOut' + x] : 128;
      const si = (pi - 128) / 128 * fw / 2, so = (po - 128) / 128 * fw / 2;
      lo0 = -fw / 2 + Math.max(si, so); hi0 = fw / 2 + Math.min(si, so);
      if (hi0 - lo0 < 50) { const m = (lo0 + hi0) / 2; lo0 = m - 25; hi0 = m + 25; }
      adj = !/^FM/.test(md) && !!R.CONTROL['pbtIn' + x];
    } else {
      const tab = R.widthTable ? R.widthTable(md) : null, wi = s['width' + x], nar = !!s['narrow' + x];
      const narHz = nar ? (/^(CW|DATA|RTTY|PSK)/.test(md) ? 500 : /SB$/.test(md) ? 1800 : 0) : 0;
      fw = narHz || (tab && wi ? tab[wi - 1] : tab ? 3000 : /^AM/.test(md) ? 6000 : /FM/.test(md) ? 12000 : 2400);
      const sh = s['shift' + x] || 0;
      lo0 = sh - fw / 2; hi0 = sh + fw / 2;
      // Yaesu : bords tirables (WIDTH + IF SHIFT), sauf en AM / FM
      const C = R.CONTROL || {};
      adj = !sym && !!((C['width' + x] && tab) || C['shift' + x]);
    }
    const C = cOf(md, fw);
    const sg = lsbLike(md) ? -1 : 1;
    const lo = sg > 0 ? f + C + lo0 : f - C - hi0, hi = sg > 0 ? f + C + hi0 : f - C - lo0;
    return { f, md, fw, lo0, hi0, C, sg, lo, hi, adj, icom, bw: Math.round(hi0 - lo0), x };
  }
  // Centre BF du filtre : CW / RTTY / AM / FM centrés sur la porteuse ; DATA 1500 Hz ; SSB 300 Hz + la moitié de la largeur
  function cOf(md, fw) {
    if (/^(AM|FM)|FM/.test(md) || /^(CW|RTTY)/.test(md)) return 0;
    return /^(DATA|PSK)|-D$/.test(md) || model() === 'ic7760' ? 1500 : 300 + fw / 2;
  }
  // Largeurs du filtre en service des Icom (1A 03) : n° le plus haut selon le mode
  const filMax = (md) => (/^AM/.test(md) ? 49 : /^RTTY/.test(md) ? 31 : 40);
  /** Bord de la bande passante tiré jusqu'à fe (Hz RF). cur = bande passante actuelle, st0 = au début du geste,
   *  both = les deux bords ensemble (Maj). Icom : TWIN PBT (l'IC-7760 élargit aussi le filtre) ; Yaesu : WIDTH + IF SHIFT. */
  function dragEdge(cur, st0, edge, fe, both) {
    const pb = cur.icom ? cur : st0;
    const a = pb.sg > 0 ? fe - pb.f : pb.f - fe; // bord en Hz BF (depuis la porteuse)
    const moveLo = (edge === 'L') === (pb.sg > 0);
    let A = pb.C + pb.lo0, B = pb.C + pb.hi0;
    if (both) { const m = (A + B) / 2, h = Math.max(25, Math.abs(a - m)); A = m - h; B = m + h; }
    else if (moveLo) A = Math.min(a, B - 50);
    else B = Math.max(a, A + 50);
    return cur.icom ? icomEdge(cur, A - cur.C, B - cur.C, moveLo, both) : yaesuEdge(cur, A, B, moveLo, both);
  }
  function icomEdge(pb, lo0, hi0, moveLo, both) {
    const R = RIG(), x = pb.x, md = pb.md, wid = 'filWi' + x;
    let fw = pb.fw;
    // IC-7760 : plus large que le filtre en service → on élargit le filtre lui-même (1A 03)
    if (hi0 - lo0 > fw && R.CONTROL[wid] && R.filHz) {
      const mx = filMax(md);
      let i = 0;
      while (i < mx && R.filHz(md, i) < hi0 - lo0) i++;
      const nw = R.filHz(md, i);
      if (nw && nw !== fw && setCtl(wid, i)) fw = nw;
    }
    // TWIN PBT : bord bas entre -fw et 0, bord haut entre 0 et fw, largeur au plus fw
    if (both) { const m = clamp((lo0 + hi0) / 2, -fw / 2, fw / 2), h = clamp((hi0 - lo0) / 2, Math.max(25, Math.abs(m)), Math.min(fw / 2, fw - Math.abs(m))); lo0 = m - h; hi0 = m + h; }
    else if (moveLo) { lo0 = clamp(lo0, -fw, Math.min(0, hi0 - 50)); if (hi0 - lo0 > fw) hi0 = lo0 + fw; }
    else { hi0 = clamp(hi0, Math.max(0, lo0 + 50), fw); if (hi0 - lo0 > fw) lo0 = hi0 - fw; }
    const si = lo0 + fw / 2, so = hi0 - fw / 2;
    const pi = clamp(Math.round(128 + si / (fw / 2) * 128), 0, 255), po = clamp(Math.round(128 + so / (fw / 2) * 128), 0, 255);
    setCtl('pbtIn' + x, pi); setCtl('pbtOut' + x, po);
  }
  // Yaesu : NARROW impose sa largeur → on le coupe d'abord ; la largeur part quand le TRX l'a confirmé
  // (le serveur refuse WIDTH tant que NARROW est allumé)
  const widthWait = {};
  function widthSet(x, wi) {
    const R = RIG(), id = 'width' + x, nid = 'narrow' + x, real = (st && st.radio) || {};
    if (!(real[nid] && R && R.CONTROL[nid])) return setCtl(id, wi);
    if (!needControl()) return false;
    if (!pend[nid]) setCtl(nid, 0);
    pend[id] = { v: wi, at: Date.now() };
    clearTimeout(widthWait[x]);
    let n = 0;
    const go = () => { const r = (st && st.radio) || {}; if (!r[nid]) setCtl(id, wi); else if (++n < 15) widthWait[x] = setTimeout(go, 150); };
    widthWait[x] = setTimeout(go, 150);
    render();
    return true;
  }
  function yaesuEdge(pb, A, B, moveLo, both) {
    const R = RIG(), x = pb.x, s = S(), md = pb.md, C = R.CONTROL;
    const tab = R.widthTable ? R.widthTable(md) : null;
    let fw = pb.fw;
    if (tab && C['width' + x]) {
      const want = B - A;
      let bi = 0;
      for (let i = 1; i < tab.length; i++) if (Math.abs(tab[i] - want) < Math.abs(tab[bi] - want)) bi = i;
      if (s['width' + x] !== bi + 1 && !widthSet(x, bi + 1)) return;
      fw = tab[bi];
    }
    const cs = C['shift' + x];
    if (!cs) return;
    // Le bord qu'on ne tire pas reste en place : l'IF SHIFT compense le changement de largeur
    const mid = both ? (A + B) / 2 : moveLo ? B - fw / 2 : A + fw / 2, stp = cs.step || 20;
    const sh = clamp(Math.round((mid - cOf(md, fw)) / stp) * stp, cs.min, cs.max);
    if ((s['shift' + x] || 0) !== sh) setCtl('shift' + x, sh);
  }

  // ------------------------------------------------------------ source du spectre
  // AUTO : RX888 quand le récepteur actif est sur l'antenne du RX888 (ou si le TRX n'a pas de scope), sinon le scope du TRX
  function source() {
    if (L.src === 'sim') return 'sim'; // RX888 simulé (démo, sans récepteur)
    const sd = sdrInfo(), paired = !!sd, on = !!(sd && sd.on);
    if (L.src === 'trx' && hasScope()) return 'trx';
    if (L.src === 'sdr' && paired) return 'sdr';
    const a = antOf(actX());
    if (on && (a != null ? a === sdrAnt() : !hasScope())) return 'sdr';
    if (hasScope()) return 'trx';
    return paired ? 'sdr' : null;
  }
  // Le RX888 n'écoute pas l'antenne du TRX (autre antenne choisie) : bandeau sur le spectre
  function antWarn() {
    const a = antOf(actX());
    return a != null && a !== sdrAnt() ? 'Le RX888 écoute l’antenne d’ANT ' + sdrAnt() + ' ; le ' + (L.act === 'B' && dualRx() ? 'SUB' : 'TRX') + ' est sur ANT ' + a + '.' : '';
  }

  // ------------------------------------------------------------ palettes de la cascade
  const PAL_STOPS = {
    flex: [[0, [0, 0, 0]], [0.18, [0, 8, 60]], [0.38, [0, 50, 200]], [0.56, [0, 200, 255]], [0.72, [255, 255, 0]], [0.86, [255, 110, 0]], [1, [255, 0, 0]]],
    icom: [[0, [0, 0, 30]], [0.3, [0, 0, 160]], [0.5, [0, 160, 255]], [0.7, [255, 255, 0]], [0.85, [255, 128, 0]], [1, [255, 255, 255]]],
    fire: [[0, [0, 0, 0]], [0.3, [90, 0, 0]], [0.55, [220, 40, 0]], [0.8, [255, 200, 0]], [1, [255, 255, 230]]],
    green: [[0, [0, 0, 0]], [0.35, [0, 50, 10]], [0.65, [0, 200, 60]], [0.85, [190, 255, 120]], [1, [255, 255, 255]]],
    gray: [[0, [0, 0, 0]], [1, [255, 255, 255]]]
  };
  const PALS = {};
  for (const k in PAL_STOPS) {
    const s = PAL_STOPS[k], out = [];
    for (let i = 0; i < 256; i++) {
      const v = i / 255;
      let j = 1; while (j < s.length - 1 && s[j][0] < v) j++;
      const [a, ca] = s[j - 1], [b, cb] = s[j], t = b > a ? (v - a) / (b - a) : 0;
      out.push([0, 1, 2].map((q) => Math.round(ca[q] + (cb[q] - ca[q]) * clamp(t, 0, 1))));
    }
    PALS[k] = out;
  }

  // ------------------------------------------------------------ données reçues
  // Scope du TRX : une image par côté (0 MAIN, 1 SUB) ; RX888 : une ligne de la vue demandée
  const RFS = [{ at: 0 }, { at: 0 }];
  function onScope(m) {
    let bin;
    try { bin = atob(m.d || ''); } catch (e) { return; }
    const d = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) d[i] = bin.charCodeAt(i);
    const R = RIG(), max = (R && R.SCOPE && R.SCOPE.max) || 160, fix = (m.m & 1) === 1;
    const lo = fix ? m.f0 : m.f0 - m.f1, hi = fix ? m.f1 : m.f0 + m.f1;
    const lv = new Float32Array(d.length);
    for (let i = 0; i < d.length; i++) lv[i] = d[i] / max;
    const sd = m.s ? 1 : 0;
    Object.assign(RFS[sd], { at: Date.now(), lo, hi, m: m.m, oor: m.oor, lv, cen: m.f0, half: m.f1 });
    if (source() !== 'trx') return;
    layout();
    const p = pans.find((q) => q.side === sd);
    if (p) frameIn(p, { lo, hi, lv, db: null });
  }
  const SDRL = { at: 0, last: null };
  function onSdrLine(m) {
    let bin;
    try { bin = atob(m.d || ''); } catch (e) { return; }
    const n = bin.length, db = new Float32Array(n);
    for (let i = 0; i < n; i++) { const v = bin.charCodeAt(i); db[i] = v ? m.db0 + v * m.dbs : NaN; }
    SDRL.at = Date.now();
    if (source() !== 'sdr') return;
    layout();
    const w = m.w === 1 ? 1 : 0, p = pans.find((q) => q.kind === 'sdr' && slotOf(q) === w);
    if (p) frameIn(p, { lo: m.lo, hi: m.hi, lv: null, db });
  }
  // Échelle en dB (RX888) : automatique (bruit de fond en bas) ou réglée à la main (glisser l'échelle de droite)
  // (bruit de fond par panorama : les deux panoramas du RX888 peuvent être sur des bandes différentes)
  function dbScale(p) {
    const fl = p && p.floor;
    if (!L.dbAuto || fl == null) return { top: L.dbTop, bot: L.dbTop - L.dbRange };
    const bot = Math.round((fl - 8) / 2) * 2;
    return { top: bot + L.dbRange, bot };
  }
  function toLevels(fr, p) {
    if (fr.lv) return fr.lv;
    const { top, bot } = dbScale(p), k = 1 / (top - bot), lv = new Float32Array(fr.db.length);
    for (let i = 0; i < lv.length; i++) lv[i] = Number.isNaN(fr.db[i]) ? NaN : (fr.db[i] - bot) * k;
    return lv;
  }

  // ------------------------------------------------------------ panadapters
  let pans = [], panKey = '';
  function layout() {
    const src = source();
    let key = 'none';
    if (src === 'sdr' || src === 'sim') key = src + ':' + (twoSdr() ? '0,1' : '0');
    else if (src === 'trx') {
      const now = Date.now(), a = now - RFS[0].at < 1500, b = now - RFS[1].at < 1500;
      const s = S();
      if (dualScope() && s.scDual !== 0 && a && b) key = 'trx:0,1';
      else if (dualScope()) key = 'trx:' + (b && !a ? 1 : a && !b ? 0 : (s.scSel || 0));
      else key = 'trx:0';
    }
    key += '|' + model();
    if (key === panKey) return;
    const sameRig = panKey.split('|')[1] === key.split('|')[1];
    panKey = key;
    // Panoramas gardés quand ils restent (leur cascade aussi), les autres retirés
    const kind = src === 'trx' ? 'trx' : 'sdr', sim = src === 'sim';
    const sides = src ? key.split('|')[0].split(':')[1].split(',').map(Number) : [];
    const old = pans;
    if (!sameRig) { for (const p of old) p.el.remove(); old.length = 0; }
    pans = sides.map((sd) => { const i = old.findIndex((q) => q.side === sd && q.kind === kind && q.sim === sim); return i >= 0 ? old.splice(i, 1)[0] : mkPan(sd, kind, sim); });
    for (const p of old) p.el.remove();
    for (const p of pans) panTag(p);
    $('none').hidden = src != null;
    if (!src) noneMsg();
    for (const p of pans) $('pans').appendChild(p.el);
    $('pans').classList.toggle('two', pans.length > 1);
    requestAnimationFrame(() => { for (const p of pans) sizePan(p); sdrViewSend(true); render(); });
    scopeSubscribe();
  }
  function noneMsg() {
    const n = $('none');
    n.textContent = '';
    const R = RIG();
    const h = el('h2', null, 'Pas de spectre à montrer');
    const p = el('p');
    if (!st || !st.station) p.textContent = 'La station est hors ligne.';
    else p.textContent = 'Le ' + ((R && R.NAME) || (st && st.rigName) || 'TRX') + ' n’envoie pas son scope par CAT, et aucun récepteur SDR (RX888 par SDR++ et l’agent SDR) n’est relié à la station. ' +
      'Le scope du TRX arrive avec l’IC-7300 et l’IC-7760 ; le RX888 avec l’agent SDR (voir l’aide, section « Page SDR »).';
    n.append(h, p);
    const sb = el('button', 'sb', 'Tester sans RX888 (simulation)'); sb.type = 'button';
    sb.addEventListener('click', () => { L.src = 'sim'; store.set('rs.sdr.src', 'sim'); layout(); render(); });
    n.appendChild(sb);
    if (me && me.admin) { const b = el('button', 'sb', '⚙ Appairer l’agent SDR'); b.type = 'button'; b.addEventListener('click', () => agentDlg()); n.appendChild(b); }
  }

  function mkPan(side, kind, sim) {
    const p = { side, kind, sim: !!sim, frame: null, wfRange: null, peak: null, avg: null, W: 0, H: 0, slices: {}, spotEls: [] };
    const e = p.el = el('section', 'pan');
    e.dataset.side = side;
    // Colonne de boutons de gauche (comme SmartSDR) : zoom, bande, antenne, affichage, source
    const strip = el('nav', 'pan-strip');
    const btn = (t, tip, fn, cls) => { const b = el('button', 'ps' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.title = tip; b.addEventListener('click', (ev) => { ev.stopPropagation(); fn(b, ev); }); strip.appendChild(b); return b; };
    btn('+', 'Zoom avant (ou molette sur le spectre, autour de la souris)', () => zoom(p, 0.5));
    btn('−', 'Zoom arrière', () => zoom(p, 2));
    btn('BAND', 'Bandes', (b) => flyToggle(p, 'band', b));
    btn('ANT', 'Antenne du récepteur', (b) => flyToggle(p, 'ant', b));
    btn('DISP', 'Affichage : couleurs, contraste, pic, moyenne, spots, scope du TRX', (b) => flyToggle(p, 'disp', b));
    btn('SRC', 'Source du spectre : scope du TRX ou RX888', (b) => flyToggle(p, 'src', b));
    p.tag = el('span', 'ps-tag');
    strip.appendChild(p.tag);
    const body = p.body = el('div', 'pan-body');
    const spec = p.spec = el('div', 'pan-spec');
    p.cv = el('canvas', 'pan-cv'); spec.appendChild(p.cv);
    const grip = el('div', 'pan-grip'); grip.title = 'Glisser : hauteur du spectre et de la cascade';
    const wf = p.wf = el('div', 'pan-wf');
    p.wcv = el('canvas', 'pan-wcv'); wf.appendChild(p.wcv);
    const ov = p.ov = el('div', 'pan-ov');
    p.hov = el('div', 'pan-hov'); ov.appendChild(p.hov);
    p.warn = el('div', 'pan-warn'); ov.appendChild(p.warn);
    if (sim) { const t = el('div', 'pan-simtag', 'SIMULATION — RX888 virtuel, signaux inventés'); t.title = 'Démonstration sans récepteur : le spectre est calculé dans ce navigateur. Les clics accordent quand même le vrai TRX.'; ov.appendChild(t); }
    p.scale = el('div', 'pan-scale'); p.scale.title = 'Échelle (dB) : glisser vers le haut / le bas ; molette : plage ; double-clic : automatique';
    body.append(spec, grip, wf, ov, p.scale);
    p.flyEl = el('div', 'pan-fly'); p.flyEl.hidden = true;
    e.append(strip, body, p.flyEl);
    p.flyEl.addEventListener('pointerdown', (ev) => ev.stopPropagation());
    p.flyEl.addEventListener('wheel', (ev) => ev.stopPropagation());
    grip.addEventListener('pointerdown', (ev) => gripDrag(p, ev));
    scaleEvents(p);
    panEvents(p);
    return p;
  }
  // Étiquette verticale du panorama : SIMUL. / RX888 (+ A / B s'il y en a deux), MAIN / SUB / TRX pour le scope du TRX
  function panTag(p) {
    const two = pans.length > 1;
    p.tag.textContent = p.kind === 'sdr' ? (p.sim ? 'SIMUL.' : 'RX888') + (two ? ' · ' + (p.side ? 'B' : 'A') : '') : p.side ? 'SUB' : (dualScope() ? 'MAIN' : 'TRX');
  }
  function sizePan(p) {
    const r = p.body.getBoundingClientRect();
    const W = Math.max(100, Math.round(r.width)), H = Math.max(120, Math.round(r.height));
    const sh = Math.round(H * clamp(L.split, 20, 85) / 100);
    p.spec.style.height = sh + 'px';
    p.wf.style.top = (sh + 6) + 'px';
    p.SH = sh; p.WH = Math.max(10, H - sh - 6);
    p.body.style.setProperty('--sh', sh + 'px');
    const d = DPR();
    if (p.W !== W || p.cv.height !== Math.round(sh * d)) { p.cv.width = Math.round(W * d); p.cv.height = Math.round(sh * d); }
    if (p.wcv.width !== W || p.wcv.height !== p.WH) {
      // Cascade : garde l'image en changeant de taille (étirée)
      const old = p.wcv.width && p.wcv.height ? p.wcv : null;
      let tmp = null;
      if (old) { tmp = document.createElement('canvas'); tmp.width = old.width; tmp.height = old.height; tmp.getContext('2d').drawImage(old, 0, 0); }
      p.wcv.width = W; p.wcv.height = p.WH;
      const c = p.wcv.getContext('2d');
      c.fillStyle = '#000'; c.fillRect(0, 0, W, p.WH);
      if (tmp) c.drawImage(tmp, 0, 0, tmp.width, tmp.height, 0, 0, W, p.WH);
    }
    if (p.W !== W) { p.peak = null; p.avg = null; }
    p.W = W; p.H = H;
  }
  window.addEventListener('resize', () => { for (const p of pans) sizePan(p); sdrViewSend(true); render(); });

  // Vue d'un panadapter : RX888 → L.vw (une par panorama) ; scope du TRX → la dernière image reçue (sinon ± 25 kHz autour du VFO)
  function viewOf(p) {
    if (p.kind === 'sdr') return L.vw[slotOf(p)] || { lo: 0, hi: 60e6 };
    const f = RFS[p.side];
    if (f.at) return { lo: f.lo, hi: f.hi };
    const s = S(), c = (p.side ? s.freqB : s.freq) || 14.1e6;
    return { lo: c - 25000, hi: c + 25000 };
  }
  const xOf = (p, hz) => { const v = viewOf(p); return (hz - v.lo) / (v.hi - v.lo) * p.W; };
  const fOf = (p, x) => { const v = viewOf(p); return v.lo + x / p.W * (v.hi - v.lo); };

  // Nouvelle image : niveaux remis à la largeur de l'écran, moyenne et pic, puis une ligne de cascade
  function resample(fr, v, W, p) {
    const lv = toLevels(fr, p), n = lv.length, out = new Float32Array(W).fill(NaN), fs = (fr.hi - fr.lo) / n;
    for (let x = 0; x < W; x++) {
      const fa = v.lo + x / W * (v.hi - v.lo), fb = v.lo + (x + 1) / W * (v.hi - v.lo);
      const ia = (fa - fr.lo) / fs, ib = (fb - fr.lo) / fs;
      if (ib <= 0 || ia >= n) continue;
      const a = Math.max(0, Math.floor(ia)), b = Math.min(n - 1, Math.ceil(ib) - 1);
      let m = -Infinity;
      if (b > a) { for (let i = a; i <= b; i++) if (lv[i] > m) m = lv[i]; }
      else { const c = clamp((ia + ib) / 2 - 0.5, 0, n - 1), i0 = Math.floor(c), i1 = Math.min(n - 1, i0 + 1), t = c - i0; m = lv[i0] * (1 - t) + lv[i1] * t; }
      out[x] = m === -Infinity ? NaN : m;
    }
    return out;
  }
  function frameIn(p, fr) {
    if (!p.W) sizePan(p);
    // Bruit de fond (RX888) : médiane, lissée
    if (fr.db) {
      const a = Array.from(fr.db).filter((x) => !Number.isNaN(x)).sort((x, y) => x - y);
      if (a.length) { const med = a[a.length >> 2]; p.floor = p.floor == null ? med : p.floor + (med - p.floor) * 0.08; }
    }
    p.frame = fr;
    const v = viewOf(p), W = p.W, cur = resample(fr, v, W, p);
    const vk = Math.round(v.lo) + ':' + Math.round(v.hi) + ':' + W;
    if (p.vk !== vk) { p.peak = null; p.avg = null; p.vk = vk; }
    if (L.avg) {
      if (!p.avg) p.avg = Float32Array.from(cur);
      else for (let i = 0; i < W; i++) p.avg[i] = Number.isNaN(cur[i]) ? cur[i] : Number.isNaN(p.avg[i]) ? cur[i] : p.avg[i] + (cur[i] - p.avg[i]) * 0.4;
    }
    const show = L.avg ? p.avg : cur;
    if (L.peak) {
      if (!p.peak) p.peak = Float32Array.from(show);
      else for (let i = 0; i < W; i++) p.peak[i] = Number.isNaN(show[i]) ? p.peak[i] : Math.max(show[i], p.peak[i] - 0.0025);
    }
    p.show = show;
    wfLine(p, cur, v);
    drawSpec(p);
  }
  // Cascade : décalée quand la vue change (accord en CENTER, glisser du RX888), puis une ligne en haut
  function wfLine(p, cur, v) {
    const c = p.wcv.getContext('2d'), W = p.wcv.width, H = p.wcv.height;
    if (!W || !H) return;
    const r = p.wfRange;
    if (r && (Math.abs(r.lo - v.lo) > 0.5 || Math.abs(r.hi - v.hi) > 0.5)) {
      const span = v.hi - v.lo, x0 = (r.lo - v.lo) / span * W, w = (r.hi - r.lo) / span * W;
      const tmp = document.createElement('canvas'); tmp.width = W; tmp.height = H; tmp.getContext('2d').drawImage(p.wcv, 0, 0);
      c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
      if (w > 1 && w < W * 64) c.drawImage(tmp, 0, 0, W, H, x0, 0, w, H);
    }
    p.wfRange = { lo: v.lo, hi: v.hi };
    // Durée de la cascade (DISP) : lignes par image selon le temps écoulé depuis la précédente (au moins une)
    const now = Date.now(), dt = p.wfAt ? Math.min(2000, now - p.wfAt) : 100;
    p.wfAt = now;
    p.wfAcc = (p.wfAcc || 0) + H * dt / (L.wfSec * 1000);
    const rows = clamp(Math.floor(p.wfAcc), 1, 40);
    p.wfAcc = Math.max(0, p.wfAcc - rows);
    c.drawImage(p.wcv, 0, 0, W, H - rows, 0, rows, W, H - rows);
    const img = c.createImageData(W, 1), pal = PALS[L.pal] || PALS.flex;
    // Noir et contraste : niveau 0..1 → couleur
    let blk = L.black / 100;
    if (L.autoBlack) {
      const a = Array.from(cur).filter((x) => !Number.isNaN(x)).sort((x, y) => x - y);
      if (a.length) { const med = a[Math.floor(a.length * 0.4)]; p.autoBlk = p.autoBlk == null ? med : p.autoBlk + (med - p.autoBlk) * 0.1; blk = p.autoBlk - 0.1; } // bruit de fond : bleu nuit, comme SmartSDR
    }
    const g = 1.3 * L.gain / 100; // palette entière sur environ 70 dB au-dessus du noir (RX888)
    for (let x = 0; x < W; x++) {
      const lv = cur[x], q = x * 4;
      if (Number.isNaN(lv)) { img.data[q] = 12; img.data[q + 1] = 14; img.data[q + 2] = 18; img.data[q + 3] = 255; continue; }
      const k = pal[clamp(Math.round((lv - blk) * g * 255), 0, 255)];
      img.data[q] = k[0]; img.data[q + 1] = k[1]; img.data[q + 2] = k[2]; img.data[q + 3] = 255;
    }
    for (let r = 0; r < rows; r++) c.putImageData(img, 0, r);
  }
  // Pas de la grille de fréquences : 1, 2, 2,5 ou 5 × 10^n, environ 100 px
  function gridStep(span, W) {
    const raw = span / Math.max(2, W / 110), p10 = Math.pow(10, Math.floor(Math.log10(raw)));
    return [1, 2, 2.5, 5, 10].map((m) => m * p10).find((v) => v >= raw) || 10 * p10;
  }
  const fLabel = (hz, stp) => (hz / 1e6).toFixed(stp >= 100000 ? 1 : stp >= 10000 ? 2 : stp >= 1000 ? 3 : 4);
  function drawSpec(p) {
    const cv = p.cv, c = cv.getContext('2d'), d = DPR(), W = p.W, H = p.SH;
    if (!W || !H) return;
    c.setTransform(d, 0, 0, d, 0, 0);
    // Fond de SmartSDR : noir bleuté, plus clair vers le haut
    const bg = c.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#0a1322'); bg.addColorStop(1, '#02050a');
    c.fillStyle = bg; c.fillRect(0, 0, W, H);
    const v = viewOf(p), span = v.hi - v.lo, xf = (hz) => (hz - v.lo) / span * W;
    p.body.dataset.v = Math.round(v.lo) + ':' + Math.round(v.hi); // vue affichée (essais automatiques)
    // Hors des bandes radioamateur : un peu plus sombre (rouge très léger), comme les bords de bande de SmartSDR
    if (L.edges) {
      c.fillStyle = 'rgba(120, 20, 20, .16)';
      let x = 0;
      const inB = BANDS.filter((b) => b[2] > v.lo && b[1] < v.hi).sort((a, b) => a[1] - b[1]);
      for (const b of inB) { const a = xf(b[1]); if (a > x) c.fillRect(x, 0, a - x, H); x = Math.max(x, xf(b[2])); }
      if (x < W) c.fillRect(x, 0, W - x, H);
      c.strokeStyle = 'rgba(255, 70, 70, .55)'; c.lineWidth = 1;
      for (const b of inB) for (const e of [b[1], b[2]]) { const xe = Math.round(xf(e)) + 0.5; if (xe > 0 && xe < W) { c.beginPath(); c.moveTo(xe, 0); c.lineTo(xe, H); c.stroke(); } }
    }
    // Grille : fréquences (traits verticaux), niveaux (horizontaux)
    const stp = gridStep(span, W);
    c.strokeStyle = 'rgba(70, 95, 125, .35)'; c.lineWidth = 1;
    c.font = '11px "Segoe UI", Roboto, Arial, sans-serif'; c.fillStyle = 'rgba(210, 225, 240, .85)'; c.textAlign = 'center';
    for (let hz = Math.ceil(v.lo / stp) * stp; hz < v.hi; hz += stp) {
      const x = Math.round(xf(hz)) + 0.5;
      c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H - 16); c.stroke();
      if (x > 18 && x < W - 18) c.fillText(fLabel(hz, stp), x, H - 4); // pas d'étiquette coupée au bord
    }
    const sc = p.kind === 'sdr' ? dbScale(p) : null;
    if (sc) {
      const ds = sc.top - sc.bot, ppd = (H - 18) / ds, dst = [5, 10, 20, 30, 50].find((q) => q * ppd >= 22) || 50; // au moins 22 px entre deux graduations
      for (let db = Math.ceil(sc.bot / dst) * dst; db < sc.top; db += dst) {
        const y = Math.round((1 - (db - sc.bot) / ds) * (H - 18)) + 0.5;
        c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke();
      }
      const sk = sc.top + ':' + sc.bot + ':' + H;
      if (p.scaleKey !== sk) { p.scaleKey = sk; p.scale.textContent = '';
      for (let db = Math.ceil(sc.bot / dst) * dst; db < sc.top; db += dst) {
        const y = (1 - (db - sc.bot) / ds) * (H - 18);
        if (y < 16) continue; // pas sous l'unité (dBFS)
        const t = el('span', null, String(db)); t.style.top = (y - 7) + 'px'; p.scale.appendChild(t);
      }
      const u = el('span', 'u', 'dBFS'); p.scale.appendChild(u); }
    } else {
      for (let k = 1; k < 8; k++) { const y = Math.round(k * (H - 18) / 8) + 0.5; c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
      if (p.scaleKey) { p.scaleKey = ''; p.scale.textContent = ''; }
    }
    // Spectre : rempli (bleu translucide) et tracé clair, comme SmartSDR ; pic en jaune
    const data = p.show, hh = H - 18, yOf = (lv) => hh - clamp(lv, 0, 1.05) * (hh - 4);
    if (data) {
      const grd = c.createLinearGradient(0, 0, 0, hh);
      grd.addColorStop(0, 'rgba(120, 190, 255, .55)'); grd.addColorStop(1, 'rgba(20, 60, 140, .12)');
      c.beginPath();
      let started = false;
      for (let x = 0; x < W; x++) {
        const lv = data[x];
        if (Number.isNaN(lv)) { if (started) { c.lineTo(x, hh); c.closePath(); started = false; } continue; }
        if (!started) { c.moveTo(x, hh); started = true; }
        c.lineTo(x + 0.5, yOf(lv));
      }
      if (started) { c.lineTo(W, hh); c.closePath(); }
      c.fillStyle = grd; c.fill();
      c.beginPath(); started = false;
      for (let x = 0; x < W; x++) { const lv = data[x]; if (Number.isNaN(lv)) { started = false; continue; } if (!started) { c.moveTo(x + 0.5, yOf(lv)); started = true; } else c.lineTo(x + 0.5, yOf(lv)); }
      c.strokeStyle = '#d8ecff'; c.lineWidth = 1; c.stroke();
      if (L.peak && p.peak) {
        c.beginPath(); started = false;
        for (let x = 0; x < W; x++) { const lv = p.peak[x]; if (Number.isNaN(lv)) { started = false; continue; } if (!started) { c.moveTo(x + 0.5, yOf(lv)); started = true; } else c.lineTo(x + 0.5, yOf(lv)); }
        c.strokeStyle = 'rgba(255, 210, 60, .75)'; c.stroke();
      }
    }
    if (p.kind === 'trx') {
      const f = RFS[p.side];
      if (f.oor) { c.fillStyle = '#ff8a1f'; c.font = 'bold 13px "Segoe UI", Arial, sans-serif'; c.textAlign = 'center'; c.fillText('OUT OF RANGE', W / 2, H / 2); }
    }
    overlays(p);
  }

  // ------------------------------------------------------------ drapeaux, bande passante, spots (éléments de la page)
  // Slice B (SUB) montrée seulement quand le récepteur SUB écoute (DUAL RX / DUAL WATCH), qu'il est choisi (sur le TRX ou
  // ici) ou qu'il sert à l'émission (SPLIT) ; état de la double réception inconnu : montrée
  function subShown(s) {
    if (!dualRx() || !s.freqB) return false;
    if (s.dualRx == null) return true;
    return s.dualRx === 1 || s.vfoSel === 1 || L.act === 'B' || txSide(s) === 'B';
  }
  function slicesOf(p) {
    const s = S(), out = [];
    if (p.kind === 'sdr' && !twoSdr()) { out.push('A'); if (subShown(s)) out.push('B'); }
    else if (p.kind === 'sdr' || dualScope()) { out.push(p.side ? 'B' : 'A'); const o = p.side ? 'A' : 'B', fo = o === 'B' ? s.freqB : s.freq, v = viewOf(p); if (fo && fo > v.lo && fo < v.hi && (o === 'A' || subShown(s))) out.push(o); }
    else out.push('A');
    return out;
  }
  function overlays(p) {
    const s = S(), W = p.W, SH = p.SH, H = p.H, v = viewOf(p);
    const want = slicesOf(p), tx = txSide(s);
    p.flagRects = [];
    for (const k of Object.keys(p.slices)) if (want.indexOf(k) < 0) { for (const e of Object.values(p.slices[k])) { if (Array.isArray(e)) e.forEach((g) => g.remove()); else if (e && e.remove) e.remove(); } delete p.slices[k]; }
    for (const k of want) {
      const x = k === 'B' ? 'B' : '', pb = pbOf(x), o = p.slices[k] || (p.slices[k] = mkSlice(p, k));
      if (!pb) { o.pb.hidden = o.line.hidden = o.flag.hidden = true; continue; }
      const xa = xOf(p, pb.lo), xb = xOf(p, pb.hi), xc = xOf(p, pb.f), vis = xb > -40 && xa < W + 40;
      o.pb.hidden = o.line.hidden = !vis;
      o.pb.style.left = xa + 'px'; o.pb.style.width = Math.max(2, xb - xa) + 'px';
      o.line.style.left = Math.round(xc) + 'px';
      // Slice d'émission : trait rouge et TX allumé (TRX à un récepteur en SPLIT : l'émission est sur le VFO B, repère à part)
      const txSlice = dualRx() ? tx === k : k === 'A' && !s.split;
      o.line.classList.toggle('tx', txSlice);
      o.pb.classList.toggle('adj', pb.adj);
      for (const g of o.grips) {
        const top = g.dataset.wf === '1' ? SH + 28 : Math.round(SH * 0.45);
        g.hidden = !vis || !pb.adj || top + 24 > H;
        g.style.left = Math.round(g.dataset.e === 'L' ? xa : xb) + 'px'; g.style.top = top + 'px';
      }
      // Drapeau : à droite du trait (à gauche près du bord droit), dans la vue même si la slice en sort (flèche)
      o.flag.hidden = false;
      const fw = o.flag.offsetWidth || 170, left = xc + 8 + fw > W - 46 ? xc - 8 - fw : xc + 8;
      const fl = clamp(left, 2, W - fw - 46), fh = o.flag.offsetHeight || 64;
      let top = 4;
      for (const r of p.flagRects) if (fl < r[1] && fl + fw > r[0] && top < r[3] && top + fh > r[2]) top = r[3] + 3;
      p.flagRects.push([fl, fl + fw, top, top + fh]);
      o.flag.style.left = fl + 'px'; o.flag.style.top = top + 'px';
      o.flag.classList.toggle('act', (L.act || 'A') === k || !dualRx());
      o.flag.classList.toggle('out', !vis);
      o.out.textContent = xc < 0 ? '◀' : xc > W ? '▶' : '';
      o.let.textContent = k;
      const a = antOf(x);
      o.ant.textContent = a != null ? 'ANT' + a : '';
      o.ant.classList.toggle('rx888', a != null && a === sdrAnt() && !!sdrInfo());
      o.bw.textContent = /FM/.test(pb.md) ? kTxt(pb.fw) : kTxt(pb.bw);
      o.tx.classList.toggle('on', txSlice);
      o.tx.textContent = s.split && !dualRx() ? 'SPLIT' : 'TX';
      o.tx.classList.toggle('split', !!(s.split && !dualRx()));
      if (s.tx && txSlice) o.tx.classList.add('air'); else o.tx.classList.remove('air');
      if (!o.edit) o.freq.textContent = fmtF(pb.f);
      if (o.mode.dataset.v !== pb.md) { o.mode.dataset.v = pb.md; o.mode.value = pb.md; }
    }
    // Émission en SPLIT sur un TRX à un récepteur (IC-7300) : repère TX à la fréquence du VFO B
    const ftx = !dualRx() && s.split && s.freqB ? s.freqB : null;
    if (!p.txm) { p.txm = el('div', 'txm'); p.txm.appendChild(el('b', null, 'TX')); p.ov.appendChild(p.txm); }
    p.txm.hidden = !ftx || xOf(p, ftx) < 0 || xOf(p, ftx) > W;
    if (ftx) p.txm.style.left = Math.round(xOf(p, ftx)) + 'px';
    // Bandeau : RX888 sur une autre antenne que celle du récepteur
    const w = p.kind === 'sdr' && !p.sim ? (sdrInfo() && !sdrInfo().on ? 'Agent SDR hors ligne : le RX888 ne transmet rien.' : sdrInfo() && sdrInfo().err ? sdrInfo().err : antWarn()) : '';
    p.warn.textContent = w; p.warn.hidden = !w;
    p.el.classList.toggle('dim', p.kind === 'sdr' && !p.sim && !!antWarn());
    drawSpots(p, v);
  }
  function mkSlice(p, k) {
    const x = k === 'B' ? 'B' : '';
    const o = {};
    o.pb = el('div', 'pb'); o.line = el('div', 'sl');
    o.edgeL = el('i', 'pb-e l'); o.edgeR = el('i', 'pb-e r'); o.pb.append(o.edgeL, o.edgeR);
    const f = o.flag = el('div', 'flag');
    const r1 = el('div', 'fl-r1');
    o.let = el('b', 'fl-let', k); o.ant = el('span', 'fl-ant'); o.bw = el('span', 'fl-bw'); o.tx = el('span', 'fl-tx', 'TX'); o.out = el('span', 'fl-out');
    r1.append(o.let, o.ant, o.bw, o.out, o.tx);
    o.freq = el('div', 'fl-freq'); o.freq.title = 'Clic : taper une fréquence (14.074 ou 14074 ou 14074000)';
    const r3 = el('div', 'fl-r3');
    o.mode = el('select', 'fl-mode'); o.mode.title = 'Mode';
    const R = RIG();
    for (const [, name] of (R && R.MODE_KEYS) || []) { const op = el('option', null, name); op.value = name; o.mode.appendChild(op); }
    o.mode.addEventListener('change', () => { setMode(k, o.mode.value); o.mode.dataset.v = ''; });
    r3.append(o.mode);
    f.append(r1, o.freq, r3);
    for (const e of [f, o.line]) e.addEventListener('pointerdown', (ev) => { ev.stopPropagation(); L.act = k; render(); if (e === o.line) sliceDrag(p, k, ev); });
    o.freq.addEventListener('click', () => freqEdit(o, k));
    o.flag.addEventListener('wheel', (ev) => { ev.preventDefault(); ev.stopPropagation(); wheelTune(k, ev); }, { passive: false });
    // Poignées des bords (spectre et cascade) : au-dessus du trait de la slice, qui est tout près du bord en SSB
    o.grips = [['L', 0], ['R', 0], ['L', 1], ['R', 1]].map(([side, wf]) => { const g = el('i', 'pb-g'); g.dataset.e = side; g.dataset.wf = wf; g.title = 'Tirer : élargir / rétrécir le filtre (Maj : les deux bords)'; return g; });
    p.ov.append(o.pb, o.line, ...o.grips, f);
    for (const [e, side] of [[o.edgeL, 'L'], [o.edgeR, 'R'], ...o.grips.map((g) => [g, g.dataset.e])]) e.addEventListener('pointerdown', (ev) => { ev.stopPropagation(); edgeDrag(p, x, side, ev); });
    return o;
  }
  function freqEdit(o, k) {
    if (o.edit) return;
    const s = S(), cur = k === 'B' ? s.freqB : s.freq;
    const inp = el('input', 'fl-in'); inp.value = cur ? (cur / 1e6).toFixed(6).replace(/0+$/, '').replace(/\.$/, '') : '';
    o.edit = true; o.freq.textContent = ''; o.freq.appendChild(inp); inp.focus(); inp.select();
    const done = (ok) => {
      if (!o.edit) return;
      o.edit = false;
      if (ok) {
        const x = parseFloat(inp.value.replace(/,/g, '.').replace(/[^\d.]/g, ''));
        const hz = !Number.isFinite(x) ? null : x < 1000 ? x * 1e6 : x < 1e6 ? x * 1e3 : x;
        if (hz) { tuneTo(k, hz); follow(true, hz, k); }
      }
      render();
    };
    inp.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') done(true); else if (ev.key === 'Escape') done(false); ev.stopPropagation(); });
    inp.addEventListener('blur', () => done(true));
  }
  // Spots du DX cluster dans la vue : étiquettes en rangées (sans se chevaucher), trait jusqu'au bas du spectre
  let spotGen = 0;
  function drawSpots(p, v) {
    const key = [L.spots, Math.round(v.lo), Math.round(v.hi), p.W, p.SH, spotGen, JSON.stringify(p.flagRects || [])].join('|');
    if (key === p.spotKey) return;
    p.spotKey = key;
    for (const e of p.spotEls) e.remove();
    p.spotEls = [];
    if (!L.spots || !p.W) return;
    const list = [];
    for (const s of spots.values()) { const hz = s.f * 1000; if (hz > v.lo && hz < v.hi) list.push([hz, s]); }
    list.sort((a, b) => a[0] - b[0]);
    const rows = Math.max(1, Math.floor((p.SH - 30) * 0.5 / 15)), right = new Array(rows).fill(-1e9);
    let n = 0;
    for (const [hz, s] of list) {
      if (n > 80) break;
      const x = xOf(p, hz), w = s.call.length * 6.6 + 8;
      const hitFlag = (rr) => (p.flagRects || []).some((f) => x < f[1] && x + w > f[0] && 3 + rr * 15 < f[3] && 3 + rr * 15 + 14 > f[2]);
      let r = 0; while (r < rows && (right[r] > x - 2 || hitFlag(r))) r++;
      if (r >= rows) continue;
      right[r] = x + w;
      const lab = el('button', 'spot' + (s.skim ? ' skim' : ''), s.call);
      lab.type = 'button';
      lab.style.left = x + 'px'; lab.style.top = (3 + r * 15) + 'px';
      const age = Math.round((Date.now() - s.at) / 60000);
      lab.title = s.call + ' — ' + (s.f).toFixed(1) + ' kHz' + (s.cmt ? ' — ' + s.cmt : '') + ' (il y a ' + age + ' min) · clic : accorder le TRX';
      lab.addEventListener('pointerdown', (ev) => ev.stopPropagation());
      lab.addEventListener('click', (ev) => { ev.stopPropagation(); const k = L.act === 'B' && dualRx() ? 'B' : 'A'; tuneTo(k, hz); });
      const ln = el('i', 'spot-l'); ln.style.left = Math.round(x) + 'px'; ln.style.top = (3 + r * 15 + 13) + 'px';
      p.ov.append(ln, lab);
      p.spotEls.push(lab, ln);
      n++;
    }
  }

  // ------------------------------------------------------------ souris et toucher
  function pbHit(p, x) {
    for (const k of slicesOf(p)) {
      const pb = pbOf(k === 'B' ? 'B' : '');
      if (!pb || !pb.adj) continue;
      const xa = xOf(p, pb.lo), xb = xOf(p, pb.hi);
      if (Math.abs(x - xa) < 6) return { pb, e: 'L' };
      if (Math.abs(x - xb) < 6) return { pb, e: 'R' };
    }
    return null;
  }
  function panEvents(p) {
    const b = p.body;
    b.addEventListener('pointermove', (ev) => {
      const r = b.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top;
      if (p.drag || p.edging) return;
      const f = fOf(p, x);
      p.hov.textContent = (f / 1e6).toFixed(f > 1e8 ? 3 : 4);
      p.hov.style.left = clamp(x, 30, p.W - 70) + 'px';
      p.hov.hidden = y > p.SH + 6;
      b.style.cursor = pbHit(p, x) ? 'ew-resize' : 'crosshair';
    });
    b.addEventListener('pointerleave', () => { p.hov.hidden = true; });
    b.addEventListener('pointerdown', (ev) => {
      if (ev.button !== 0) return;
      flyClose();
      const r = b.getBoundingClientRect(), x = ev.clientX - r.left;
      const h = pbHit(p, x);
      if (h) return edgeDrag(p, h.pb.x, h.e, ev);
      const k = panSlice(p) || (L.act === 'B' && dualRx() ? 'B' : 'A');
      const s = S(), f0 = k === 'B' ? s.freqB : s.freq, v = viewOf(p);
      p.drag = { x0: ev.clientX, moved: false, k, f0, v0: { lo: v.lo, hi: v.hi }, hzpx: (v.hi - v.lo) / p.W, xr: x };
      b.setPointerCapture(ev.pointerId);
    });
    b.addEventListener('pointermove', (ev) => {
      const d = p.drag;
      if (!d) return;
      const dx = ev.clientX - d.x0;
      if (!d.moved && Math.abs(dx) < 4) return;
      d.moved = true;
      if (p.kind === 'sdr') {
        // RX888 : glisser le fond = déplacer la vue (la slice reste où elle est), comme SmartSDR
        const sh = -dx * d.hzpx;
        setView(d.v0.lo + sh, d.v0.hi + sh, true, slotOf(p));
        return;
      }
      if (!d.ok) { d.ok = needControl(); if (!d.ok) { p.drag = null; return; } }
      const fix = RFS[p.side].at && (RFS[p.side].m & 1) === 1;
      // Scope du TRX : CENTER → on tire la bande (accord à l'opposé) ; FIX → la slice suit la souris
      const nf = d.f0 + (fix ? dx : -dx) * d.hzpx;
      tuneTo(d.k, snap(nf, stepHz(d.k === 'B' ? 'B' : '')));
    });
    const up = (ev) => {
      const d = p.drag;
      if (!d) return;
      p.drag = null;
      if (d.moved) { if (p.kind === 'sdr') { sdrViewSend(true); saveView(slotOf(p)); } return; }
      // Clic : la bande passante se place sous la souris
      const r = b.getBoundingClientRect(), x = ev.clientX - r.left, f = fOf(p, x);
      L.act = d.k;
      const pb = pbOf(d.k === 'B' ? 'B' : '');
      const off = pb ? (pb.lo + pb.hi) / 2 - pb.f : 0;
      tuneTo(d.k, snap(f - off, stepHz(d.k === 'B' ? 'B' : '')));
    };
    b.addEventListener('pointerup', up);
    b.addEventListener('pointercancel', () => { p.drag = null; });
    b.addEventListener('wheel', (ev) => {
      ev.preventDefault();
      // Comme KiwiSDR / OpenWebRX : molette = zoom autour de la souris, Ctrl + molette = pas d'accord (DISP : l'inverse)
      if ((L.wheel !== 'tune') !== ev.ctrlKey) return wheelZoom(p, ev, b);
      const k = panSlice(p) || (L.act === 'B' && dualRx() ? 'B' : 'A');
      wheelTune(k, ev);
    }, { passive: false });
  }
  // Zoom à la molette : progressif (un cran ≈ 30 %, pavé tactile en douceur) ; scope du TRX : un cran de SPAN par geste
  let wzAcc = 0, wzAt = 0;
  function wheelZoom(p, ev, b) {
    const dy = ev.deltaMode === 1 ? ev.deltaY * 33 : ev.deltaMode === 2 ? ev.deltaY * 300 : ev.deltaY;
    if (!dy) return;
    if (p.kind === 'trx') {
      wzAcc += dy;
      if (Math.abs(wzAcc) < 50 || Date.now() - wzAt < 250) return;
      zoom(p, wzAcc < 0 ? 0.5 : 2);
      wzAcc = 0; wzAt = Date.now();
      return;
    }
    const r = b.getBoundingClientRect();
    zoom(p, Math.pow(1.0035, clamp(dy, -400, 400)), ev.clientX - r.left, true);
  }
  function wheelTune(k, ev) {
    const s = S(), f = k === 'B' ? s.freqB : s.freq;
    if (!f) return;
    const stp = stepHz(k === 'B' ? 'B' : '') * (ev.shiftKey ? 10 : 1);
    const nf = snap(f, stp) + (ev.deltaY < 0 || ev.deltaX < 0 ? stp : -stp);
    tuneTo(k, nf);
    follow(false, nf, k);
  }
  function sliceDrag(p, k, ev) {
    if (!needControl()) return;
    const s = S(), f0 = k === 'B' ? s.freqB : s.freq, v = viewOf(p), hzpx = (v.hi - v.lo) / p.W, x0 = ev.clientX;
    const fix = p.kind === 'sdr' || (RFS[p.side].at && (RFS[p.side].m & 1) === 1);
    const mv = (e) => { const dx = e.clientX - x0; tuneTo(k, snap(f0 + (fix ? dx : -dx) * hzpx, stepHz(k === 'B' ? 'B' : ''))); };
    const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
  }
  // Bord de la bande passante tiré (sur le spectre ou la cascade) : la largeur s'affiche sous la souris
  function edgeDrag(p, x, edge, ev) {
    if (!needControl()) return;
    const b = p.body, st0 = pbOf(x), x0 = ev.clientX;
    if (!st0 || !st0.adj) return;
    // Bande passante plus étroite que les poignées : le sens du geste choisit le bord (gauche / droite)
    if (xOf(p, st0.hi) - xOf(p, st0.lo) < 16) edge = null;
    p.edging = true;
    b.style.cursor = 'ew-resize';
    const mv = (e) => {
      const pb = pbOf(x);
      if (!pb || !pb.adj) return;
      if (!edge) { if (Math.abs(e.clientX - x0) < 2) return; edge = e.clientX < x0 ? 'L' : 'R'; }
      const r = b.getBoundingClientRect(), mx = e.clientX - r.left;
      const fe = fOf(p, mx);
      dragEdge(pb, st0, edge, fe, e.shiftKey);
      const nb = pbOf(x);
      if (nb) {
        // Plus large que le TRX ne le permet (SSB 4.0K sur les Yaesu, largeur du FIL sur l'IC-7300…) : « max »
        const v = viewOf(p), px = (v.hi - v.lo) / p.W, out = edge === 'L' ? nb.lo - fe : fe - nb.hi;
        p.hov.textContent = 'BW ' + kTxt(nb.bw) + (out > Math.max(350, 8 * px) ? ' · max' : '');
        p.hov.style.left = clamp(mx, 30, p.W - 70) + 'px'; p.hov.hidden = false;
      }
    };
    const up = () => { p.edging = false; p.hov.hidden = true; window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    ev.preventDefault();
  }
  function gripDrag(p, ev) {
    ev.stopPropagation(); ev.preventDefault();
    const r = p.body.getBoundingClientRect();
    const mv = (e) => { L.split = clamp(Math.round((e.clientY - r.top) / r.height * 100), 20, 85); for (const q of pans) sizePan(q); render(); };
    const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); store.set('rs.sdr.split', String(L.split)); };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
  }
  function scaleEvents(p) {
    const sc = p.scale;
    sc.addEventListener('pointerdown', (ev) => {
      ev.stopPropagation();
      if (p.kind !== 'sdr') return;
      const y0 = ev.clientY, s0 = dbScale(p);
      L.dbAuto = false; L.dbTop = s0.top;
      const mv = (e) => { L.dbTop = Math.round(s0.top + (e.clientY - y0) * (L.dbRange / Math.max(50, p.SH))); render(); };
      const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); store.set('rs.sdr.dba', '0'); store.set('rs.sdr.dbt', String(L.dbTop)); };
      window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
    });
    sc.addEventListener('wheel', (ev) => { ev.preventDefault(); ev.stopPropagation(); L.dbRange = clamp(L.dbRange + (ev.deltaY > 0 ? 10 : -10), 30, 160); store.set('rs.sdr.dbr', String(L.dbRange)); render(); }, { passive: false });
    sc.addEventListener('dblclick', () => { L.dbAuto = true; store.set('rs.sdr.dba', '1'); render(); });
  }

  // ------------------------------------------------------------ vue du RX888, zoom
  function coverage() { if (source() === 'sim') return { lo: 0, hi: 60e6 }; const i = sdrInfo(); return i && i.f1 > i.f0 ? { lo: i.f0, hi: i.f1 } : { lo: 0, hi: 60e6 }; }
  // w : 0 = panorama du haut (VFO A ou le seul), 1 = panorama du VFO B
  function setView(lo, hi, live, w) {
    w = w ? 1 : 0;
    const cv = coverage(), maxS = cv.hi - cv.lo, minS = 1000; // 1 kHz de large au plus près (comme KiwiSDR)
    let span = clamp(hi - lo, minS, maxS), c = (lo + hi) / 2;
    c = clamp(c, cv.lo + span / 2, cv.hi - span / 2);
    const nv = L.vw[w] = { lo: Math.round(c - span / 2), hi: Math.round(c + span / 2) };
    for (const p of pans) if (p.kind === 'sdr' && slotOf(p) === w && p.frame) { const fr = p.frame; p.frame = null; p.show = resample(fr, nv, p.W, p); p.frame = fr; drawSpec(p); }
    sdrViewSend(!live);
  }
  function zoom(p, k, xAt, live) {
    if (p.kind === 'trx') {
      // Scope du TRX : SPAN suivant / précédent (CENTER) ; en FIX, l'EDGE se règle dans DISP
      const x = p.side ? 'B' : '', s = S(), id = RIG() && RIG().CONTROL['scSpan' + x] ? 'scSpan' + x : 'scSpan';
      if (!RIG() || !RIG().CONTROL[id]) return;
      const i = s[id] != null ? s[id] : 3;
      const ni = clamp(i + (k < 1 ? -1 : 1), 0, SPANS.length - 1);
      if (ni !== i) setCtl(id, ni);
      return;
    }
    const v = viewOf(p), span = v.hi - v.lo, w = slotOf(p);
    const fAt = xAt != null ? fOf(p, xAt) : (() => { const ps = panSlice(p), pb = pbOf(ps ? (ps === 'B' ? 'B' : '') : actX()); return pb && pb.f > v.lo && pb.f < v.hi ? pb.f : (v.lo + v.hi) / 2; })();
    const t = (fAt - v.lo) / span, ns = span * k;
    setView(fAt - t * ns, fAt + (1 - t) * ns, !!live, w); // live (molette) : vue envoyée à l'agent quand la molette s'arrête
    saveView(w);
  }
  // La slice sort de la vue (accord, bande) : la vue la suit (RX888), comme SmartSDR
  // Vue de départ : toute la bande de la fréquence (sinon ± 100 kHz)
  const bandView = (f) => { const b = f && bandOf(f); return b ? { lo: b[1] - (b[2] - b[1]) * 0.05, hi: b[2] + (b[2] - b[1]) * 0.05 } : f ? { lo: f - 100e3, hi: f + 100e3 } : null; };
  // Deux panoramas : celui du haut suit le VFO A, celui du bas le VFO B ; un seul : il suit le récepteur actif.
  // hk : slice accordée (hz) — les autres panoramas ne bougent pas
  function follow(force, hz, hk) {
    const sc = source();
    if (sc !== 'sdr' && sc !== 'sim') return;
    const s = S();
    for (const p of pans) {
      if (p.kind !== 'sdr' || p.drag) continue;
      const w = slotOf(p), k = panSlice(p) || (actX() ? 'B' : 'A');
      if (hk && hk !== k) continue;
      const f = hz || (k === 'B' ? s.freqB : s.freq), v = L.vw[w];
      if (!f) continue;
      // Seulement quand la fréquence change (accord) : une vue déplacée à la main garde la slice hors de l'écran
      if (!force && f === L.lastFw[w] && v) continue;
      L.lastFw[w] = f;
      if (!v) { const bv = bandView(f); setView(bv.lo, bv.hi, false, w); continue; }
      const span = v.hi - v.lo;
      if (force || f < v.lo + span * 0.02 || f > v.hi - span * 0.02) { setView(f - span / 2, f + span / 2, false, w); saveView(w); }
    }
  }
  // Vues demandées à l'agent SDR : une par panorama du RX888 (w : 0 haut, 1 VFO B)
  const viewSent = ['', ''], viewAt = [0, 0];
  let viewT = 0;
  function viewsOff() { for (const w of [0, 1]) if (viewSent[w]) { send({ t: 'sdr_view', on: false, w }); viewSent[w] = ''; } }
  function sdrViewSend(now) {
    clearTimeout(viewT);
    const go = () => {
      for (const w of [0, 1]) {
        const p = pans.find((q) => q.kind === 'sdr' && !q.sim && q.W && slotOf(q) === w);
        if (!p || !me) { if (viewSent[w] && me) { send({ t: 'sdr_view', on: false, w }); viewSent[w] = ''; } continue; }
        // Vue pas encore choisie : la bande de la slice du panorama (sans passer par follow, qui renverrait les vues)
        if (!L.vw[w]) { const k = panSlice(p) || (actX() ? 'B' : 'A'), s = S(), bv = bandView(k === 'B' ? s.freqB : s.freq); if (bv) L.vw[w] = { lo: Math.round(bv.lo), hi: Math.round(bv.hi) }; }
        const v = L.vw[w] || coverage(), n = clamp(Math.round(p.W), 64, 4096);
        const key = Math.round(v.lo) + ':' + Math.round(v.hi) + ':' + n;
        if (key !== viewSent[w] || Date.now() - viewAt[w] > 20000) { send({ t: 'sdr_view', on: true, lo: Math.round(v.lo), hi: Math.round(v.hi), n, w }); viewSent[w] = key; viewAt[w] = Date.now(); }
      }
    };
    if (now) go(); else viewT = setTimeout(go, 60);
  }
  // Scope du TRX : abonnement seulement quand il est montré
  let scopeOn = false;
  function scopeSubscribe() {
    const want = !!me && source() === 'trx' && document.visibilityState === 'visible';
    if (want !== scopeOn || want) send({ t: 'scope_sub', on: want });
    scopeOn = want;
  }
  setInterval(() => { scopeSubscribe(); if (source() === 'sdr') sdrViewSend(true); else viewsOff(); }, 20000);
  document.addEventListener('visibilitychange', () => {
    scopeSubscribe();
    if (document.visibilityState === 'visible') sdrViewSend(true); else viewsOff();
  });

  // ------------------------------------------------------------ RX888 simulé (démo), comme « Tester sans radio » de la page Station
  // Spectre 0–60 MHz calculé dans ce navigateur, en dBFS comme l'agent SDR : bruit de fond (plus fort en bas du spectre),
  // CW manipulée, FT8 par périodes de 15 s, SSB, radiodiffusion AM, porteuses fixes, et un signal à la fréquence de chaque
  // spot du DX cluster. Signaux fixes d'un affichage à l'autre (tirage pseudo-aléatoire par case de fréquence).
  const hsh = (a, b) => { let h = Math.imul(a | 0, 0x9E3779B1) ^ Math.imul((b | 0) + 0x7F4A7C15, 0x85EBCA77); h ^= h >>> 15; h = Math.imul(h, 0x2C1B3C6D); h ^= h >>> 12; h = Math.imul(h, 0x297A2D39); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
  const SIMP = {
    cw: [[1810e3, 1838e3], [3500e3, 3570e3], [7000e3, 7040e3], [10100e3, 10130e3], [14000e3, 14070e3], [18068e3, 18095e3], [21000e3, 21070e3], [24890e3, 24915e3], [28000e3, 28070e3], [50000e3, 50100e3]],
    ft8: [1840e3, 3573e3, 5357e3, 7074e3, 10136e3, 14074e3, 18100e3, 21074e3, 24915e3, 28074e3, 50313e3],
    ssb: [[1843e3, 2000e3], [3600e3, 3800e3], [7060e3, 7200e3], [14100e3, 14350e3], [18110e3, 18168e3], [21151e3, 21450e3], [24931e3, 24990e3], [28300e3, 29000e3], [50150e3, 50300e3]],
    bc: [[153e3, 279e3, 9e3], [531e3, 1602e3, 9e3], [3900e3, 4000e3, 5e3], [4750e3, 5060e3, 5e3], [5900e3, 6200e3, 5e3], [7200e3, 7450e3, 5e3], [9400e3, 9900e3, 5e3], [11600e3, 12100e3, 5e3],
      [13570e3, 13870e3, 5e3], [15100e3, 15800e3, 5e3], [17480e3, 17900e3, 5e3], [21450e3, 21850e3, 5e3], [25670e3, 26100e3, 5e3]],
    car: [[77.5e3, -45], [4996e3, -78], [5000e3, -75], [9996e3, -80], [10000e3, -70], [14996e3, -85], [15000e3, -80], [14100e3, -92], [18110e3, -95], [21150e3, -96], [24930e3, -98], [28200e3, -95]]
  };
  function simFrame() {
    if (source() !== 'sim') return;
    for (const p of pans) if (p.kind === 'sdr' && p.W) simPan(p);
  }
  function simPan(p) {
    const v = viewOf(p), n = clamp(Math.round(p.W), 64, 4096), span = v.hi - v.lo, hzpx = span / n, t = Date.now() / 1000;
    const db = new Float32Array(n), ix = (f) => (f - v.lo) / hzpx;
    // Bruit de fond : plus fort en ondes moyennes / courtes basses (bruit atmosphérique), et un peu plus haut quand un point couvre beaucoup de fréquences
    const wide = 3 * Math.log10(Math.max(1, hzpx / 61));
    for (let i = 0; i < n; i++) {
      const f = v.lo + (i + 0.5) * hzpx, low = Math.max(0, (10e6 - f) / 10e6);
      db[i] = -127 + 22 * low * low + wide + (Math.random() + Math.random() + Math.random() - 1.5) * 3.2;
    }
    // Un signal : niveau (dBFS), centre, largeur (Hz), forme 'cw' (gaussienne étroite), 'ssb' (bloc irrégulier) ou 'am' (porteuse + bandes latérales)
    const sig = (f, w, lvl, shape, seed) => {
      if (f + w < v.lo || f - w > v.hi) return;
      const a = Math.floor(ix(f - w / 2)), b = Math.ceil(ix(f + w / 2));
      for (let i = Math.max(0, a); i <= Math.min(n - 1, b); i++) {
        const fc = v.lo + (i + 0.5) * hzpx, d = (fc - f) / (w / 2);
        let l;
        if (shape === 'ssb') l = lvl - 8 * hsh(seed, Math.floor(fc / 50)) - (Math.abs(d) > 0.85 ? 10 : 0);
        else if (shape === 'am') l = Math.abs(fc - f) < Math.max(hzpx, 60) ? lvl : lvl - 18 - 10 * Math.abs(d) - 6 * hsh(seed, Math.floor(fc / 100) + Math.floor(t * 4));
        else l = lvl - 12 * d * d;
        if (b - a <= 1) l = lvl; // plus étroit qu'un point : le point prend le niveau du signal
        if (l > db[i]) db[i] = l + (Math.random() - 0.5) * 1.5;
      }
    };
    const qsb = (seed) => 5 * Math.sin(t * (0.15 + 0.3 * hsh(seed, 7)) + 6.28 * hsh(seed, 8));
    // CW : une case tous les 400 Hz, manipulation aléatoire (~8 éléments/s), QSO de 20 s
    for (const [lo, hi] of SIMP.cw) {
      if (hi < v.lo || lo > v.hi) continue;
      for (let c = Math.floor(Math.max(lo, v.lo) / 400); c * 400 <= Math.min(hi, v.hi); c++) {
        if (hsh(c, 1) > 0.22) continue;
        const on = hsh(c, Math.floor(t / 20)) < 0.8 && hsh(c, Math.floor(t * 8 + 100 * hsh(c, 2))) < 0.62;
        if (on) sig(c * 400 + 400 * hsh(c, 3), 40, -102 + 45 * hsh(c, 4) + qsb(c), 'cw', c);
      }
    }
    // FT8 : signaux de 50 Hz de 200 à 3000 Hz au-dessus de la fréquence d'appel, émis 0,5 à 13,1 s dans leur période de 15 s
    const per = Math.floor(t / 15), inP = t % 15;
    for (const d0 of SIMP.ft8) {
      if (d0 + 3000 < v.lo || d0 > v.hi) continue;
      for (let k = 0; k < 56; k++) {
        const id = Math.round(d0 / 1000) * 100 + k;
        if (hsh(id, 11) > 0.4 || inP < 0.5 || inP > 13.1 || hsh(id, per) > 0.55) continue;
        sig(d0 + 200 + k * 50 + 25, 50, -112 + 30 * hsh(id, per + 5) + qsb(id), 'cw', id);
      }
    }
    // SSB : une case tous les 3 kHz, voix (variations rapides) et pauses
    for (const [lo, hi] of SIMP.ssb) {
      if (hi < v.lo || lo > v.hi) continue;
      for (let c = Math.floor(Math.max(lo, v.lo) / 3000); c * 3000 <= Math.min(hi, v.hi); c++) {
        if (hsh(c, 21) > 0.33 || hsh(c, Math.floor(t / 8) + 900) > 0.85) continue;
        sig(c * 3000 + 1500, 2500, -100 + 38 * hsh(c, 22) + qsb(c) - 12 * hsh(c, Math.floor(t * 6)), 'ssb', c);
      }
    }
    // Radiodiffusion AM : une station par canal (9 ou 5 kHz), forte, avec un QSB lent
    for (const [lo, hi, ch] of SIMP.bc) {
      if (hi < v.lo || lo > v.hi) continue;
      for (let c = Math.ceil(Math.max(lo, v.lo) / ch); c * ch <= Math.min(hi, v.hi); c++) {
        if (hsh(c, ch) > 0.5) continue;
        sig(c * ch, 9000, -78 + 45 * hsh(c, ch + 1) + qsb(c + ch), 'am', c);
      }
    }
    for (const [f, l] of SIMP.car) sig(f, 30, l + qsb(f), 'cw', f);
    // Spots du DX cluster : un signal à chaque fréquence spottée (FT8 étroit, CW manipulée, SSB en phonie)
    for (const sp of spots.values()) {
      const f = sp.f * 1000;
      if (f < v.lo - 3000 || f > v.hi + 3000) continue;
      const id = Math.round(sp.f * 10), c = (sp.cmt || '').toUpperCase();
      const ssb = !/FT8|FT4|CW|WPM|RTTY|PSK|JT/.test(c) && SIMP.ssb.some(([lo, hi]) => f >= lo && f <= hi);
      if (ssb) sig(f + (f < 10e6 ? -1500 : 1500), 2500, -82 + 15 * hsh(id, 31) + qsb(id), 'ssb', id);
      else if (/CW|WPM/.test(c) || sp.skim) { if (hsh(id, Math.floor(t * 8)) < 0.65) sig(f, 40, -80 + 15 * hsh(id, 32) + qsb(id), 'cw', id); }
      else sig(f, 50, -90 + 15 * hsh(id, 33) + qsb(id), 'cw', id);
    }
    frameIn(p, { lo: v.lo, hi: v.hi, lv: null, db });
  }
  setInterval(() => { if (source() === 'sim' && document.visibilityState === 'visible') simFrame(); }, 100);

  // ------------------------------------------------------------ volets des boutons de gauche (BAND, ANT, DISP, SRC)
  function flyClose() { for (const p of pans) { p.flyEl.hidden = true; p.flyEl.textContent = ''; } L.fly = null; for (const b of document.querySelectorAll('.ps.on')) b.classList.remove('on'); }
  function flyToggle(p, kind, btn) {
    const same = L.fly && L.fly.p === p && L.fly.kind === kind;
    flyClose();
    if (same) return;
    L.fly = { p, kind };
    btn.classList.add('on');
    const f = p.flyEl;
    f.hidden = false;
    f.style.top = Math.max(0, btn.offsetTop - 4) + 'px';
    flyFill(p, kind);
  }
  function flyFill(p, kind) {
    const f = p.flyEl;
    f.textContent = '';
    const head = (t) => f.appendChild(el('h4', null, t));
    const row = (lab, ctl) => { const r = el('label', 'fr'); r.append(el('span', null, lab), ctl); f.appendChild(r); return r; };
    const chk = (v, fn) => { const c = el('input'); c.type = 'checkbox'; c.checked = v; c.addEventListener('change', () => fn(c.checked)); return c; };
    const rng = (v, a, b, stp, fn) => { const c = el('input'); c.type = 'range'; c.min = a; c.max = b; c.step = stp; c.value = v; c.addEventListener('input', () => fn(Number(c.value))); return c; };
    const sel = (opts, v, fn) => { const c = el('select'); for (const [k, t] of opts) { const o = el('option', null, t); o.value = k; c.appendChild(o); } c.value = String(v); c.addEventListener('change', () => fn(c.value)); return c; };
    const s = S(), R = RIG();
    if (kind === 'band') {
      head('Bandes');
      const g = el('div', 'fly-grid');
      const k = panSlice(p) || (L.act === 'B' && dualRx() ? 'B' : 'A'), cur = bandOf(k === 'B' ? s.freqB : s.freq);
      for (const b of BANDS) {
        if (R && b[3] > R.FREQ_MAX) continue;
        if (b[0] === '4' && R && R.BAND_CODES && !R.BAND_CODES['4M']) continue;
        const bt = el('button', 'fb' + (cur === b ? ' on' : ''));
        bt.type = 'button';
        bt.append(el('b', null, b[0]), el('small', null, 'm'));
        bt.addEventListener('click', () => bandGo(k, b));
        g.appendChild(bt);
      }
      f.appendChild(g);
      if (p.kind === 'sdr') {
        const all = el('button', 'sb wide', 'Toute la plage du RX888'); all.type = 'button';
        const cv = coverage(); all.textContent = 'Tout : ' + (cv.lo / 1e6) + ' – ' + (cv.hi / 1e6) + ' MHz';
        all.addEventListener('click', () => { setView(cv.lo, cv.hi, false, slotOf(p)); saveView(slotOf(p)); flyClose(); });
        f.appendChild(all);
      }
    } else if (kind === 'ant') {
      head('Antenne');
      const ps = panSlice(p), x = ps ? (ps === 'B' ? 'B' : '') : actX(), id = antCtl(x);
      if (!id) { f.appendChild(el('p', 'fp', 'Le ' + ((R && R.NAME) || 'TRX') + ' n’a pas de choix d’antenne par CAT.')); }
      else {
        const g = el('div', 'fly-grid ant');
        for (const [v, t] of R.CONTROL[id].options) {
          const bt = el('button', 'fb' + (s[id] === v ? ' on' : ''));
          bt.type = 'button';
          bt.append(el('b', null, t));
          if (v === sdrAnt() && sdrInfo()) bt.appendChild(el('small', null, 'RX888'));
          bt.addEventListener('click', () => { setCtl(id, v); setTimeout(() => flyFill(p, 'ant'), 400); });
          g.appendChild(bt);
        }
        f.appendChild(g);
      }
      if (sdrInfo()) f.appendChild(el('p', 'fp', 'AUTO : la page passe sur le RX888 quand le récepteur est sur ANT ' + sdrAnt() + '.'));
    } else if (kind === 'disp') {
      head('Cascade');
      row('Couleurs', sel([['flex', 'SmartSDR'], ['icom', 'Icom'], ['fire', 'Feu'], ['green', 'Vert'], ['gray', 'Gris']], L.pal, (v) => { L.pal = v; store.set('rs.sdr.pal', v); }));
      row('Noir automatique', chk(L.autoBlack, (v) => { L.autoBlack = v; store.set('rs.sdr.ab', v ? '1' : '0'); }));
      row('Niveau du noir', rng(L.black, 0, 60, 1, (v) => { L.black = v; L.autoBlack = false; store.set('rs.sdr.black', String(v)); store.set('rs.sdr.ab', '0'); }));
      row('Contraste', rng(L.gain, 40, 300, 5, (v) => { L.gain = v; store.set('rs.sdr.gain', String(v)); }));
      row('Durée', sel([['20', '20 s'], ['60', '1 min'], ['120', '2 min'], ['300', '5 min'], ['600', '10 min']], String(L.wfSec), (v) => { L.wfSec = Number(v); store.set('rs.sdr.wfsec', v); }));
      head('Spectre');
      row('Moyenne', chk(L.avg, (v) => { L.avg = v; store.set('rs.sdr.avg', v ? '1' : '0'); for (const q of pans) q.avg = null; }));
      row('Pic (peak hold)', chk(L.peak, (v) => { L.peak = v; store.set('rs.sdr.peak', v ? '1' : '0'); for (const q of pans) q.peak = null; }));
      row('Spots du DX cluster', chk(L.spots, (v) => { L.spots = v; store.set('rs.sdr.spots', v ? '1' : '0'); render(); }));
      row('Bords des bandes', chk(L.edges, (v) => { L.edges = v; store.set('rs.sdr.edges', v ? '1' : '0'); render(); }));
      row('Molette sur le spectre', sel([['zoom', 'Zoom (Ctrl : accord)'], ['tune', 'Accord (Ctrl : zoom)']], L.wheel, (v) => { L.wheel = v; store.set('rs.sdr.wheel', v); }));
      row('Pas d’accord', sel([['auto', 'AUTO'], ['1', '1 Hz'], ['10', '10 Hz'], ['50', '50 Hz'], ['100', '100 Hz'], ['500', '500 Hz'], ['1000', '1 kHz'], ['5000', '5 kHz']], L.step, (v) => { L.step = v; store.set('rs.sdr.step', v); }));
      if (p.kind === 'sdr') {
        if (dualRx()) row('Un panorama par VFO (A en haut, B en bas)', chk(L.two, (v) => { L.two = v; store.set('rs.sdr.two', v ? '1' : '0'); flyClose(); render(); }));
        row('Échelle automatique', chk(L.dbAuto, (v) => { L.dbAuto = v; store.set('rs.sdr.dba', v ? '1' : '0'); render(); }));
        row('Plage (dB)', rng(L.dbRange, 30, 160, 5, (v) => { L.dbRange = v; store.set('rs.sdr.dbr', String(v)); render(); }));
      } else if (R && R.CONTROL) {
        // Scope du TRX : commandes de l'écran SCOPE (CI-V 27 xx)
        const x = p.side ? 'B' : '', c = (id) => (R.CONTROL[id + x] ? id + x : R.CONTROL[id] ? id : null);
        head('Scope du TRX' + (p.side ? ' (SUB)' : dualScope() ? ' (MAIN)' : ''));
        const opt = (id) => R.CONTROL[id].options.map((o) => [String(o[0]), o[1]]);
        for (const id of ['scMode', 'scSpan', 'scEdge', 'scSpeed']) { const k = c(id); if (k) row(R.CONTROL[k].label.replace(/ du scope.*$/, '').replace(/ \(FIX\)$/, ''), sel(opt(k), s[k] != null ? s[k] : '', (v) => setCtl(k, Number(v)))); }
        const kh = c('scHold'); if (kh) row('HOLD', chk(!!s[kh], (v) => setCtl(kh, v ? 1 : 0)));
        const kr = c('scRef');
        if (kr) { const cc = R.CONTROL[kr], t10 = cc.max > 50, out = el('b', 'fv'); const sh = (v) => { out.textContent = (t10 ? v / 10 : v).toFixed(1) + ' dB'; }; sh(s[kr] || 0); const rg = rng(s[kr] || 0, cc.min, cc.max, cc.step, (v) => { sh(v); setCtl(kr, v); }); const r = row('REF', rg); r.appendChild(out); }
        if (R.CONTROL.scDual) row('DUAL (MAIN et SUB)', chk(s.scDual !== 0, (v) => setCtl('scDual', v ? 1 : 0)));
      }
    } else if (kind === 'src') {
      head('Source du spectre');
      const sd = sdrInfo();
      const opts = [['auto', 'AUTO (selon l’antenne)'], ['trx', 'Scope du TRX'], ['sdr', 'RX888 (agent SDR)'], ['sim', 'RX888 simulé (démo)']];
      for (const [k, t] of opts) {
        const r = el('label', 'fr rad'), i = el('input'); i.type = 'radio'; i.name = 'src'; i.checked = L.src === k;
        i.disabled = (k === 'trx' && !hasScope()) || (k === 'sdr' && !sd);
        i.addEventListener('change', () => { L.src = k; store.set('rs.sdr.src', k); flyClose(); layout(); render(); });
        r.append(i, el('span', null, t)); f.appendChild(r);
      }
      const inf = el('p', 'fp');
      inf.textContent = !sd ? 'Aucun agent SDR appairé.' : !sd.on ? 'Agent SDR hors ligne.' : 'Agent SDR « ' + sd.name + ' » : ' + (sd.iq ? ((sd.rate || 0) / 1e6) + ' MS/s, ' + ((sd.f0 || 0) / 1e6) + ' – ' + ((sd.f1 || 0) / 1e6) + ' MHz' + (sd.binHz ? ', ' + Math.round(sd.binHz) + ' Hz par point' : '') : (sd.err || 'en attente de SDR++'));
      f.appendChild(inf);
      if (sd && sd.old) f.appendChild(el('p', 'fp warn', 'Agent SDR ancien : il se met à jour tout seul au prochain démarrage.'));
      if (me && me.admin) { const b = el('button', 'sb wide', '⚙ Agent SDR (appairage)'); b.type = 'button'; b.addEventListener('click', () => { flyClose(); agentDlg(); }); f.appendChild(b); }
    }
  }
  // Bande : dernière fréquence et dernier mode de cette bande (gardés dans ce navigateur), sinon ceux du dashboard
  function bandGo(k, b) {
    if (!needControl()) return;
    const s = S(), cur = k === 'B' ? s.freqB : s.freq, cb = cur && bandOf(cur);
    let mem = {};
    try { mem = JSON.parse(store.get('rs.sdr.bands', '{}')) || {}; } catch (e) { mem = {}; }
    if (cb) mem[cb[0]] = { f: cur, m: (k === 'B' ? s.modeB : s.mode) || null };
    store.set('rs.sdr.bands', JSON.stringify(mem));
    const m = mem[b[0]], f = m && m.f >= b[1] && m.f <= b[2] ? m.f : b[3], md = m && m.m ? m.m : b[4];
    tuneTo(k, f);
    if (md) setTimeout(() => setMode(k, md), 200);
    if (source() === 'sdr' || source() === 'sim') { const bw = b[2] - b[1], w = twoSdr() && k === 'B' ? 1 : 0; setView(b[1] - bw * 0.05, b[2] + bw * 0.05, false, w); saveView(w); L.lastFw[w] = f; }
    flyClose();
  }

  // ------------------------------------------------------------ panneau de droite (S-mètre, mode, filtre, audio)
  let sideKey = '';
  const SIDE = {};
  function buildSide() {
    const R = RIG(), key = (R ? R.ID : '-') + '|' + (L.act || 'A') + '|' + (me && me.admin ? 1 : 0);
    if (key === sideKey) return;
    sideKey = key;
    const a = $('side');
    a.textContent = '';
    const sec = (t) => { const s = el('section', 'sd-sec'); s.appendChild(el('h3', null, t)); a.appendChild(s); return s; };
    const x = actX();
    const sideK = () => (L.act === 'B' && dualRx() ? 'B' : 'A');
    // Récepteur, comme OpenWebRX / KiwiSDR : grande fréquence (clic : la taper), bande, S-mètre
    const sm = sec('Récepteur');
    SIDE.fo = { freq: el('div', 'sd-freq'), edit: false };
    SIDE.fo.freq.title = 'Clic : taper une fréquence (14.074 ou 14074 ou 14074000), Entrée pour y aller';
    SIDE.fo.freq.addEventListener('click', () => freqEdit(SIDE.fo, sideK()));
    SIDE.band = el('select', 'sd-sel'); SIDE.band.setAttribute('aria-label', 'Bande');
    SIDE.band.appendChild(new Option('Bande…', ''));
    for (const b of BANDS) { if (R && b[3] > R.FREQ_MAX) continue; if (b[0] === '4' && R && R.BAND_CODES && !R.BAND_CODES['4M']) continue; SIDE.band.appendChild(new Option(b[0] + ' m', b[0])); }
    SIDE.band.addEventListener('change', () => { const b = BANDS.find((q) => q[0] === SIDE.band.value); if (b) bandGo(sideK(), b); });
    const fr = el('div', 'sd-frow'); fr.append(SIDE.fo.freq, SIDE.band);
    sm.appendChild(fr);
    SIDE.smBar = el('div', 'sm-bar'); SIDE.smFill = el('i'); SIDE.smBar.appendChild(SIDE.smFill);
    SIDE.smTxt = el('b', 'sm-txt', '—');
    const sc = el('div', 'sm-scale'); for (const t of ['1', '3', '5', '7', '9', '+20', '+40', '+60']) sc.appendChild(el('span', null, t));
    sm.append(SIDE.smBar, sc, SIDE.smTxt);
    if (dualRx()) {
      const sw = el('div', 'sd-grid two');
      for (const k of ['A', 'B']) { const b = el('button', 'sb' + ((L.act || 'A') === k ? ' on' : ''), k === 'A' ? 'A · MAIN' : 'B · SUB'); b.type = 'button'; b.addEventListener('click', () => { L.act = k; render(); }); sw.appendChild(b); }
      sm.appendChild(sw);
    }
    // Modes : les six habituels en boutons (comme OpenWebRX), les autres du TRX dans la liste « Autres »
    const ms = sec('Modes');
    const names = ((R && R.MODE_KEYS) || []).map((q) => q[1]);
    const pick = (...c) => c.find((n) => names.indexOf(n) >= 0);
    const main = [['LSB', pick('LSB')], ['USB', pick('USB')], ['CW', pick('CW-U', 'CW')], ['AM', pick('AM')], ['FM', pick('FM')], ['DATA', pick('DATA-U', 'USB-D', 'DATA')]].filter((q) => q[1]);
    const mg = el('div', 'sd-grid'); SIDE.modes = [];
    for (const [lab, name] of main) { const b = el('button', 'sb', lab); b.type = 'button'; b.dataset.m = name; b.title = name; b.addEventListener('click', () => setMode(sideK(), name)); mg.appendChild(b); SIDE.modes.push(b); }
    ms.appendChild(mg);
    const rest = names.filter((n) => !main.some((q) => q[1] === n));
    SIDE.modeMore = null;
    if (rest.length) {
      SIDE.modeMore = el('select', 'sd-sel wide'); SIDE.modeMore.setAttribute('aria-label', 'Autres modes du TRX');
      SIDE.modeMore.appendChild(new Option('Autres modes…', ''));
      for (const n of rest) SIDE.modeMore.appendChild(new Option(n, n));
      SIDE.modeMore.addEventListener('change', () => { const v = SIDE.modeMore.value; if (v) setMode(sideK(), v); });
      ms.appendChild(SIDE.modeMore);
    }
    // Modes numériques (comme la liste DIG d'OpenWebRX) : décodeurs du dashboard ; avec la main, mode et fréquence d'appel
    const dg = sec('Modes numériques');
    const dgg = el('div', 'sd-grid dig');
    for (const [lab, t, m] of DIGI) {
      const b = el('button', 'sb', lab); b.type = 'button'; b.dataset.t = t; if (m) b.dataset.dm = m;
      b.title = lab + ' : ouvre le décodeur (fenêtre des modes numériques du dashboard)' + (t === 'ftx' || t === 'msk' || t === 'rtty' ? ' ; avec la main, le TRX va sur la fréquence ' + lab + ' de la bande' : '');
      b.addEventListener('click', () => openDigi(t, m, lab));
      dgg.appendChild(b);
    }
    dg.appendChild(dgg);
    // Zoom, comme KiwiSDR : − + bande, tout, recentrer sur le récepteur
    const zs = sec('Zoom');
    const zg = el('div', 'sd-grid five'); SIDE.zb = {};
    for (const [k, lab, tip] of [['out', '−', 'Zoom arrière (largeur × 2)'], ['in', '+', 'Zoom avant (largeur ÷ 2) ; la molette sur le spectre zoome aussi'], ['band', 'Bande', 'Toute la bande du récepteur'], ['all', 'Tout', 'Toute la plage du RX888'], ['vfo', '◎', 'Recentrer sur le récepteur']]) {
      const b = el('button', 'sb', lab); b.type = 'button'; b.title = tip; SIDE.zb[k] = b;
      b.addEventListener('click', () => sideZoom(k));
      zg.appendChild(b);
    }
    zs.appendChild(zg);
    // Filtre : Icom FIL1 / FIL2 / FIL3, largeur (IC-7760) et PBT CLR ; Yaesu : largeurs toutes prêtes (comme SmartSDR)
    const fs = sec('Filtre');
    SIDE.fil = el('div', 'sd-grid'); SIDE.filInfo = el('p', 'sd-info');
    fs.append(SIDE.fil, SIDE.filInfo);
    SIDE.filKey = '';
    // Cascade, comme OpenWebRX : noir (min) et contraste (max), automatique, couleurs (les mêmes réglages que DISP)
    const cs = sec('Cascade');
    const rngS = (lab, v, a, b2, stp, fn) => { const r = el('input'); r.type = 'range'; r.min = a; r.max = b2; r.step = stp; r.value = v; r.addEventListener('input', () => fn(Number(r.value))); const l = el('label', 'sd-vol'); l.append(el('span', null, lab), r); cs.appendChild(l); return r; };
    const abl = el('label', 'sd-ck'); SIDE.wfAuto = el('input'); SIDE.wfAuto.type = 'checkbox'; SIDE.wfAuto.checked = L.autoBlack;
    SIDE.wfAuto.addEventListener('change', () => { L.autoBlack = SIDE.wfAuto.checked; store.set('rs.sdr.ab', L.autoBlack ? '1' : '0'); });
    abl.append(SIDE.wfAuto, el('span', null, 'Noir automatique'));
    cs.appendChild(abl);
    SIDE.wfBlack = rngS('Noir', L.black, 0, 60, 1, (v) => { L.black = v; L.autoBlack = false; SIDE.wfAuto.checked = false; store.set('rs.sdr.black', String(v)); store.set('rs.sdr.ab', '0'); });
    SIDE.wfGain = rngS('Contraste', L.gain, 40, 300, 5, (v) => { L.gain = v; store.set('rs.sdr.gain', String(v)); });
    SIDE.wfPal = el('select', 'sd-sel wide'); SIDE.wfPal.setAttribute('aria-label', 'Couleurs de la cascade');
    for (const [v, t] of [['flex', 'Couleurs SmartSDR'], ['icom', 'Couleurs Icom'], ['fire', 'Couleurs feu'], ['green', 'Couleurs vertes'], ['gray', 'Gris']]) SIDE.wfPal.appendChild(new Option(t, v));
    SIDE.wfPal.value = L.pal;
    SIDE.wfPal.addEventListener('change', () => { L.pal = SIDE.wfPal.value; store.set('rs.sdr.pal', L.pal); });
    cs.appendChild(SIDE.wfPal);
    // Audio
    const au = sec('Audio');
    const vol = el('input'); vol.type = 'range'; vol.min = 0; vol.max = 200; vol.value = store.get('rs.vol', '100'); vol.id = 'listenVol';
    vol.addEventListener('input', volume);
    const lab = el('label', 'sd-vol'); lab.append(el('span', null, 'Volume'), vol);
    SIDE.listen = el('button', 'sb wide', '🔊 Écouter le TRX'); SIDE.listen.type = 'button'; SIDE.listen.addEventListener('click', () => (L.listening ? stopListen() : startListen()));
    au.append(SIDE.listen, lab);
    void x;
  }
  // Panorama du récepteur actif (deux panoramas : celui du VFO B quand B est actif)
  const sidePan = () => pans.find((q) => slotOf(q) === (twoSdr() && actX() ? 1 : 0)) || pans[0] || null;
  function sideZoom(k) {
    const p = sidePan();
    if (!p) return;
    if (k === 'in') return zoom(p, 0.5);
    if (k === 'out') return zoom(p, 2);
    if (p.kind !== 'sdr') return;
    const s = S(), kk = panSlice(p) || (actX() ? 'B' : 'A'), f = kk === 'B' ? s.freqB : s.freq, w = slotOf(p);
    if (k === 'vfo') { if (f) follow(true, f, kk); return; }
    const v = k === 'all' ? coverage() : bandView(f);
    if (v) { setView(v.lo, v.hi, false, w); saveView(w); }
  }
  // Modes numériques : [nom, onglet de la fenêtre des modes numériques, mode FT]
  const DIGI = [['FT8', 'ftx', 'FT8'], ['FT4', 'ftx', 'FT4'], ['FT2', 'ftx', 'FT2'], ['WSPR', 'wspr'], ['JT65', 'jt65'], ['MSK144', 'msk'],
    ['RTTY', 'rtty'], ['JTTY', 'jtty'], ['SSTV', 'sstv'], ['FreeDV', 'fdv'], ['FreeDATA', 'fdata'], ['CW', 'cw']];
  // Dashboard qui a ouvert cette page (bouton 📡 SDR) : ses décodeurs servent ici (même connexion, même main)
  function dashWin() {
    let w = window.opener;
    for (let i = 0; i < 4 && w; i++) { try { if (!w.closed && w.RSHOST && w.RSDIGI && w.RSDIGI.prepModePage) return w; w = w.opener; } catch (e) { return null; } }
    return null;
  }
  function openDigi(t, m, lab) {
    const d = dashWin();
    if (!d) return say('Décodeur ' + lab + ' : ouvrez cette page SDR depuis le dashboard (bouton 📡 SDR) — les décodeurs des modes numériques tournent dans le dashboard.', 'warn', 9000);
    // Comme le bouton du mode au dashboard : mode du TRX, fréquence d'appel de la bande (avec la main), onglet de la fenêtre
    try { d.RSDIGI.prepModePage(t, m); } catch (e) { /* dashboard plus ancien */ }
    // La fenêtre ouverte d'ici se raccroche au dashboard comme si lui l'avait ouverte (window.opener.RSHOST)
    window.RSHOST = d.RSHOST;
    const pg = t === 'cw' ? ['/cw.html', 'rs-cwpage', 1240, 860] : t === 'fdv' ? ['/fdv.html', 'rs-fdvpage', 1240, 900] : ['/digi.html', 'rs-digi', 1200, 860];
    let w = null;
    try { w = window.open('', pg[1], 'width=' + pg[2] + ',height=' + pg[3]); } catch (e) { w = null; }
    if (!w) return say('Fenêtre bloquée par le navigateur : autorisez les fenêtres pop-up pour ce site.', 'warn', 8000);
    let open = false;
    try { open = w.location.href !== 'about:blank' && !!w.document.body; } catch (e) { open = false; }
    if (open) {
      // Déjà ouverte (par le dashboard ou par cette page) : elle passe sur ce mode
      try { if (w.RSDIGI && w.RSDIGI.goTab) w.RSDIGI.goTab(t, m); } catch (e) { /* page CW / FreeDV : pas d'onglets */ }
    } else w.location.href = pg[0];
    try { w.focus(); } catch (e) { /* */ }
    say(lab + ' : décodeur ouvert' + (iControl() || shared() ? '' : ' (sans la main, le TRX ne change ni de mode ni de fréquence)') + '.', '', 5000);
  }
  function drawSide() {
    buildSide();
    const s = S(), R = RIG(), x = actX(), md = (x ? s.modeB : s.mode) || '';
    const raw = x ? (s.smeterB != null ? s.smeterB : s.smeter) : s.smeter;
    if (s.tx) { SIDE.smTxt.textContent = 'TX'; SIDE.smFill.style.width = '100%'; SIDE.smFill.className = 'tx'; }
    else if (R && R.smeterDb && raw != null) {
      const db = R.smeterDb(raw);
      SIDE.smFill.className = db > 0 ? 'hi' : '';
      SIDE.smFill.style.width = clamp((db + 54) / 114 * 100, 0, 100) + '%';
      SIDE.smTxt.textContent = (R.smeterLabel ? R.smeterLabel(raw) : '') + '  ' + Math.round(-73 + db) + ' dBm';
    } else { SIDE.smTxt.textContent = '—'; SIDE.smFill.style.width = '0'; }
    for (const b of SIDE.modes) b.classList.toggle('on', b.dataset.m === md);
    if (SIDE.modeMore) { const o = Array.from(SIDE.modeMore.options).some((q) => q.value === md); SIDE.modeMore.value = o ? md : ''; SIDE.modeMore.classList.toggle('on', o); }
    const fNow = x ? s.freqB : s.freq;
    if (!SIDE.fo.edit) SIDE.fo.freq.textContent = fNow ? fmtF(fNow) : '—';
    if (document.activeElement !== SIDE.band) { const cb = fNow && bandOf(fNow); SIDE.band.value = cb && Array.from(SIDE.band.options).some((q) => q.value === cb[0]) ? cb[0] : ''; }
    const rxv = source() === 'sdr' || source() === 'sim';
    for (const k of ['band', 'all', 'vfo']) SIDE.zb[k].disabled = !rxv;
    if (document.activeElement !== SIDE.wfBlack) SIDE.wfBlack.value = L.black;
    if (document.activeElement !== SIDE.wfGain) SIDE.wfGain.value = L.gain;
    SIDE.wfAuto.checked = L.autoBlack;
    if (document.activeElement !== SIDE.wfPal) SIDE.wfPal.value = L.pal;
    // Filtres (refaits quand le mode ou le TRX change)
    const fk = (R ? R.ID : '') + '|' + md + '|' + x;
    if (fk !== SIDE.filKey) {
      SIDE.filKey = fk;
      SIDE.fil.textContent = '';
      if (R && R.CONTROL && R.CONTROL['fil' + x]) {
        for (const n of [1, 2, 3]) { const b = el('button', 'sb', 'FIL' + n); b.type = 'button'; b.dataset.fil = n; b.addEventListener('click', () => setCtl('fil' + x, n)); SIDE.fil.appendChild(b); }
        if (R.CONTROL['filWi' + x]) for (const [t, d] of [['BW −', -1], ['BW +', 1]]) { const b = el('button', 'sb', t); b.type = 'button'; b.addEventListener('click', () => { const s2 = S(), i = s2['filWi' + x]; if (i != null) setCtl('filWi' + x, clamp(i + d, 0, /^AM/.test(md) ? 49 : /^RTTY/.test(md) ? 31 : 40)); }); SIDE.fil.appendChild(b); }
        const c = el('button', 'sb', 'PBT CLR'); c.type = 'button'; c.title = 'TWIN PBT au milieu (bande passante entière)'; c.addEventListener('click', () => { setCtl('pbtIn' + x, 128); setCtl('pbtOut' + x, 128); }); SIDE.fil.appendChild(c);
      } else if (R && R.widthTable && R.CONTROL && R.CONTROL['width' + x]) {
        const tab = R.widthTable(md) || [];
        // Largeurs proches de celles de SmartSDR : SSB 1,8 … 4,0 k ; CW 50 … 2,4 k ; RTTY / DATA / PSK jusqu'à 4,0 k (FT8 : 3,0 k ou plus)
        const want = /SB$/.test(md) ? [1800, 2100, 2400, 2700, 3000, 3200, 3600, 4000]
          : /^CW/.test(md) ? [50, 100, 250, 400, 500, 800, 1200, 2400]
          : /^RTTY/.test(md) ? [250, 300, 500, 1200, 2400, 3000, 3500, 4000]
          : [250, 500, 800, 1200, 2400, 3000, 3500, 4000];
        const picked = [];
        for (const w of want) { let bi = -1, bd = 1e9; tab.forEach((h, i) => { const dd = Math.abs(h - w); if (dd < bd) { bd = dd; bi = i; } }); if (bi >= 0 && picked.indexOf(bi) < 0) picked.push(bi); }
        picked.sort((a2, b2) => tab[a2] - tab[b2]);
        for (const i of picked) { const b = el('button', 'sb', kTxt(tab[i])); b.type = 'button'; b.dataset.wi = i + 1; b.addEventListener('click', () => widthSet(x, i + 1)); SIDE.fil.appendChild(b); }
        if (!picked.length) SIDE.fil.appendChild(el('p', 'sd-info', 'Largeur fixe dans ce mode.'));
      }
      // Yaesu : NARROW et remise à zéro de l'IF SHIFT
      if (R && R.CONTROL && !R.CONTROL['fil' + x] && !/^(AM|FM)|FM/.test(md)) {
        if (R.CONTROL['narrow' + x]) { const b = el('button', 'sb', 'NAR'); b.type = 'button'; b.dataset.nar = '1'; b.title = 'NARROW (filtre étroit du TRX)'; b.addEventListener('click', () => setCtl('narrow' + x, S()['narrow' + x] ? 0 : 1)); SIDE.fil.appendChild(b); }
        if (R.CONTROL['shift' + x]) { const b = el('button', 'sb', 'SHIFT 0'); b.type = 'button'; b.dataset.sh = '1'; b.title = 'IF SHIFT à zéro (bande passante recentrée)'; b.addEventListener('click', () => setCtl('shift' + x, 0)); SIDE.fil.appendChild(b); }
      }
    }
    for (const b of SIDE.fil.querySelectorAll('[data-fil]')) b.classList.toggle('on', Number(b.dataset.fil) === (s['fil' + x] || s.fil));
    for (const b of SIDE.fil.querySelectorAll('[data-wi]')) b.classList.toggle('on', Number(b.dataset.wi) === s['width' + x] && !s['narrow' + x]);
    for (const b of SIDE.fil.querySelectorAll('[data-nar]')) b.classList.toggle('on', !!s['narrow' + x]);
    for (const b of SIDE.fil.querySelectorAll('[data-sh]')) { const v = s['shift' + x] || 0; b.textContent = 'SHIFT ' + (v > 0 ? '+' : '') + v; b.classList.toggle('on', v !== 0); }
    const pb = pbOf(x);
    SIDE.filInfo.textContent = pb ? 'Bande passante ' + kTxt(pb.bw) + (pb.adj ? ' · tirez ses bords sur le spectre ou la cascade (Maj : les deux bords)' : '') : '';
    SIDE.listen.classList.toggle('on', L.listening);
    SIDE.listen.textContent = L.listening ? '🔊 Écoute en cours (couper)' : '🔊 Écouter le TRX';
    $('side').hidden = false;
    document.body.classList.toggle('side-off', !L.side);
    $('sideBtn').setAttribute('aria-expanded', String(L.side));
  }
  $('sideBtn').addEventListener('click', () => { L.side = !L.side; store.set('rs.sdr.side', L.side ? '1' : '0'); render(); setTimeout(() => { for (const p of pans) sizePan(p); sdrViewSend(true); render(); }, 50); });

  // ------------------------------------------------------------ agent SDR (administrateurs) : appairage
  let agentBox = null;
  function agentDlg(msg) {
    if (!agentBox) {
      agentBox = el('dialog', 'sdr-dlg');
      document.body.appendChild(agentBox);
    }
    const d = agentBox;
    d.textContent = '';
    const f = el('div', 'dlg-in');
    f.appendChild(el('h3', null, 'Agent SDR — RX888 par SDR++'));
    const host = location.origin;
    const steps = el('ol');
    for (const t of ['Dans SDR++ (PC de la station) : source RX888 (SDDC), 64 MS/s, fréquence centrale 32 MHz ; module « IQ Exporter » : mode Baseband, TCP (Server), 127.0.0.1, port 1234, Int16, Start.',
      'Sur ce PC : Node.js 22 ou plus (nodejs.org), puis enregistrer ' + host + '/agent/agent-sdr.js et ' + host + '/agent/agent-sdr.cmd dans un dossier (par exemple C:\\UltimateRemote).',
      'Dans ce dossier, une fois : node agent-sdr.js --serveur ' + host + ' --appairer CODE (le code ci-dessous).',
      'Ensuite : double-clic sur agent-sdr.cmd (il relance l’agent s’il s’arrête). « node agent-sdr.js --etat » vérifie la liaison avec SDR++.']) steps.appendChild(el('li', null, t));
    f.appendChild(steps);
    const code = el('p', 'dlg-code', msg || '');
    const bc = el('button', 'sb', 'Nouveau code d’appairage (15 minutes)'); bc.type = 'button';
    bc.addEventListener('click', () => send({ t: 'sdr_agent_code' }));
    f.append(bc, code);
    const list = el('div', 'dlg-list'); list.id = 'agentList';
    f.appendChild(list);
    const close = el('button', 'sb', 'Fermer'); close.type = 'button'; close.addEventListener('click', () => d.close());
    f.appendChild(close);
    d.appendChild(f);
    if (!d.open) d.showModal();
    send({ t: 'sdr_agent_list' });
  }
  function agentList(list) {
    const box = $('agentList');
    if (!box) return;
    box.textContent = '';
    if (!list || !list.length) { box.appendChild(el('p', 'fp', 'Aucun PC appairé.')); return; }
    for (const a of list) {
      const r = el('div', 'dlg-row');
      r.append(el('b', null, a.name), el('span', null, (a.on ? '● en service' : '○ hors ligne') + ' · appairé par ' + a.by + ' le ' + new Date(a.created).toLocaleDateString()));
      const x = el('button', 'sb', 'Retirer'); x.type = 'button';
      x.addEventListener('click', () => { if (confirm('Retirer l’appairage de « ' + a.name + ' » ? L’agent de ce PC ne pourra plus se connecter.')) send({ t: 'sdr_agent_forget', id: a.id }); });
      r.appendChild(x); box.appendChild(r);
    }
  }

  // ------------------------------------------------------------ écoute (BF du TRX)
  const player = { ctx: null, gain: null, next: 0 };
  function wantAudio() { if (me) send({ t: 'listen', on: L.listening, mute: !L.listening }); }
  function volume() {
    const v = $('listenVol') ? Number($('listenVol').value) / 100 : 1;
    if (player.gain) player.gain.gain.value = v;
    if ($('listenVol')) store.set('rs.vol', String($('listenVol').value));
  }
  function startListen() {
    if (!player.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return say('Ce navigateur ne peut pas jouer le son.', 'warn');
      player.ctx = new AC(); player.gain = player.ctx.createGain(); player.gain.connect(player.ctx.destination); volume();
    }
    player.ctx.resume();
    L.listening = true; player.next = 0;
    wantAudio();
    if (st && st.audio && !st.audio.active) say('La station n’envoie pas encore de son (audio pas activé sur la page Station).', 'warn');
    render();
  }
  function stopListen() { L.listening = false; wantAudio(); if (player.ctx) player.ctx.suspend(); render(); }
  function onAudio(data) {
    if (!L.listening || !player.ctx || !window.ULAW) return;
    const pcm = ULAW.decodeFrame(new Uint8Array(data));
    if (!pcm) return;
    const ctx = player.ctx, now = ctx.currentTime;
    if (player.next < now + 0.05) player.next = now + 0.2; else if (player.next > now + 0.8) return;
    const buf = ctx.createBuffer(pcm.r ? 2 : 1, pcm.length, pcm.rate || ULAW.RATE);
    buf.copyToChannel(pcm, 0); if (pcm.r) buf.copyToChannel(pcm.r, 1);
    const src = ctx.createBufferSource(); src.buffer = buf; src.connect(player.gain); src.start(player.next);
    player.next += buf.duration;
  }
  $('listenBtn').addEventListener('click', () => (L.listening ? stopListen() : startListen()));

  // ------------------------------------------------------------ affichage général
  let raf = 0;
  function render() { if (!raf) raf = requestAnimationFrame(() => { raf = 0; draw(); }); }
  function draw() {
    const s = S(), R = RIG();
    const lamp = (id, on, cls) => { const e = $(id); e.classList.toggle('on', !!on); e.classList.toggle('warn', cls === 'warn'); e.classList.toggle('tx', cls === 'tx'); };
    lamp('lampLink', ws && ws.readyState === 1);
    lamp('lampStation', st && st.station);
    lamp('lampTrx', s.connected, s.tx ? 'tx' : '');
    $('rigLabel').textContent = (st && st.rigName) || 'TRX';
    const c = $('ctrlBtn');
    c.textContent = iControl() ? 'Rendre la main' : shared() ? 'Main partagée' : st && st.controller ? st.controller + ' a la main' : 'Prendre la main';
    c.title = shared() ? 'Vous avez la main dans un autre onglet (dashboard) : cette page accorde le TRX avec elle, l’émission reste sur l’autre onglet. Clic : prendre la main ici.' : '';
    c.classList.toggle('on', iControl() || shared());
    $('listenBtn').classList.toggle('on', L.listening);
    $('listenBtn').setAttribute('aria-pressed', String(L.listening));
    $('txLamp').classList.toggle('on', !!s.tx);
    if (model()) $('faceLink').href = '/' + model();
    // Récepteur actif : celui choisi sur le TRX au départ, puis suit les changements du TRX
    if (dualRx()) { const sel = s.vfoSel === 1 ? 'B' : 'A'; if (L.vfoSel !== s.vfoSel) { L.vfoSel = s.vfoSel; L.act = sel; } } else L.act = 'A';
    layout();
    const src = source();
    const sd = sdrInfo();
    const a = antOf(actX());
    // Barre d'état : un élément par morceau (traduits un à un par i18n.js)
    const parts = [];
    if (src === 'sdr') {
      parts.push('RX888');
      if (sd && sd.on && sd.iq) { parts.push(((sd.rate || 0) / 1e6) + ' MS/s'); if (sd.binHz) parts.push(Math.round(sd.binHz) + ' Hz/pt'); if (sd.fft) parts.push('FFT ' + (sd.fft >= 1048576 ? sd.fft / 1048576 + ' M' : sd.fft / 1024 + ' k')); }
      else parts.push(sd && sd.on ? 'en attente de SDR++' : 'agent SDR hors ligne');
    } else if (src === 'sim') parts.push('RX888 simulé', '0–60 MHz', 'SIMULATION');
    else if (src === 'trx') parts.push('Scope du TRX', (R && R.NAME) || 'TRX');
    if (src && L.src === 'auto') parts.push('AUTO');
    if (a != null) parts.push('ANT ' + a);
    const sk = parts.join('|');
    if ($('srcInfo').dataset.k !== sk) {
      $('srcInfo').dataset.k = sk; $('srcInfo').textContent = '';
      parts.forEach((t, i) => { if (i) $('srcInfo').appendChild(document.createTextNode(' · ')); $('srcInfo').appendChild(el('span', null, t)); });
    }
    for (const p of pans) { if (!p.W) sizePan(p); if (p.frame) drawSpec(p); else { p.show = null; drawSpec(p); } }
    if (src === 'sdr' || src === 'sim') follow(false);
    drawSide();
  }
  setInterval(() => { const d = new Date(); $('utc').textContent = d.toISOString().slice(11, 19) + ' UTC'; }, 1000);
  // Scope du TRX muet : message dans le panadapter
  setInterval(() => {
    const src = source();
    if (src === 'trx' && pans.length && Date.now() - Math.max(RFS[0].at, RFS[1].at) > 6000) say('Le scope du TRX n’arrive pas : TRX allumé ? page Station à jour ?', 'warn', 4000);
    if (src === 'trx') layout();
  }, 3000);
  document.addEventListener('keydown', (ev) => {
    if (/INPUT|SELECT|TEXTAREA/.test(ev.target.tagName)) return;
    const k = L.act === 'B' && dualRx() ? 'B' : 'A', s = S(), f = k === 'B' ? s.freqB : s.freq;
    if (!f) return;
    const stp = stepHz(k === 'B' ? 'B' : '');
    if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') { ev.preventDefault(); tuneTo(k, snap(f, stp) + (ev.key === 'ArrowRight' ? 1 : -1) * stp * (ev.shiftKey ? 10 : 1)); }
    else if (ev.key === 'Escape') flyClose();
  });
  document.addEventListener('pointerdown', (ev) => { if (L.fly && !ev.target.closest('.pan-fly') && !ev.target.closest('.ps')) flyClose(); });

  // ------------------------------------------------------------ liaison avec le serveur
  function connect() {
    ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws');
    ws.binaryType = 'arraybuffer';
    ws.onopen = () => { retry = 0; if (creds) send(creds.session ? { t: 'login', session: creds.session } : { t: 'login', call: creds.call, pass: creds.pass }); render(); };
    ws.onmessage = (e) => {
      lastMsg = Date.now();
      if (typeof e.data !== 'string') return onAudio(e.data);
      let m;
      try { m = JSON.parse(e.data); } catch (x) { return; }
      if (m.t === 'scope') return onScope(m);
      if (m.t === 'sdr_line') return onSdrLine(m);
      if (m.t === 'spots' || m.t === 'spot') {
        if (m.t === 'spots') spots.clear();
        for (const s of m.list || []) if (s && Number.isFinite(s.f) && typeof s.call === 'string') spots.set(s.call + '|' + Math.round(s.f), { f: s.f, call: s.call, cmt: String(s.cmt || ''), skim: !!s.skim, at: Number(s.at) || Date.now() });
        if (spots.size > 3000) for (const k of Array.from(spots.keys()).slice(0, spots.size - 3000)) spots.delete(k);
        spotGen++;
        return render();
      }
      if (m.t === 'sdr_agent_code') { agentDlg('Code : ' + m.code + ' (valable jusqu’à ' + new Date(m.exp).toLocaleTimeString() + ')'); return agentList(m.list); }
      if (m.t === 'sdr_agent_list') return agentList(m.list);
      if (m.t === 'hello') {
        me = m;
        $('login').hidden = true;
        $('meCall').textContent = m.call;
        if (m.stationCall) $('stationCall').textContent = m.stationCall;
        showVer(m.version);
        if (m.session) { creds = { session: m.session }; store.set('rs.sess', m.session); }
        send({ t: 'sdr_page' }); // accord avec la main du dashboard du même opérateur (main partagée)
        wantAudio();
        scopeOn = null; scopeSubscribe(); viewSent[0] = viewSent[1] = '';
        render();
      } else if (m.t === 'login_fail') {
        creds = null;
        if (m.session) store.set('rs.sess', '');
        showLogin(m.msg);
      } else if (m.t === 'session_end') {
        creds = null; store.set('rs.sess', ''); showLogin(m.msg);
      } else if (m.t === 'idle_warn') {
        say('Inactivité : vous serez déconnecté dans ' + (m.seconds || 60) + ' s. Cliquez n’importe où pour rester.', 'warn', 0);
        document.addEventListener('pointerdown', () => { send({ t: 'stay' }); say(''); }, { once: true });
      } else if (m.t === 'state') {
        st = m;
        if (st.radio) for (const w of ['A', 'B']) if (pendF[w] != null && !pendF['new' + w] && (w === 'A' ? st.radio.freq : st.radio.freqB) === pendF[w]) pendF['at' + w] = Math.min(pendF['at' + w], Date.now() - PEND_HOLD + 700);
        render();
        if (L.fly && L.fly.kind === 'src') flyFill(L.fly.p, 'src');
      } else if (m.t === 'notice') {
        say(m.msg, m.level === 'error' ? 'error' : m.level === 'info' ? '' : 'warn', 7000);
      }
    };
    ws.onclose = () => {
      me = me && Object.assign({}, me, { cid: null });
      viewSent[0] = viewSent[1] = '';
      render();
      if (!creds) return;
      say('Liaison perdue avec le serveur, reconnexion…', 'warn', 0);
      retry = Math.min(retry + 1, 6);
      setTimeout(connect, 500 * Math.pow(2, retry - 1));
    };
  }
  setInterval(() => {
    if (!ws || ws.readyState !== 1) return;
    if (lastMsg && Date.now() - lastMsg > 15000) { try { ws.close(); } catch (e) { /* */ } return; }
    send({ t: 'ping', ts: Date.now() });
  }, 5000);
  // Version du serveur à côté de « Ultimate Remote SDR », comme au dashboard
  function showVer(v) { const e = $('appVer'); if (e && v) { e.textContent = 'V.' + v; e.hidden = false; } }
  fetch('/api/info', { cache: 'no-store' }).then((r) => r.json()).then((i) => showVer(i.version)).catch(() => {});
  function showLogin(msg) {
    $('login').hidden = false;
    $('loginErr').textContent = msg || '';
    $('loginBtn').disabled = false;
    setTimeout(() => $('loginCall').focus(), 50);
  }
  $('loginForm').addEventListener('submit', (ev) => {
    ev.preventDefault();
    creds = { call: $('loginCall').value.trim().toUpperCase(), pass: $('loginPass').value };
    $('loginPass').value = '';
    $('loginBtn').disabled = true;
    if (ws && ws.readyState === 1) send({ t: 'login', call: creds.call, pass: creds.pass });
    else connect();
  });
  $('ctrlBtn').addEventListener('click', () => {
    if (!st) return;
    if (iControl()) send({ t: 'release' });
    else if (shared()) { if (confirm('Prendre la main sur cette page ?\nL’autre onglet (dashboard) ne pourra plus émettre tant que vous ne l’y reprenez pas.')) send({ t: 'take' }); }
    else if (!st.controller) send({ t: 'take' });
    else if (me && me.admin && confirm('Reprendre la main à ' + st.controller + ' ?')) send({ t: 'take', force: true });
  });
  const sess = store.get('rs.sess', '');
  if (sess) { creds = { session: sess }; connect(); } else { showLogin(''); connect(); }
})();
