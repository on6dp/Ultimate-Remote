/*
 * clusterpage.js — page « Carte DX » (/cluster) : les spots du DX cluster de ce membre (celui choisi dans DX Cluster ▾),
 * filtrés par bande, mode, continent du DX et du spotter, programme (POTA, SOTA, WWFF, IOTA), skimmers, âge, et selon le
 * carnet du club sous le TX call en service (nouveau pays, nouvelle bande, nouveau mode, déjà contacté, confirmé) ;
 * sur une carte du monde (Natural Earth, nuit et ligne grise, trajets des spotters) et dans un tableau.
 * Un clic sur un spot : le TRX du club va sur sa fréquence et son mode, avec les règles habituelles (la main, pas pendant
 * l'émission), comme un spot cliqué sur dx.op0p.be. Envoi d'un spot au cluster du club sous l'indicatif de l'opérateur.
 * Même connexion que le dashboard (ou la face avant) qui l'a ouverte : window.opener.RSHOST (messages cl_sub,
 * cl_all / cl_add, worked, spot, notice).
 */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const p2 = (n) => String(n).padStart(2, '0');
  const fmtK = (k) => (Number(k) || 0).toLocaleString('fr-BE', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

  // ------------------------------------------------------------------ bandes, modes, programmes
  const BANDS = [['160m', 1800, 2000, '#b07cff'], ['80m', 3500, 4000, '#7c8cff'], ['60m', 5250, 5450, '#4fb3ff'], ['40m', 7000, 7300, '#22d3ee'],
    ['30m', 10100, 10150, '#2dd4bf'], ['20m', 14000, 14350, '#4ade80'], ['17m', 18068, 18168, '#a3e635'], ['15m', 21000, 21450, '#facc15'],
    ['12m', 24890, 24990, '#fb923c'], ['10m', 28000, 29700, '#f87171'], ['6m', 50000, 54000, '#f472b6'], ['4m', 70000, 71000, '#e879f9'],
    ['2m', 144000, 148000, '#c4b5fd'], ['70cm', 420000, 450000, '#93c5fd'], ['23cm', 1240000, 1300000, '#a5b4fc'], ['QO-100', 10489000, 10490000, '#fde68a']];
  const bandOf = (k) => { const b = BANDS.find((x) => k >= x[1] && k <= x[2]); return b ? b[0] : '?'; };
  const BCOL = {};
  BANDS.forEach((b) => { BCOL[b[0]] = b[3]; });
  BCOL['?'] = '#64748b';
  const LOGBAND = { 'QO-100': '13cm' }; // bande des QSO dans le carnet (montée 2,4 GHz)
  const MODES = [['CW', 'CW'], ['PH', 'Phonie'], ['DIGI', 'Numérique']];
  const CONTS = ['EU', 'AF', 'AS', 'NA', 'SA', 'OC', 'AN'];
  const PROGS = ['POTA', 'SOTA', 'WWFF', 'IOTA', 'GMA', 'LLOTA', 'WWBOTA', 'HEMA'];
  // Nom montré : WWBOTA (Worldwide Bunkers On The Air) s'appelle « BOTA » comme dans le carnet (références B/ON-0001…)
  const PLAB = { WWBOTA: 'BOTA' };
  const plab = (p) => PLAB[p] || p;
  const KNOWN = new Set(PROGS);
  // « AUCUN » : spots sans référence de programme (le DX « classique » du cluster)
  const progHas = (s, v) => v === 'AUCUN' ? !(s.rx || s.r).length : (s.rx || s.r).some((r) => r[0] === v || (v === 'AUTRES' && !KNOWN.has(r[0])));
  // Fréquences FT8 / FT4 habituelles (kHz) et segments CW / phonie IARU Région 1 : mode d'un spot sans mode écrit
  const FT8F = [1840, 3573, 5357, 7074, 10136, 14074, 18100, 21074, 24915, 28074, 50313, 50323, 70154, 144174];
  const FT4F = [3575.5, 7047.5, 10140, 14080, 18104, 21140, 24919, 28180, 50318, 144170];
  const SEG_CW = [[1810, 1838], [3500, 3570], [7000, 7040], [10100, 10130], [14000, 14070], [18068, 18095], [21000, 21070], [24890, 24915], [28000, 28070], [50000, 50100], [144000, 144150]];
  const SEG_PH = [[1843, 2000], [3600, 3800], [7060, 7200], [14101, 14350], [18120, 18168], [21151, 21450], [24940, 24990], [28300, 29300], [50100, 50500], [144150, 144400]];
  const MODE_RE = /\b(FT8|FT4|FT2|JT65|JT9|Q65|MSK144|FST4W?|WSPR|JS8|RTTY|PSK(?:31|63|125)?|OLIVIA|SSTV|MFSK\d*|VARAC?|FREEDV|RADE|CW|SSB|USB|LSB|AM|FM|PHONE|DIGI|DATA)\b/;
  function modeOf(s) {
    const c = String(s.cmt || '').toUpperCase(), k = s.f;
    let m = (c.match(MODE_RE) || [])[1] || '';
    if (!m && s.skim) m = /\bBPS\b/.test(c) ? 'RTTY' : /\bWPM\b/.test(c) ? 'CW' : '';
    if (!m) {
      if (FT8F.some((x) => Math.abs(k - x) <= 3)) m = 'FT8';
      else if (FT4F.some((x) => Math.abs(k - x) <= 2)) m = 'FT4';
      else if (SEG_CW.some((r) => k >= r[0] && k <= r[1])) m = 'CW';
      else if (SEG_PH.some((r) => k >= r[0] && k <= r[1])) m = 'SSB';
    }
    if (m === 'PHONE') m = 'SSB';
    const cls = !m ? '' : m === 'CW' ? 'CW' : /^(SSB|USB|LSB|AM|FM|FREEDV|RADE)$/.test(m) ? 'PH' : 'DIGI';
    return [m, cls];
  }
  // Mode à demander au TRX (mêmes noms que pour un spot de dx.op0p.be ; vide = la fréquence seulement)
  const qsyMode = (m) => (/^(FT8|FT4|FT2|JT65|WSPR|RTTY|CW|SSB|USB|LSB|AM|FM)$/.test(m) ? m : /^(FREEDV|RADE)$/.test(m) ? 'USB'
    : /^(JT9|Q65|MSK144|FST4W?|JS8|PSK\d*|OLIVIA|MFSK\d*|VARAC?|DIGI|DATA)$/.test(m) ? 'DATA' : '');
  // Modes des QSO du carnet (ADIF MODE / SUBMODE) → classe CW / phonie / numérique
  const clsLog = (md) => { md = String(md || '').toUpperCase(); return md === 'CW' ? 'CW' : /^(SSB|USB|LSB|AM|FM|DIGITALVOICE|FREEDV|C4FM|DSTAR|DMR)$/.test(md) ? 'PH' : 'DIGI'; };
  function refsOf(cmt) {
    const c = String(cmt || '').toUpperCase(), r = [];
    let m;
    if ((m = c.match(/\b[A-Z0-9]{1,4}FF-\d{4}\b/))) r.push(['WWFF', m[0]]); else if (/\bWWFF\b/.test(c)) r.push(['WWFF', '']);
    if ((m = c.match(/\b[A-Z0-9]{1,3}\/[A-Z]{2}-\d{3}\b/))) r.push(['SOTA', m[0]]); else if (/\bSOTA\b/.test(c)) r.push(['SOTA', '']);
    if ((m = c.match(/\b(?:AF|AN|AS|EU|NA|OC|SA)-\d{3}\b/))) r.push(['IOTA', m[0]]); else if (/\bIOTA\b/.test(c)) r.push(['IOTA', '']);
    if ((m = c.match(/\b(?!(?:AF|AN|AS|EU|NA|OC|SA)-)[A-Z0-9]{1,3}-\d{4,5}\b/))) r.push(['POTA', m[0]]); else if (/\bPOTA\b/.test(c)) r.push(['POTA', '']);
    for (const k of ['GMA', 'LLOTA', 'WWBOTA', 'HEMA']) if (new RegExp('\\b' + k + '\\b').test(c)) r.push([k, '']);
    if (/\bBOTA\b/.test(c) && !r.some((x) => x[0] === 'WWBOTA')) r.push(['WWBOTA', '']);
    return r;
  }
  // Statut dans le carnet du club (sous le TX call en service) : priorité pour la couleur des pays sur la carte
  const ST = {
    NEW: ['Nouveau pays', '#ff3b6b', 6], NB: ['Nouvelle bande', '#ff9f1a', 5], NM: ['Nouveau mode', '#ffd23f', 4],
    WKD: ['Pays fait', '#8ea3ba', 3], CNF: ['Confirmé', '#3ddc84', 2], DUP: ['Déjà contacté', '#5d6f84', 1]
  };

  // ------------------------------------------------------------------ réglages gardés (ce navigateur)
  const DEF = { bands: [], modes: [], dxc: [], dec: [], prog: [], st: '', age: 30, skim: true, q: '', sort: 't', msz: 1, paths: false, grey: true, az: false };
  const F = Object.assign({}, DEF);
  try { Object.assign(F, JSON.parse(localStorage.getItem('rs.cl.f') || '{}')); } catch (e) { /* */ }
  F.q = '';
  const save = () => { try { const o = Object.assign({}, F); delete o.q; localStorage.setItem('rs.cl.f', JSON.stringify(o)); } catch (e) { /* */ } };

  // ------------------------------------------------------------------ liaison avec le dashboard
  let host = null, hostWin = null, untap = null;
  const toast = (msg, level, ms) => {
    const el = $('clToast');
    el.textContent = msg || '';
    el.className = 'dg-toast ' + (level || '');
    clearTimeout(toast.t);
    if (msg) toast.t = setTimeout(() => { el.textContent = ''; }, Math.max(6000, Number(ms) || 0));
  };
  const api = {
    send: (m) => { try { if (host) host.api.send(m); } catch (e) { /* dashboard fermé */ } },
    iControl: () => { try { return !!(host && host.api.iControl()); } catch (e) { return false; } },
    state: () => { try { return host ? host.api.state() : null; } catch (e) { return null; } }
  };
  function chain() {
    const out = [];
    let w = window.opener;
    for (let i = 0; i < 4 && w; i++) { try { if (w.closed) break; out.push(w); w = w.opener; } catch (e) { break; } }
    return out;
  }
  function link() {
    const w = chain().find((x) => { try { return !!x.RSHOST; } catch (e) { return false; } }) || null;
    const h = w ? w.RSHOST : null;
    if (h && h !== host) {
      if (untap) try { untap(); } catch (e) { /* */ }
      host = h; hostWin = w;
      untap = h.tap ? h.tap(onMsg) : null;
      $('clOrphan').hidden = true;
      api.send({ t: 'cl_sub', on: true, all: true });
    } else if (!h) {
      host = null; hostWin = null;
      $('clOrphan').hidden = false;
    }
  }
  setInterval(link, 3000);
  setInterval(() => { if (host) api.send({ t: 'cl_sub', on: true }); }, 60000);
  window.addEventListener('pagehide', () => { api.send({ t: 'cl_sub', on: false }); if (untap) try { untap(); } catch (e) { /* */ } });
  $('clBack').addEventListener('click', () => { try { if (window.opener && !window.opener.closed) window.opener.focus(); } catch (e) { /* */ } window.close(); });
  if (window.RSCTL) window.RSCTL.mount($('clChip'), { state: api.state, iControl: api.iControl, send: api.send, me: () => (host && host.me ? host.me() : null) });

  // ------------------------------------------------------------------ spots
  const spots = new Map(); // « INDICATIF|kHz » → spot
  const SRC = { host: '', state: '', home: null, tx: false, spotOff: false, key: '' };
  function addSpot(s) {
    if (!s || !s.call || !(s.f > 0)) return;
    if (s.x) {
      // Spot lu chez le programme (POTA, WWFF, ou par Spothole : SOTA, GMA, LLOTA…) : mode, référence et position donnés
      s.key = 'X|' + s.prog + '|' + s.call + '|' + s.ref;
      s.b = bandOf(s.f);
      const m = String(s.m || '').toUpperCase();
      const mc = m ? [m === 'PHONE' ? 'SSB' : m, m === 'CW' ? 'CW' : /^(SSB|USB|LSB|AM|FM|PHONE|FREEDV|RADE)$/.test(m) ? 'PH' : 'DIGI'] : modeOf(s);
      s.m = mc[0]; s.k = mc[1];
      s.r = [[s.prog, s.ref]].concat(refsOf(s.cmt).filter((r) => r[0] !== s.prog));
      spots.set(s.key, s);
      return;
    }
    s.key = s.call + '|' + s.f;
    s.b = bandOf(s.f);
    const mc = modeOf(s);
    s.m = mc[0]; s.k = mc[1];
    s.r = refsOf(s.cmt);
    spots.set(s.key, s);
  }
  function prune() {
    const lim = Date.now() - 65 * 60000;
    const now = Date.now();
    for (const [k, s] of spots) if (s.at < lim || (s.x && s.exp < now)) spots.delete(k);
  }
  setInterval(() => { prune(); redraw(); }, 30000);

  // Carnet du club (message « worked » : stations et pays contactés sous le TX call, par « bande|mode »)
  const W = { m: null, call: new Map(), ent: {}, conf: {}, station: '' };
  function onWorked(m) {
    W.m = m; W.ent = m.ent || {}; W.conf = m.conf || {}; W.station = m.station || '';
    const map = new Map();
    for (const bm in (m.bm || {})) {
      const i = bm.indexOf('|'), key = bm.slice(0, i) + '|' + clsLog(bm.slice(i + 1));
      for (const c of String(m.bm[bm]).split(' ')) { if (!c) continue; let s = map.get(c); if (!s) map.set(c, (s = new Set())); s.add(key); }
    }
    W.call = map;
    drawBase();
    $('clStNote').textContent = W.station ? 'Statut d’après le carnet du club sous ' + W.station + ' (TX call en service).' : '';
    redraw();
  }
  function status(s) {
    if (!W.m || !s.p) return '';
    const lb = LOGBAND[s.b] || s.b;
    const e = W.ent['D' + s.p] || [];
    if (!e.length) return 'NEW';
    if (!e.some((x) => x.indexOf(lb + '|') === 0)) return 'NB';
    if (s.k && !e.some((x) => x.indexOf(lb + '|') === 0 && clsLog(x.slice(lb.length + 1)) === s.k)) return 'NM';
    const wk = W.call.get(s.call);
    if (wk && (s.k ? wk.has(lb + '|' + s.k) : Array.from(wk).some((x) => x.indexOf(lb + '|') === 0))) return 'DUP';
    if ((W.conf['D' + s.p] || []).some((x) => x.indexOf(lb + '|') === 0)) return 'CNF';
    return 'WKD';
  }
  const ST_OK = {
    new: (st) => st === 'NEW', nb: (st) => st === 'NEW' || st === 'NB', nm: (st) => st === 'NEW' || st === 'NB' || st === 'NM',
    unconf: (st) => st !== 'CNF' && st !== 'DUP', notdup: (st) => st !== 'DUP'
  };

  function onMsg(m) {
    if (!m || !m.t) return;
    if (m.t === 'cl_all') {
      spots.clear();
      (m.list || []).forEach(addSpot);
      SRC.host = m.host || ''; SRC.state = m.state || ''; SRC.home = m.home || null; SRC.tx = !!m.tx; SRC.spotOff = !!m.spotOff; SRC.key = m.key || '';
      drawXota(m.xota);
      drawSrc(); drawSpotBox(); drawBase();
      redraw();
    } else if (m.t === 'cl_add') {
      (m.list || []).forEach(addSpot);
      redraw();
    } else if (m.t === 'spot' || m.t === 'spots') {
      if (m.state) { SRC.state = m.state; drawSrc(); }
      if (m.t === 'spots' && m.key && SRC.key && m.key !== SRC.key) api.send({ t: 'cl_sub', on: true, all: true }); // autre cluster choisi
    } else if (m.t === 'cl_xs') drawXota(m.xota);
    else if (m.t === 'cl_contests') { CAL.list = m.list || []; CAL.err = m.err || ''; CAL.at = m.at || 0; CAL.off = !!m.off; drawCal(); }
    else if (m.t === 'worked') onWorked(m);
    else if (m.t === 'hello') setTimeout(() => api.send({ t: 'cl_sub', on: true, all: true }), 300); // dashboard reconnecté
    else if (m.t === 'notice' && /^Spot/.test(String(m.msg || ''))) toast(m.msg, m.level === 'error' ? 'warn' : '', 7000);
  }
  // Sources des spots des programmes (POTA, WWFF, Spothole) et leur état
  function drawXota(xo) {
    const el = $('clXota');
    if (!xo || !Object.keys(xo).length) { el.textContent = 'Programmes reconnus dans les commentaires des spots du cluster.'; el.title = ''; return; }
    const N = { pota: 'POTA', wwff: 'WWFF', spothole: 'Spothole (SOTA, GMA, LLOTA, BOTA, HEMA…)' };
    el.textContent = 'Aussi lus chez : ' + Object.keys(xo).map((k) => (N[k] || k) + (xo[k] && xo[k] !== 'ok' ? ' ⚠' : '')).join(', ') + '.';
    el.title = Object.keys(xo).map((k) => (N[k] || k) + ' : ' + (xo[k] === 'ok' ? 'lu' : xo[k] || 'en attente')).join('\n');
  }
  function drawSrc() {
    const ok = SRC.state === 'connecté';
    $('clSrc').classList.toggle('ok', ok);
    $('clSrc').classList.toggle('bad', !ok && !!SRC.state);
    $('clSrcT').textContent = (SRC.host || '—') + (SRC.state ? ' · ' + SRC.state : '');
    $('clSrc').title = 'Cluster telnet dont viennent les spots : ' + (SRC.host || '—') + (SRC.state ? ' (' + SRC.state + ')' : '') + '. Pour en changer : menu DX Cluster ▾ du dashboard.';
  }

  // ------------------------------------------------------------------ filtres
  function chips(el, items, key, colors) {
    el.innerHTML = '<button type="button" class="cl-chip all" data-all="1" aria-pressed="' + (!F[key].length) + '">Tous</button>' + items.map((it) => {
      const v = Array.isArray(it) ? it[0] : it, lab = Array.isArray(it) ? it[1] : it;
      return '<button type="button" class="cl-chip" data-v="' + esc(v) + '" aria-pressed="' + (F[key].indexOf(v) >= 0) + '"' + (colors ? ' style="--bc:' + (colors[v] || '#64748b') + '"' : '') + '>' +
        (colors ? '<i></i>' : '') + '<b>' + esc(lab) + '</b><small></small></button>';
    }).join('');
    el.addEventListener('click', (e) => {
      const b = e.target.closest('.cl-chip');
      if (!b) return;
      if (b.dataset.all) F[key] = [];
      else {
        const v = b.dataset.v, i = F[key].indexOf(v);
        // Clic simple : cette valeur seule ; Ctrl+clic : en plus des autres
        if (e.ctrlKey || e.metaKey) { if (i >= 0) F[key].splice(i, 1); else F[key].push(v); }
        else F[key] = i >= 0 && F[key].length === 1 ? [] : [v];
      }
      el.querySelectorAll('.cl-chip').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.all ? !F[key].length : F[key].indexOf(x.dataset.v) >= 0)));
      save(); redraw();
    });
  }
  chips($('clBands'), BANDS.map((b) => [b[0], b[0] === 'QO-100' ? 'QO-100' : b[0]]).concat([['?', 'Autres']]), 'bands', BCOL);
  chips($('clModes'), MODES, 'modes');
  chips($('clDxc'), CONTS, 'dxc');
  chips($('clDec'), CONTS, 'dec');
  chips($('clProg'), PROGS.map((p) => [p, plab(p)]).concat([['AUTRES', 'Autres'], ['AUCUN', 'Sans programme']]), 'prog');
  for (const el of ['clBands', 'clModes', 'clDxc', 'clDec', 'clProg']) $(el).title = 'Clic : seulement celle-ci (2ᵉ clic : toutes) ; Ctrl + clic : en ajouter ou en retirer une';
  $('clSt').value = F.st;
  $('clAge').value = String(F.age);
  $('clSkim').checked = !!F.skim;
  $('clPaths').checked = !!F.paths;
  $('clGrey').checked = !!F.grey; $('clAz').checked = !!F.az;
  $('clSt').addEventListener('change', () => { F.st = $('clSt').value; save(); redraw(); });
  $('clAge').addEventListener('change', () => { F.age = Number($('clAge').value) || 30; save(); redraw(); });
  $('clSkim').addEventListener('change', () => { F.skim = $('clSkim').checked; save(); redraw(); });
  $('clPaths').addEventListener('change', () => { F.paths = $('clPaths').checked; save(); redraw(); });
  $('clGrey').addEventListener('change', () => { F.grey = $('clGrey').checked; save(); drawNight(); });
  $('clAz').addEventListener('change', () => { F.az = $('clAz').checked; save(); redraw(); });
  $('clQ').addEventListener('input', () => { F.q = $('clQ').value.trim().toUpperCase(); redraw(); });
  $('clReset').addEventListener('click', () => {
    Object.assign(F, { bands: [], modes: [], dxc: [], dec: [], prog: [], st: '', q: '', skim: true });
    $('clSt').value = ''; $('clQ').value = ''; $('clSkim').checked = true;
    document.querySelectorAll('.cl-chips .cl-chip').forEach((x) => x.setAttribute('aria-pressed', String(!!x.dataset.all)));
    sel = null; $('clInfo').hidden = true;
    save(); redraw();
  });
  function msz(v) {
    F.msz = v; document.body.dataset.msz = String(v);
    $('clMapSz').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.sz) === v)));
    save();
  }
  $('clMapSz').addEventListener('click', (e) => { const b = e.target.closest('[data-sz]'); if (b) msz(Number(b.dataset.sz)); });
  msz(Number(F.msz) >= 0 && Number(F.msz) <= 2 ? Number(F.msz) : 1);

  function pass(s, now, skip) {
    if (now - s.at > F.age * 60000) return false;
    if (!F.skim && s.skim) return false;
    if (skip !== 'bands' && F.bands.length && F.bands.indexOf(s.b) < 0) return false;
    if (skip !== 'modes' && F.modes.length && F.modes.indexOf(s.k || '?') < 0) return false;
    if (skip !== 'dxc' && F.dxc.length && F.dxc.indexOf(s.c || '?') < 0) return false;
    if (skip !== 'dec' && F.dec.length && F.dec.indexOf(s.dc || '?') < 0) return false;
    if (skip !== 'prog' && F.prog.length && !F.prog.some((v) => progHas(s, v))) return false;
    if (F.st && W.m && !ST_OK[F.st](status(s))) return false;
    if (F.q) {
      const q = F.q;
      if (!(s.call.indexOf(q) === 0 || s.p === q || (s.n && s.n.toUpperCase().indexOf(q) >= 0) || String(s.cmt || '').toUpperCase().indexOf(q) >= 0 || String(s.de || '').indexOf(q) === 0)) return false;
    }
    return true;
  }

  // ------------------------------------------------------------------ carte (équirectangulaire : x = (lon + 180) × 2, y = (90 − lat) × 2)
  const NS = 'http://www.w3.org/2000/svg';
  const X = (lon) => (lon + 180) * 2, Y = (lat) => (90 - lat) * 2;
  const svg = $('clMap');
  svg.innerHTML = '<rect x="0" y="0" width="720" height="360" fill="#0a1420"/><path class="grat" id="clGrat"/><path class="land" id="clLand"/><path class="bord" id="clBord"/>' +
    '<g id="clNight"></g><g id="clPathsG"></g><g id="clSel"></g><g id="clMk"></g><g id="clHome"></g>';
  {
    let g = '';
    for (let lo = -150; lo <= 150; lo += 30) g += 'M' + X(lo) + ' 0V360';
    for (let la = -60; la <= 60; la += 30) g += 'M0 ' + Y(la) + 'H720';
    $('clGrat').setAttribute('d', g);
  }
  // Zoom à la molette (autour du pointeur, jusqu'à ×12), carte déplacée en la glissant ; double-clic ou ⟲ : vue entière.
  // Les ronds, losanges et l'étoile gardent leur taille à l'écran (à peine plus grands en zoom) ; traits fins (--z en CSS).
  const VB0 = [0, 24, 720, 276];
  let VB = VB0.slice(), dragMv = false, drag = null;
  const zoomK = () => 720 / VB[2];
  const mkS = () => (1 / Math.pow(zoomK(), 0.8)).toFixed(3);
  const mkT = (x, y) => ' data-xy="' + x.toFixed(1) + ' ' + y.toFixed(1) + '" transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + mkS() + ')"';
  const clampVB = (v) => { v[0] = Math.min(720 - v[2], Math.max(0, v[0])); v[1] = Math.min(360 - v[3], Math.max(0, v[1])); return v; };
  function applyZoom() {
    svg.setAttribute('viewBox', VB.map((v) => +v.toFixed(2)).join(' '));
    svg.style.setProperty('--z', zoomK().toFixed(3));
    const s = mkS();
    for (const g of svg.querySelectorAll('[data-xy]')) g.setAttribute('transform', 'translate(' + g.dataset.xy + ') scale(' + s + ')');
    $('clMapW').classList.toggle('zoomed', zoomK() > 1.01);
    $('clZoomR').hidden = zoomK() <= 1.01;
  }
  function zoomReset() { VB = VB0.slice(); applyZoom(); }
  svg.addEventListener('wheel', (e) => {
    e.preventDefault();
    const r = svg.getBoundingClientRect();
    if (!r.width) return;
    const px = VB[0] + (e.clientX - r.left) / r.width * VB[2], py = VB[1] + (e.clientY - r.top) / r.height * VB[3];
    const dy = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaMode === 2 ? e.deltaY * 300 : e.deltaY;
    const w = Math.min(720, Math.max(90, VB[2] * Math.pow(1.0015, dy))); // ×8 au plus (fond de carte au 1:110 000 000)
    if (w >= 719.5) return zoomReset();
    const h = w * 276 / 720;
    VB = clampVB([px - (px - VB[0]) * w / VB[2], py - (py - VB[1]) * h / VB[3], w, h]);
    tip.hidden = true;
    applyZoom();
  }, { passive: false });
  svg.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || zoomK() <= 1.01) return;
    drag = { x: e.clientX, y: e.clientY, vb: VB.slice(), id: e.pointerId, moved: false };
  });
  window.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 4) return; // simple clic : la sélection d'un pays reste possible
    if (!drag.moved) { drag.moved = true; try { svg.setPointerCapture(drag.id); } catch (er) { /* */ } $('clMapW').classList.add('dragging'); tip.hidden = true; }
    const r = svg.getBoundingClientRect();
    VB = clampVB([drag.vb[0] - dx * VB[2] / r.width, drag.vb[1] - dy * VB[3] / r.height, VB[2], VB[3]]);
    applyZoom();
  });
  window.addEventListener('pointerup', () => {
    if (drag && drag.moved) { dragMv = true; setTimeout(() => { dragMv = false; }, 0); } // le clic qui suit un glisser ne compte pas
    drag = null;
    $('clMapW').classList.remove('dragging');
  });
  svg.addEventListener('dblclick', (e) => { if (!e.target.closest('.mk')) zoomReset(); });
  $('clZoomR').addEventListener('click', zoomReset);
  fetch('/img/world-110m.json', { cache: 'force-cache' }).then((r) => r.json()).then((w) => {
    $('clLand').setAttribute('d', w.land || '');
    $('clBord').setAttribute('d', w.borders || '');
  }).catch(() => { /* carte sans les terres */ });
  // Soleil : point sous-solaire (déclinaison, longitude) ; nuit = soleil sous l'horizon ; ligne grise autour du terminateur
  function sun(t) {
    const d = new Date(t), n = (t - Date.UTC(d.getUTCFullYear(), 0, 1)) / 864e5;
    const dec = -23.44 * Math.cos(2 * Math.PI * (n + 10) / 365);
    const h = d.getUTCHours() + d.getUTCMinutes() / 60 + d.getUTCSeconds() / 3600;
    return [dec, ((-(h - 12) * 15) + 540) % 360 - 180];
  }
  function sunEl(lat, lon, t) {
    const [dec, sl] = sun(t), r = Math.PI / 180;
    return Math.asin(Math.sin(lat * r) * Math.sin(dec * r) + Math.cos(lat * r) * Math.cos(dec * r) * Math.cos((lon - sl) * r)) / r;
  }
  function drawNight() {
    const g = $('clNight');
    if (!F.grey) { g.innerHTML = ''; return; }
    const [dec, sl] = sun(Date.now()), r = Math.PI / 180, td = Math.tan(dec * r) || 1e-6;
    const pts = [];
    for (let lo = -180; lo <= 180; lo += 2) pts.push([X(lo), Y(Math.atan(-Math.cos((lo - sl) * r) / td) / r)]);
    const line = 'M' + pts.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
    const edge = dec > 0 ? 360 : 0; // été boréal : la nuit est du côté sud de la courbe
    g.innerHTML = '<path class="night" d="M0 ' + edge + 'L' + pts.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'L720 ' + edge + 'Z"/>' +
      '<path class="twi" d="' + line + '"/><path class="term" d="' + line + '"/>';
  }
  drawNight();
  setInterval(drawNight, 60000);
  // Arc de grand cercle (le plus court) entre deux points [lat, lon], coupé au passage de l'antiméridien
  function gc(a, b, n) {
    const r = Math.PI / 180, f1 = a[0] * r, l1 = a[1] * r, f2 = b[0] * r, l2 = b[1] * r;
    const d = 2 * Math.asin(Math.sqrt(Math.sin((f2 - f1) / 2) ** 2 + Math.cos(f1) * Math.cos(f2) * Math.sin((l2 - l1) / 2) ** 2));
    if (!(d > 1e-6) || d > Math.PI - 1e-6) return [a, b];
    const out = [];
    for (let i = 0; i <= n; i++) {
      const f = i / n, A = Math.sin((1 - f) * d) / Math.sin(d), B = Math.sin(f * d) / Math.sin(d);
      const x = A * Math.cos(f1) * Math.cos(l1) + B * Math.cos(f2) * Math.cos(l2), y = A * Math.cos(f1) * Math.sin(l1) + B * Math.cos(f2) * Math.sin(l2), z = A * Math.sin(f1) + B * Math.sin(f2);
      out.push([Math.atan2(z, Math.sqrt(x * x + y * y)) / r, Math.atan2(y, x) / r]);
    }
    return out;
  }
  function pathD(pts) {
    let d = '', px = null;
    for (const [la, lo] of pts) {
      const x = X(lo), y = Y(la);
      d += (px === null || Math.abs(x - px) > 360 ? 'M' : 'L') + x.toFixed(1) + ' ' + y.toFixed(1);
      px = x;
    }
    return d;
  }
  function distAz(a, b) {
    const r = Math.PI / 180, f1 = a[0] * r, f2 = b[0] * r, dl = (b[1] - a[1]) * r;
    const d = Math.acos(Math.min(1, Math.max(-1, Math.sin(f1) * Math.sin(f2) + Math.cos(f1) * Math.cos(f2) * Math.cos(dl))));
    const az = (Math.atan2(Math.sin(dl) * Math.cos(f2), Math.cos(f1) * Math.sin(f2) - Math.sin(f1) * Math.cos(f2) * Math.cos(dl)) / r + 360) % 360;
    return [Math.round(d * 6371), Math.round(az)];
  }
  function drawBase() {
    const h = SRC.home, g = $('clHome');
    if (!h) { g.innerHTML = ''; return; }
    const x = X(h.lon), y = Y(h.lat), s = 4.2;
    // Étoile : la station du club (dessinée autour de 0,0 : même taille à l'écran quel que soit le zoom)
    let d = '';
    for (let i = 0; i < 10; i++) { const a = Math.PI / 5 * i - Math.PI / 2, rr = i % 2 ? s * 0.45 : s; d += (i ? 'L' : 'M') + (rr * Math.cos(a)).toFixed(2) + ' ' + (rr * Math.sin(a)).toFixed(2); }
    const me = W.station || '';
    g.innerHTML = '<g' + mkT(x, y) + '><path class="home" d="' + d + 'Z"><title>Station du club ' + esc(h.grid) + '</title></path><text class="homel" x="6" y="2.5">' + esc(me || h.grid) + '</text></g>';
  }

  // ------------------------------------------------------------------ rendu
  let sel = null; // pays (préfixe DXCC) choisi sur la carte, ou spot choisi dans le tableau (clé)
  let selSpot = null;
  let raf = 0;
  function redraw() { if (!raf) raf = requestAnimationFrame(() => { raf = 0; draw(); }); }
  const RARE = ['4m', '70cm', '23cm', 'QO-100', '?'].map((b) => '.cl-chip[data-v="' + b + '"]').join(',');
  const groups = new Map(); // préfixe → { p, n, la, lo, c, list: [spots] }
  function draw() {
    const now = Date.now();
    // Une station lue chez son programme (POTA…) et aussi annoncée par le cluster (même indicatif, ± 1,5 kHz) : une seule ligne,
    // celle du programme (référence, nom, position)
    const xc = new Map();
    for (const s of spots.values()) if (s.x && s.exp >= now) { const l = xc.get(s.call); if (l) l.push(s.f); else xc.set(s.call, [s.f]); }
    let all = Array.from(spots.values()).filter((s) => (s.x ? s.exp >= now : !(xc.get(s.call) || []).some((f) => Math.abs(f - s.f) <= 1.5)));
    // Même station dans plusieurs programmes à la fois (POTA + WWFF…), même fréquence : une ligne avec toutes ses références
    const xm = new Map(), drop = new Set();
    for (const s of all) if (s.x) s.rx = null;
    for (const s of all.filter((x) => x.x).sort((a, b) => b.at - a.at)) {
      const l = xm.get(s.call) || [];
      const o = l.find((x) => Math.abs(x.f - s.f) <= 1.5);
      if (!o) { l.push(s); xm.set(s.call, l); continue; }
      const have = o.rx || o.r;
      o.rx = have.concat(s.r.filter((r) => !have.some((q) => q[0] === r[0] && q[1] === r[1])));
      drop.add(s);
    }
    if (drop.size) all = all.filter((s) => !drop.has(s));
    const vis = all.filter((s) => pass(s, now));
    // Compteurs des pastilles (avec les autres filtres)
    const cnt = (key, val) => all.filter((s) => pass(s, now, key) && val(s)).length;
    const setN = (el, key, get) => $(el).querySelectorAll('.cl-chip[data-v]').forEach((b) => {
      const n = cnt(key, (s) => get(s) === b.dataset.v);
      b.querySelector('small').textContent = n ? String(n) : '';
      b.classList.toggle('zero', !n);
    });
    setN('clBands', 'bands', (s) => s.b);
    $('clBands').querySelectorAll(RARE).forEach((b) => { b.hidden = b.classList.contains('zero') && b.getAttribute('aria-pressed') !== 'true'; });
    setN('clModes', 'modes', (s) => s.k || '?');
    setN('clDxc', 'dxc', (s) => s.c || '?');
    setN('clDec', 'dec', (s) => s.dc || '?');
    $('clProg').querySelectorAll('.cl-chip[data-v]').forEach((b) => {
      const n = cnt('prog', (s) => progHas(s, b.dataset.v));
      b.querySelector('small').textContent = n ? String(n) : '';
      b.classList.toggle('zero', !n);
    });
    // Tri
    const so = F.sort;
    const stv = (s) => (ST[status(s)] || [0, 0, 0])[2];
    vis.sort(so === 'f' ? (a, b) => a.f - b.f : so === 'c' ? (a, b) => a.call.localeCompare(b.call) : so === 's' ? (a, b) => stv(b) - stv(a) || b.at - a.at : (a, b) => b.at - a.at);
    document.querySelectorAll('#clTab th[data-sort]').forEach((th) => th.classList.toggle('on', th.dataset.sort === so));
    drawTable(vis);
    drawMap(vis);
    const ents = new Set(vis.map((s) => s.p).filter(Boolean));
    $('clCount').textContent = vis.length + ' spot' + (vis.length > 1 ? 's' : '') + ' sur ' + all.length;
    $('clStat').textContent = ents.size + ' pays · ' + (F.age) + ' dernières minutes';
  }
  function trxKhz() {
    const st = api.state(), r = (st && st.radio) || {};
    const tg = host && host.target ? host.target() : 'A';
    const hz = tg === 'B' ? r.freqB : r.freq;
    return [hz ? hz / 1000 : 0, tg, tg === 'B' ? r.modeB : r.mode];
  }
  function drawTable(vis) {
    const tb = $('clBody');
    const [tk] = trxKhz();
    const MAX = 400;
    tb.innerHTML = vis.slice(0, MAX).map((s) => {
      const st = status(s), d = new Date(s.at);
      const ref = (s.rx || s.r).map((r) => (r[1] ? plab(r[0]) + ' ' + r[1] : plab(r[0]))).join(' · ');
      return '<tr data-k="' + esc(s.key) + '" class="st-' + (st || 'x') + (selSpot === s.key ? ' sel' : '') + (tk && Math.abs(tk - s.f) < 0.6 ? ' trx' : '') + '" style="--bc:' + (BCOL[s.b] || BCOL['?']) + '">' +
        '<td class="t">' + p2(d.getUTCHours()) + ':' + p2(d.getUTCMinutes()) + '</td>' +
        '<td class="f">' + fmtK(s.f) + '</td>' +
        '<td class="dx"><b>' + esc(s.call) + '</b></td>' +
        '<td class="co" title="' + esc((s.n || '') + (s.cq ? ' · zone CQ ' + s.cq : '')) + '"><small>' + esc(s.p || '') + '</small>' + esc(s.n || '—') + '</td>' +
        '<td>' + esc(s.c || '') + '</td>' +
        '<td class="m">' + esc(s.m || '—') + '</td>' +
        '<td class="s">' + (st ? '<i class="cl-b ' + st + '" style="--sc:' + ST[st][1] + '">' + esc(ST[st][0]) + '</i>' : '') + '</td>' +
        '<td class="r"' + (s.rn ? ' title="' + esc(s.rn) + '"' : '') + '>' + esc(ref) + '</td>' +
        '<td class="de">' + esc(s.de) + (s.dc ? '<small>' + esc(s.dc) + '</small>' : '') + (s.skim ? '<span class="skim" title="Spot d’un skimmer (Reverse Beacon Network)">RBN</span>' : '') +
        (s.x ? '<span class="skim xs" title="Spot lu chez ' + esc(s.src) + '">via ' + esc(s.src) + '</span>' : '') + '</td>' +
        '<td class="c" title="' + esc(s.cmt) + '">' + esc(s.cmt) + '</td></tr>';
    }).join('');
    const em = $('clEmpty');
    em.hidden = vis.length > 0;
    em.textContent = !host ? 'Pas de liaison avec le dashboard.' : !spots.size ? 'Aucun spot reçu pour l’instant (' + (SRC.state || 'cluster') + ').' : 'Aucun spot avec ces filtres : « Tout remettre » pour tout afficher.';
    if (vis.length > MAX) em.hidden = false, em.textContent = 'Les ' + MAX + ' premiers spots sont affichés (' + vis.length + ' au total) : affinez les filtres.';
  }
  function drawMap(vis) {
    if (F.msz === 0) return;
    groups.clear();
    const xs = []; // spots des programmes avec la position de leur référence : un losange chacun
    for (const s of vis) {
      if (s.la == null) continue;
      if (s.xl) { xs.push(s); continue; }
      const k = s.p || s.la + ',' + s.lo;
      let g = groups.get(k);
      if (!g) groups.set(k, (g = { p: s.p, n: s.n, c: s.c, cq: s.cq, la: s.la, lo: s.lo, list: [], best: '' }));
      g.list.push(s);
      const st = status(s);
      if (st && (!g.best || ST[st][2] > ST[g.best][2])) g.best = st;
    }
    // Pays : un rond par pays (taille selon le nombre de spots, couleur de la bande du dernier spot, anneau = statut)
    const out = [];
    const gs = Array.from(groups.values()).sort((a, b) => b.list.length - a.list.length);
    for (const g of gs) {
      const last = g.list.reduce((a, b) => (b.at > a.at ? b : a));
      const x = X(g.lo), y = Y(g.la), r = 2.3 + Math.min(4.5, Math.sqrt(g.list.length) * 1.1);
      const ring = g.best === 'NEW' || g.best === 'NB' || g.best === 'NM' ? '<circle class="r" r="' + (r + 1.8).toFixed(1) + '" stroke="' + ST[g.best][1] + '"/>' : '';
      out.push('<g class="mk' + (sel === (g.p || '') ? ' sel' : '') + '" data-p="' + esc(g.p || '') + '"' + mkT(x, y) + '>' + ring +
        '<circle class="b" r="' + r.toFixed(1) + '" fill="' + (BCOL[last.b] || BCOL['?']) + '"/>' +
        (g.list.length > 1 ? '<text y="1.9" text-anchor="middle">' + g.list.length + '</text>' : '') + '</g>');
    }
    // Programmes (POTA, SOTA, WWFF…) : un losange à la position de la référence (parc, sommet…), couleur de la bande
    for (const s of xs) {
      const x = X(s.lo), y = Y(s.la), st = status(s);
      const dia = (r) => 'M0 ' + (-r) + 'L' + r + ' 0L0 ' + r + 'L' + (-r) + ' 0Z';
      const ring = st === 'NEW' || st === 'NB' || st === 'NM' ? '<path class="r" d="' + dia(5.4) + '" stroke="' + ST[st][1] + '"/>' : '';
      out.push('<g class="mk xk' + (selSpot === s.key && !sel ? ' sel' : '') + '" data-k="' + esc(s.key) + '"' + mkT(x, y) + '>' + ring + '<path class="b" d="' + dia(3.4) + '" fill="' + (BCOL[s.b] || BCOL['?']) + '"/></g>');
    }
    $('clMk').innerHTML = out.join('');
    // Trajets des spotters vers les stations entendues (chemins ouverts)
    let pd = '';
    if (F.paths) {
      const byBand = {};
      let n = 0;
      for (const s of vis) {
        if (s.la == null || s.dla == null || n >= 400) continue;
        n++;
        (byBand[s.b] || (byBand[s.b] = [])).push(pathD(gc([s.dla, s.dlo], [s.la, s.lo], 24)));
      }
      for (const b in byBand) pd += '<path class="sp" stroke="' + (BCOL[b] || BCOL['?']) + '" d="' + byBand[b].join('') + '"/>';
    }
    $('clPathsG').innerHTML = pd;
    drawSel();
    drawAz(gs, xs);
    drawInfo();
  }
  // ------------------------------------------------------------------ carte azimutale (0.44.79) : centrée sur le locator du TX call en service
  const AZ = { pts: [], world: null, loading: false };
  function drawAz(gs, xs) {
    const w = $('clAzW'), mw = $('clMapW');
    const info = $('clInfo');
    if (!F.az || !window.AzMap) { w.hidden = true; mw.hidden = false; if (info.parentNode !== mw) mw.appendChild(info); return; }
    w.hidden = false; mw.hidden = true; if (info.parentNode !== w) w.appendChild(info); // la fiche du pays reste visible
    if (!AZ.world && !AZ.loading) { AZ.loading = true; AzMap.loadWorld('/img/world-110m.json').then((x) => { AZ.world = x; redraw(); }); }
    const cv = $('clAzCv'), home = SRC.home || { lat: 50.5, lon: 5.5, grid: '' };
    const pts = gs.map((g) => { const last = g.list.reduce((a, b) => (b.at > a.at ? b : a));
      return { lat: g.la, lon: g.lo, color: BCOL[last.b] || BCOL['?'], r: 3.5 + Math.min(6, Math.sqrt(g.list.length) * 1.5), n: g.list.length, p: g.p || '',
        ring: g.best === 'NEW' || g.best === 'NB' || g.best === 'NM' ? ST[g.best][1] : '' }; })
      .concat(xs.map((s) => { const st = status(s); return { lat: s.la, lon: s.lo, color: BCOL[s.b] || BCOL['?'], r: 5, dia: true, k: s.key, ring: st === 'NEW' || st === 'NB' || st === 'NM' ? ST[st][1] : '' }; }));
    const grp = sel ? groups.get(sel) : null, s = selSpot ? spots.get(selSpot) : null;
    const tgt = grp ? { lat: grp.la, lon: grp.lo, label: grp.n || grp.p } : s && s.la != null ? { lat: s.la, lon: s.lo, label: s.call } : null;
    let lg = 'fr'; try { lg = localStorage.getItem('rs_lang') || 'fr'; } catch (e) { /* stockage bloqué */ }
    AzMap.draw(cv, { center: home, target: tgt, points: pts, world: AZ.world, west: /^(en|nl|de)$/.test(lg) ? 'W' : 'O' });
    AZ.pts = pts.map((q) => Object.assign(q, { xy: AzMap.xy(cv, home, q) }));
    let t = 'Centre : ' + (home.grid || '?');
    if (tgt) { const b = AzMap.bearing(home, tgt); t += ' — ' + tgt.label + ' : azimut ' + Math.round(b.az) + '° (long ' + Math.round((b.az + 180) % 360) + '°), ' + Math.round(b.km).toLocaleString('fr-BE') + ' km'; }
    $('clAzInfo').textContent = t;
  }
  $('clAzCv').addEventListener('click', (e) => {
    const cv = $('clAzCv'), r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * cv.width / r.width, y = (e.clientY - r.top) * cv.height / r.height;
    let best = null, bd = 1e9; for (const q of AZ.pts) { const d = Math.hypot(q.xy[0] - x, q.xy[1] - y); if (d < bd) { bd = d; best = q; } }
    if (!best || bd > Math.max(12, best.r + 6)) { if (sel || selSpot) { sel = null; selSpot = null; redraw(); } return; }
    if (best.k) { sel = null; selSpot = best.k; } else { sel = best.p || null; selSpot = null; } redraw();
  });
  function drawSel() {
    const g = $('clSel');
    const grp = sel ? groups.get(sel) : null;
    const s = selSpot ? spots.get(selSpot) : null;
    const to = grp ? [grp.la, grp.lo] : s && s.la != null ? [s.la, s.lo] : null;
    if (!to || !SRC.home) { g.innerHTML = ''; return; }
    g.innerHTML = '<path class="gc" d="' + pathD(gc([SRC.home.lat, SRC.home.lon], to, 64)) + '"/>';
  }
  function drawInfo() {
    const box = $('clInfo');
    const g = sel ? groups.get(sel) : null;
    const xs = !g && selSpot ? spots.get(selSpot) : null;
    if (xs && xs.x) return drawInfoX(xs);
    if (!g) { box.hidden = true; return; }
    const now = Date.now();
    const da = SRC.home ? distAz([SRC.home.lat, SRC.home.lon], [g.la, g.lo]) : null;
    const el = sunEl(g.la, g.lo, now);
    const sunTxt = el > 0 ? 'Jour' : el > -6 ? 'Ligne grise' : 'Nuit';
    const best = g.best ? '<i class="cl-b ' + g.best + '" style="--sc:' + ST[g.best][1] + '">' + esc(ST[g.best][0]) + '</i>' : '—';
    const list = g.list.slice().sort((a, b) => b.at - a.at).slice(0, 30);
    box.innerHTML = '<button type="button" class="x" data-x="1" title="Fermer" aria-label="Fermer">✕</button>' +
      '<h3>' + esc(g.n || '?') + '<small>' + esc(g.p || '') + '</small></h3>' +
      '<dl><dt>Continent</dt><dd>' + esc(g.c || '—') + (g.cq ? ' · zone CQ ' + g.cq : '') + '</dd>' +
      (da ? '<dt>Depuis ' + esc(SRC.home.grid) + '</dt><dd>' + da[0].toLocaleString('fr-BE') + ' km · azimut ' + da[1] + '° (long : ' + ((da[1] + 180) % 360) + '°)</dd>' : '') +
      '<dt>Soleil là-bas</dt><dd>' + sunTxt + '</dd><dt>Carnet</dt><dd>' + best + '</dd></dl>' +
      '<ul>' + list.map((s) => '<li><button type="button" data-k="' + esc(s.key) + '" style="--bc:' + (BCOL[s.b] || BCOL['?']) + '" title="Mettre le TRX sur ' + esc(s.call) + ' : ' + fmtK(s.f) + ' kHz ' + esc(s.m || '') + '"><b>' + esc(s.call) + '</b><span class="f">' + fmtK(s.f) + '</span><span>' + esc(s.m || '') + '</span></button></li>').join('') + '</ul>' +
      '<div class="acts"><button type="button" data-flt="1">Seulement ce pays</button></div>';
    box.hidden = false;
  }
  // Fiche d'un spot de programme (losange) : référence, son nom, distance depuis la station, statut au carnet
  function drawInfoX(s) {
    const box = $('clInfo'), now = Date.now();
    const da = SRC.home && s.la != null ? distAz([SRC.home.lat, SRC.home.lon], [s.la, s.lo]) : null;
    const el = s.la != null ? sunEl(s.la, s.lo, now) : 0;
    const st = status(s), d = new Date(s.at);
    box.innerHTML = '<button type="button" class="x" data-x="1" title="Fermer" aria-label="Fermer">✕</button>' +
      '<h3>' + esc(s.call) + '<small>' + esc(plab(s.prog) + (s.ref ? ' ' + s.ref : '')) + '</small></h3>' +
      '<dl>' + (s.rn ? '<dt>Référence</dt><dd>' + esc(s.rn) + '</dd>' : '') +
      '<dt>Pays</dt><dd>' + esc((s.n || '?') + (s.p ? ' (' + s.p + ')' : '') + (s.c ? ' · ' + s.c : '')) + '</dd>' +
      (da ? '<dt>Depuis ' + esc(SRC.home.grid) + '</dt><dd>' + da[0].toLocaleString('fr-BE') + ' km · azimut ' + da[1] + '° (long : ' + ((da[1] + 180) % 360) + '°)</dd>' : '') +
      '<dt>Soleil là-bas</dt><dd>' + (el > 0 ? 'Jour' : el > -6 ? 'Ligne grise' : 'Nuit') + '</dd>' +
      '<dt>Carnet</dt><dd>' + (st ? '<i class="cl-b ' + st + '" style="--sc:' + ST[st][1] + '">' + esc(ST[st][0]) + '</i>' : '—') + '</dd>' +
      '<dt>Spot</dt><dd>' + p2(d.getUTCHours()) + ':' + p2(d.getUTCMinutes()) + ' UTC · ' + esc(s.de || '—') + ' · via ' + esc(s.src) + '</dd>' +
      (s.cmt ? '<dt>Commentaire</dt><dd>' + esc(s.cmt) + '</dd>' : '') + '</dl>' +
      '<ul><li><button type="button" data-k="' + esc(s.key) + '" style="--bc:' + (BCOL[s.b] || BCOL['?']) + '" title="Mettre le TRX sur ' + esc(s.call) + '"><b>' + esc(s.call) + '</b><span class="f">' + fmtK(s.f) + '</span><span>' + esc(s.m || '') + '</span></button></li></ul>';
    box.hidden = false;
  }
  $('clInfo').addEventListener('click', (e) => {
    if (e.target.closest('[data-x]')) { sel = null; selSpot = null; $('clInfo').hidden = true; redraw(); return; }
    const b = e.target.closest('button[data-k]');
    if (b) return qsy(spots.get(b.dataset.k));
    if (e.target.closest('[data-flt]')) {
      const g = sel ? groups.get(sel) : null;
      if (g && g.p) { F.q = g.p; $('clQ').value = g.p; redraw(); }
    }
  });
  // Survol d'un pays : bulle avec ses spots ; clic : fiche à droite de la carte
  const tip = $('clTip');
  $('clMk').addEventListener('mousemove', (e) => {
    const mk = e.target.closest('.mk');
    const xs = mk && mk.dataset.k ? spots.get(mk.dataset.k) : null;
    const g = mk && !xs ? groups.get(mk.dataset.p) || null : null;
    if (!g && !xs) { tip.hidden = true; return; }
    if (xs) {
      tip.innerHTML = '<b>' + esc(xs.call) + '</b> ' + fmtK(xs.f) + ' ' + esc(xs.m || '') + '<br><b>' + esc(plab(xs.prog) + (xs.ref ? ' ' + xs.ref : '')) + '</b>' +
        (xs.rn ? ' <span class="x">' + esc(xs.rn) + '</span>' : '') + '<br><span class="x">' + esc((xs.n || '') + (xs.c ? ' · ' + xs.c : '')) + '</span>';
    } else {
      const list = g.list.slice().sort((a, b) => b.at - a.at);
      tip.innerHTML = '<b>' + esc(g.n || '?') + '</b> <span class="x">' + esc(g.p || '') + ' · ' + esc(g.c || '') + '</span><br>' +
        list.slice(0, 8).map((s) => '<b>' + esc(s.call) + '</b> ' + fmtK(s.f) + ' ' + esc(s.m || '')).join('<br>') + (list.length > 8 ? '<br><span class="x">… et ' + (list.length - 8) + ' autres</span>' : '');
    }
    const W0 = $('clMapW').getBoundingClientRect();
    tip.hidden = false;
    let x = e.clientX - W0.left + 14, y = e.clientY - W0.top + 12;
    if (x + tip.offsetWidth > W0.width - 4) x = e.clientX - W0.left - tip.offsetWidth - 10;
    if (y + tip.offsetHeight > W0.height - 4) y = Math.max(4, W0.height - tip.offsetHeight - 4);
    tip.style.left = x + 'px'; tip.style.top = y + 'px';
  });
  $('clMk').addEventListener('mouseleave', () => { tip.hidden = true; });
  svg.addEventListener('click', (e) => {
    if (dragMv) return;
    const mk = e.target.closest('.mk');
    if (!mk) { if (sel || selSpot) { sel = null; selSpot = null; redraw(); } return; }
    if (mk.dataset.k) { sel = null; selSpot = mk.dataset.k; tip.hidden = true; redraw(); return; }
    sel = mk.dataset.p || null;
    selSpot = null;
    tip.hidden = true;
    redraw();
  });

  // ------------------------------------------------------------------ tableau : clic = QSY ; survol = pays sur la carte
  $('clTab').querySelector('thead').addEventListener('click', (e) => {
    const th = e.target.closest('th[data-sort]');
    if (!th) return;
    F.sort = th.dataset.sort; save(); redraw();
  });
  $('clBody').addEventListener('click', (e) => {
    const tr = e.target.closest('tr[data-k]');
    if (tr) qsy(spots.get(tr.dataset.k));
  });
  let hl = null;
  $('clBody').addEventListener('mouseover', (e) => {
    const tr = e.target.closest('tr[data-k]');
    const s = tr ? spots.get(tr.dataset.k) : null;
    const p = s ? (s.xl ? 'k:' + s.key : s.p) : null;
    if (p === hl) return;
    hl = p;
    $('clMk').querySelectorAll('.mk.hl').forEach((x) => x.classList.remove('hl'));
    const m = !p ? null : s.xl ? $('clMk').querySelector('.mk[data-k="' + CSS.escape(s.key) + '"]') : $('clMk').querySelector('.mk[data-p="' + CSS.escape(p) + '"]');
    if (m) { m.classList.add('hl'); m.parentNode.appendChild(m); }
  });
  function qsy(s) {
    if (!s) return;
    selSpot = s.key;
    if (sel && s.p) sel = s.p; // fiche d'un pays ouverte : celle du pays de ce spot
    redraw();
    if (!host || !host.qsy) return toast('Pas de liaison avec le dashboard : rouvrez cette page depuis DX Cluster ▾ → 🌍 Carte DX.', 'warn');
    const st = api.state();
    if (!api.iControl()) return toast(s.call + ' ' + fmtK(s.f) + ' kHz : prenez la main pour que le TRX y aille.', 'warn');
    if (st && st.ptt && st.ptt.active) return toast('Réglage bloqué pendant l’émission.', 'warn');
    try { host.qsy(s.f, qsyMode(s.m), s.call); } catch (e) { return toast('Le dashboard ne répond pas.', 'warn'); }
    const tg = host.target ? host.target() : 'A';
    toast(s.call + ' : VFO ' + tg + ' sur ' + fmtK(s.f) + ' kHz' + (qsyMode(s.m) ? ' en ' + s.m : '') + '.', '', 4000);
    SP.last = s;
  }

  // ------------------------------------------------------------------ en-tête : TRX, horloge du filtre « âge »
  setInterval(() => {
    const [k, tg, md] = trxKhz();
    const t = k ? 'VFO ' + tg + '  ' + fmtK(k) + ' kHz' : '—';
    const el = $('clTrx');
    const h = esc(t) + (md ? '<small>' + esc(md) + '</small>' : '');
    if (el.innerHTML !== h) el.innerHTML = h;
    const me = host && host.me ? host.me() : null;
    const tc = (api.state() || {}).txCall;
    $('clSpTxC').textContent = tc ? '(' + String(tc).toUpperCase() + ')' : '';
    if (me && me.call && !SRC.me) { SRC.me = String(me.call).toUpperCase(); $('clSpNote').dataset.me = SRC.me; }
  }, 1000);

  // ------------------------------------------------------------------ envoi d'un spot (cluster du club, sous votre indicatif)
  function drawSpotBox() {
    const ok = SRC.tx && !SRC.spotOff;
    ['clSpCall', 'clSpF', 'clSpCmt', 'clSpTx', 'clSpGo', 'clSpTrx'].forEach((id) => { $(id).disabled = !ok; });
    const n = $('clSpNote');
    n.classList.toggle('warn', !ok);
    n.textContent = SRC.spotOff ? 'Spots coupés sur ce serveur (instance de test).'
      : !SRC.tx ? 'Envoi de spots réservé aux comptes autorisés à émettre.'
        : 'Au cluster du club (op0p.be:8000), sous votre indicatif : visible aussi sur cluster.op0p.be. Un spot toutes les 20 secondes au plus.';
    $('clSpBtn').title = ok ? 'Annoncer une station au DX cluster du club' : n.textContent;
  }
  $('clSpTrx').addEventListener('click', () => { const [k] = trxKhz(); if (k) $('clSpF').value = (Math.round(k * 10) / 10).toFixed(1); });
  $('clSpF').addEventListener('focus', () => { if (!$('clSpF').value) { const [k] = trxKhz(); if (k) $('clSpF').value = (Math.round(k * 10) / 10).toFixed(1); } });
  $('clSpCall').addEventListener('input', () => { const v = $('clSpCall').value.toUpperCase().replace(/[^A-Z0-9/]/g, ''); if (v !== $('clSpCall').value) $('clSpCall').value = v; });
  // Fenêtre « Envoyer un spot » (bouton au-dessus du tableau) : préremplie avec le dernier spot cliqué et la fréquence du TRX
  const SP = { last: null };
  function spShow(on) {
    $('clSpotBox').hidden = !on;
    $('clSpBtn').setAttribute('aria-expanded', String(on));
    if (!on) return;
    const [k] = trxKhz();
    if (!$('clSpCall').value && SP.last && k && Math.abs(SP.last.f - k) < 3) $('clSpCall').value = SP.last.call;
    if (k) $('clSpF').value = (Math.round(k * 10) / 10).toFixed(1);
    setTimeout(() => ($('clSpCall').value ? $('clSpCmt') : $('clSpCall')).focus(), 0);
  }
  $('clSpBtn').addEventListener('click', (e) => { e.stopPropagation(); spShow($('clSpotBox').hidden); });
  $('clSpX').addEventListener('click', () => spShow(false));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('clSpotBox').hidden) spShow(false); });
  document.addEventListener('click', (e) => { if (!$('clSpotBox').hidden && !e.target.closest('#clSpotBox, #clSpBtn')) spShow(false); });
  $('clSpGo').addEventListener('click', () => {
    const call = $('clSpCall').value.trim().toUpperCase();
    const khz = Number(String($('clSpF').value).replace(',', '.').replace(/\s/g, ''));
    const cmt = $('clSpCmt').value.trim();
    if (!/^(?=.*\d)[A-Z0-9/]{3,15}$/.test(call)) { toast('Spot : indicatif du correspondant ?', 'warn'); return $('clSpCall').focus(); }
    if (!(khz >= 1800 && khz <= 450000)) { toast('Spot : fréquence en kHz (ex. 14025.0) ?', 'warn'); return $('clSpF').focus(); }
    api.send({ t: 'cluster_spot', call, khz, cmt, asTx: $('clSpTx').checked });
    $('clSpCall').value = ''; $('clSpCmt').value = '';
    spShow(false);
  });
  $('clSpCmt').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('clSpGo').click(); });

  // ------------------------------------------------------------------ « WA7BNM Contest Calendar » (8 prochains jours)
  // Affiché comme le demandent ses conditions : sous son titre, chaque concours renvoyant à sa fiche sur contestcalendar.com
  const CAL = { list: [], err: '', at: 0, off: false };
  const LOC = { fr: 'fr-BE', en: 'en-GB', nl: 'nl-BE', de: 'de-DE', es: 'es-ES', it: 'it-IT' };
  const loc = () => LOC[(window.RSI18N && window.RSI18N.lang && window.RSI18N.lang()) || 'fr'] || 'fr-BE';
  const hz = (t) => { const d = new Date(t); return p2(d.getUTCHours()) + p2(d.getUTCMinutes()) + 'Z'; };
  const dayKey = (t) => new Date(t).toISOString().slice(0, 10);
  const dayName = (t) => new Date(t).toLocaleDateString(loc(), { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
  const dur = (ms) => { const m = Math.max(1, Math.round(ms / 60000)), h = Math.floor(m / 60); return h ? h + ' h ' + p2(m % 60) : m + ' min'; };
  function drawCal() {
    const box = $('clCal'), el = $('clCalL'), now = Date.now();
    box.hidden = CAL.off;
    if (CAL.off) return;
    const list = CAL.list.filter((c) => c.end > now);
    const item = (c, live) => {
      const multi = c.end - c.start >= 86400000 || dayKey(c.start) !== dayKey(c.end - 1);
      const tm = c.segs.length > 1 && !multi ? c.segs.map((x) => hz(x.s) + '–' + hz(x.e) + (x.note ? ' ' + x.note : '')).join(' · ')
        : multi ? new Date(c.start).toLocaleDateString(loc(), { weekday: 'short', timeZone: 'UTC' }) + ' ' + hz(c.start) + ' → ' + new Date(c.end).toLocaleDateString(loc(), { weekday: 'short', timeZone: 'UTC' }) + ' ' + hz(c.end)
          : hz(c.start) + '–' + hz(c.end);
      return '<a class="cl-ci' + (live ? ' live' : '') + '" href="' + esc(c.link) + '" target="_blank" rel="noopener" title="' + esc(c.t) + ' : sa fiche sur contestcalendar.com">' +
        '<b data-noi18n>' + esc(c.t) + '</b><span class="tm" data-noi18n>' + esc(tm) + '</span>' + (live ? '<span class="lv">en cours · encore ' + dur(c.end - now) + '</span>' : '') + '</a>';
    };
    const live = list.filter((c) => c.start <= now);
    const next = list.filter((c) => c.start > now);
    let h = '';
    if (live.length) h += '<span class="cl-cd live">En ce moment</span>' + live.map((c) => item(c, true)).join('');
    let day = '';
    for (const c of next) {
      const k = dayKey(c.start);
      if (k !== day) { day = k; h += '<span class="cl-cd" data-noi18n>' + esc(dayName(c.start)) + '</span>'; }
      h += item(c, false);
    }
    el.innerHTML = h || '<span class="cl-note">' + (CAL.err ? 'Calendrier injoignable pour l’instant.' : 'Chargement du calendrier…') + '</span>';
    $('clCalN').textContent = CAL.at ? 'Heures en UTC. Calendrier de Bruce Horn, WA7BNM ; un clic : la fiche du concours.' : '';
  }
  setInterval(() => { if (CAL.list.length) drawCal(); }, 60000);
  window.addEventListener('storage', (e) => { if (e.key === 'rs_lang') setTimeout(drawCal, 50); });

  // ------------------------------------------------------------------ légende
  $('clLegend').innerHTML = ['NEW', 'NB', 'NM'].map((k) => '<span><i style="--sc:' + ST[k][1] + '"></i>' + esc(ST[k][0]) + '</span>').join('') +
    '<span><i class="dot" style="--sc:#64748b"></i>Couleur : bande du dernier spot · chiffre : nombre de spots du pays</span>' +
    '<span><i class="dot dia" style="--sc:#4ade80"></i>Programme (POTA, SOTA, WWFF…) : position de la référence</span>' +
    '<span><i class="dot" style="--sc:#ffe600"></i>Station du club</span>' +
    '<span>Molette : zoom · glisser : déplacer · double-clic : vue entière</span>';

  link();
  drawSpotBox();
  redraw();
  window.RSCLUSTER = { spots, F, status, redraw, onMsg }; // essais
})();
