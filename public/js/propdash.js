/*
 * propdash.js — onglet « Propagation » du dashboard (affiché à l'arrivée) : la propagation des ondes, calculée pour un locator (case en haut : le vôtre,
 * ou celui de la station du club par défaut ; gardé dans ce navigateur).
 *  - indices solaires et géomagnétiques (SPW.tiles : SFI, Kp, A, rayons X, Bz, vent solaire, protons, échelles NOAA…) ;
 *  - ionosonde la plus proche du locator (KC2G / GIRO) : foF2, MUF 3 000 km, et pour chaque bande HF : F2 à 3 000 km
 *    (ouverte / limite / fermée), courte distance NVIS (sous foF2), prévision hamqsl jour / nuit au locator ;
 *  - ouvertures entendues près de chez vous : spots du DX cluster des 30 dernières minutes faits par des spotters
 *    à moins de 2 000 km du locator, par bande et par continent du DX ;
 *  - carte : nuit et ligne grise, cercle d'un bond F2 (3 000 km), MUF de toutes les ionosondes ;
 *  - courbes Kp (24 h, 7 jours) et historique du serveur (SFI, taches, MUF max, Kp max, A) ;
 *  - images du jour : Soleil (NASA SDO), absorption D-RAP et aurore (NOAA SWPC).
 * Données : message « prop » (lib/prop.js) et spots enrichis « cl_all » / « cl_add » (abonnement cl_sub tant que
 * l'onglet est affiché). window.RSPROPD = { prop, spots, visible }.
 */
(function () {
  'use strict';
  const S = window.SPW;
  if (!S) return;
  const { esc, fr } = S;
  const $ = (id) => document.getElementById(id);
  const p2 = (n) => String(n).padStart(2, '0');
  const utc = (t) => (t ? p2(new Date(t).getUTCHours()) + ':' + p2(new Date(t).getUTCMinutes()) : '—');
  const root = $('propDash');
  if (!root) return;

  let M = null; // dernier message « prop »
  const SPOTS = new Map(); // « INDICATIF|kHz » → spot enrichi (continent du DX, position du spotter)
  let world = null;
  let grid = '';
  try { grid = (localStorage.getItem('rs.pd.grid') || '').toUpperCase(); } catch (e) { /* */ }
  const GRID_RE = /^[A-R]{2}\d{2}(?:[A-X]{2})?$/i;
  const myGrid = () => (GRID_RE.test(grid) ? grid : (M && M.grid) || '');
  const me = () => S.gridLL(myGrid());

  // ------------------------------------------------------------------ géométrie
  const R = Math.PI / 180;
  function distKm(a, b) {
    const d = Math.acos(Math.min(1, Math.max(-1, Math.sin(a.lat * R) * Math.sin(b.lat * R) + Math.cos(a.lat * R) * Math.cos(b.lat * R) * Math.cos((b.lon - a.lon) * R))));
    return d * 6371;
  }
  function dest(a, brg, km) {
    const d = km / 6371, f1 = a.lat * R, l1 = a.lon * R, t = brg * R;
    const f2 = Math.asin(Math.sin(f1) * Math.cos(d) + Math.cos(f1) * Math.sin(d) * Math.cos(t));
    const l2 = l1 + Math.atan2(Math.sin(t) * Math.sin(d) * Math.cos(f1), Math.cos(d) - Math.sin(f1) * Math.sin(f2));
    return { lat: f2 / R, lon: ((l2 / R + 540) % 360) - 180 };
  }
  const X = (lon) => (lon + 180) * 2, Y = (lat) => (90 - lat) * 2;
  function sun(t) {
    const d = new Date(t), n = (t - Date.UTC(d.getUTCFullYear(), 0, 1)) / 864e5;
    const dec = -23.44 * Math.cos(2 * Math.PI * (n + 10) / 365);
    const h = d.getUTCHours() + d.getUTCMinutes() / 60;
    return [dec, ((-(h - 12) * 15) + 540) % 360 - 180];
  }
  function sunEl(lat, lon, t) {
    const [dec, sl] = sun(t);
    return Math.asin(Math.sin(lat * R) * Math.sin(dec * R) + Math.cos(lat * R) * Math.cos(dec * R) * Math.cos((lon - sl) * R)) / R;
  }

  // ------------------------------------------------------------------ ionosonde la plus proche du locator
  function iono() {
    const L = me(), list = (M && M.rt && M.rt.ionos) || [];
    if (!L || !list.length) return null;
    const now = Date.now();
    const c = list.map((o) => Object.assign({ km: distKm(L, { lat: o.la, lon: o.lo }) }, o)).filter((o) => now - o.t < 2 * 3600e3 && o.km < 2500).sort((a, b) => a.km - b.km);
    return c[0] || null;
  }

  // ------------------------------------------------------------------ bandes
  const BANDS = [['160m', 1.9], ['80m', 3.65], ['60m', 5.36], ['40m', 7.1], ['30m', 10.12], ['20m', 14.2], ['17m', 18.12], ['15m', 21.2], ['12m', 24.94], ['10m', 28.5], ['6m', 50.2]];
  const KHZ = [['160m', 1800, 2000], ['80m', 3500, 4000], ['60m', 5250, 5450], ['40m', 7000, 7300], ['30m', 10100, 10150], ['20m', 14000, 14350], ['17m', 18068, 18168], ['15m', 21000, 21450], ['12m', 24890, 24990], ['10m', 28000, 29700], ['6m', 50000, 54000]];
  const bandOf = (k) => { const b = KHZ.find((x) => k >= x[1] && k <= x[2]); return b ? b[0] : ''; };
  const HQ = { '80m': '80m-40m', '60m': '80m-40m', '40m': '80m-40m', '30m': '30m-20m', '20m': '30m-20m', '17m': '17m-15m', '15m': '17m-15m', '12m': '12m-10m', '10m': '12m-10m' };
  const CONTS = ['EU', 'NA', 'SA', 'AF', 'AS', 'OC', 'AN'];
  const condFr = (v) => ({ Good: ['Bonnes', 'g'], Fair: ['Moyennes', 'o'], Poor: ['Mauvaises', 'r'] }[v] || [v || '—', '']);

  // Spots des 30 dernières minutes faits près du locator (spotter à moins de 2 000 km ; sinon même continent)
  function openings() {
    const L = me(), now = Date.now(), out = {}, myCont = nearCont(L);
    for (const s of SPOTS.values()) {
      if (now - s.at > 30 * 60000 || s.x) continue;
      const b = bandOf(s.f);
      if (!b || !s.c) continue;
      const near = L && s.dla != null ? distKm(L, { lat: s.dla, lon: s.dlo }) < 2000 : (myCont && s.dc === myCont);
      if (!near) continue;
      const k = b + '|' + s.c;
      (out[k] || (out[k] = new Set())).add(s.call);
    }
    return out;
  }
  function nearCont(L) {
    if (!L) return '';
    let best = null;
    for (const s of SPOTS.values()) if (s.dla != null && s.dc) { const d = distKm(L, { lat: s.dla, lon: s.dlo }); if (!best || d < best[0]) best = [d, s.dc]; }
    return best && best[0] < 1500 ? best[1] : '';
  }

  // ------------------------------------------------------------------ courbes (SVG)
  function chart(series, o) {
    const W = 400, H = o.h || 150, Lm = 30, B = 18, T = 6, Rm = 6;
    const xs = series.flatMap((s) => s.pts.map((p) => p[0]));
    if (!xs.length) return '<p class="pd-note">Pas encore de données.</p>';
    const x0 = Math.min(...xs), x1 = Math.max(...xs) || x0 + 1;
    const ymax = o.max || Math.max(1, ...series.flatMap((s) => s.pts.map((p) => p[1] || 0))) * 1.1;
    const Xc = (x) => Lm + (x1 === x0 ? 0 : (x - x0) / (x1 - x0)) * (W - Lm - Rm), Yc = (y) => H - B - (y / ymax) * (H - B - T);
    let g = '';
    for (let i = 0; i <= 4; i++) { const v = ymax * i / 4; g += '<line x1="' + Lm + '" x2="' + (W - Rm) + '" y1="' + Yc(v).toFixed(1) + '" y2="' + Yc(v).toFixed(1) + '" stroke="#1d2733"/><text x="' + (Lm - 4) + '" y="' + (Yc(v) + 3).toFixed(1) + '" text-anchor="end">' + fr(v, ymax < 10 ? 1 : 0) + '</text>'; }
    (o.zones || []).forEach((z) => { g += '<rect x="' + Lm + '" width="' + (W - Lm - Rm) + '" y="' + Yc(z[1]).toFixed(1) + '" height="' + (Yc(z[0]) - Yc(z[1])).toFixed(1) + '" fill="' + z[2] + '" opacity=".08"/>'; });
    const lab = o.xlab || ((x) => new Date(x).toLocaleDateString('fr-BE', { day: '2-digit', month: '2-digit' }));
    for (let i = 0; i <= 5; i++) { const x = x0 + (x1 - x0) * i / 5; g += '<text x="' + Xc(x).toFixed(1) + '" y="' + (H - 4) + '" text-anchor="middle">' + esc(lab(x)) + '</text>'; }
    series.forEach((s) => {
      if (o.bars) {
        const bw = Math.max(2, (W - Lm - Rm) / Math.max(1, s.pts.length) - 2);
        s.pts.forEach((p) => { g += '<rect x="' + (Xc(p[0]) - bw / 2).toFixed(1) + '" y="' + Yc(p[1]).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.max(0, H - B - Yc(p[1])).toFixed(1) + '" rx="1.5" fill="' + (s.col ? s.col(p[1]) : s.c) + '"><title>' + esc(s.n + ' ' + lab(p[0]) + ' : ' + fr(p[1], 1)) + '</title></rect>'; });
      } else {
        const pts = s.pts.filter((p) => p[1] != null);
        g += '<polyline fill="none" stroke="' + s.c + '" stroke-width="2" points="' + pts.map((p) => Xc(p[0]).toFixed(1) + ',' + Yc(p[1]).toFixed(1)).join(' ') + '"/>';
      }
    });
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" class="pd-ch" role="img" aria-label="' + esc(o.label || '') + '">' + g + '</svg>' +
      (series.length > 1 ? '<div class="pd-leg">' + series.map((s) => '<span><i style="background:' + s.c + '"></i>' + esc(s.n) + '</span>').join('') + '</div>' : '');
  }
  const kpCol = (k) => (k < 3 ? '#3ecf6e' : k < 5 ? '#f2a33a' : '#ff5c5c');
  const mufCol = (f) => (f == null ? '#64748b' : f < 7 ? '#ff5c5c' : f < 14 ? '#f2a33a' : f < 21 ? '#f2cf4a' : f < 28 ? '#3ecf6e' : '#00d4ff');

  // ------------------------------------------------------------------ carte
  function mapSvg() {
    const L = me(), now = Date.now();
    let s = '<svg viewBox="0 24 720 276" class="pd-map" role="img" aria-label="Carte : nuit, ligne grise, MUF des ionosondes">' +
      '<rect x="0" y="0" width="720" height="360" fill="#0a1420"/>';
    let g = '';
    for (let lo = -150; lo <= 150; lo += 30) g += 'M' + X(lo) + ' 0V360';
    for (let la = -60; la <= 60; la += 30) g += 'M0 ' + Y(la) + 'H720';
    s += '<path d="' + g + '" fill="none" stroke="#132131" stroke-width=".4"/>';
    if (world) s += '<path d="' + world.land + '" fill="#1a2838" stroke="#2c4058" stroke-width=".45"/><path d="' + world.borders + '" fill="none" stroke="#2a3e56" stroke-width=".35"/>';
    // Nuit et ligne grise
    const [dec, sl] = sun(now), td = Math.tan(dec * R) || 1e-6, pts = [];
    for (let lo = -180; lo <= 180; lo += 2) pts.push(X(lo).toFixed(1) + ' ' + Y(Math.atan(-Math.cos((lo - sl) * R) / td) / R).toFixed(1));
    const edge = dec > 0 ? 360 : 0;
    s += '<path d="M0 ' + edge + 'L' + pts.join('L') + 'L720 ' + edge + 'Z" fill="#000" opacity=".4"/>' +
      '<path d="M' + pts.join('L') + '" fill="none" stroke="#000" opacity=".16" stroke-width="12"/><path d="M' + pts.join('L') + '" fill="none" stroke="#f2cf4a" opacity=".4" stroke-width=".6" stroke-dasharray="2 2"/>';
    // Un bond F2 (3 000 km) et deux bonds (6 000 km) autour du locator
    if (L) {
      for (const km of [3000, 6000]) {
        let d = '', px = null;
        for (let b = 0; b <= 360; b += 4) {
          const p = dest(L, b, km), x = X(p.lon), y = Y(p.lat);
          d += (px === null || Math.abs(x - px) > 300 ? 'M' : 'L') + x.toFixed(1) + ' ' + y.toFixed(1);
          px = x;
        }
        s += '<path d="' + d + '" fill="none" stroke="#00d4ff" stroke-width=".8" stroke-dasharray="' + (km === 3000 ? '3 2' : '1 3') + '" opacity=".75"/>';
      }
    }
    // Ionosondes : MUF 3 000 km
    const io = (M && M.rt && M.rt.ionos) || [], best = iono();
    for (const o of io) {
      const x = X(o.lo), y = Y(o.la), c = mufCol(o.muf), age = Math.round((now - o.t) / 60000);
      s += '<g><circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (best && best.c === o.c ? 5 : 3.6) + '" fill="' + c + '" stroke="' + (best && best.c === o.c ? '#fff' : '#0a1420') + '" stroke-width="' + (best && best.c === o.c ? 1.2 : .6) + '"/>' +
        '<text x="' + (x + 5.5).toFixed(1) + '" y="' + (y + 2.8).toFixed(1) + '" class="pd-mt">' + fr(o.muf, 0) + '</text>' +
        '<title>' + esc(o.n + ' (' + o.c + ') : MUF 3 000 km ' + fr(o.muf, 1) + ' MHz' + (o.f2 != null ? ', foF2 ' + fr(o.f2, 1) + ' MHz' : '') + ' — il y a ' + age + ' min') + '</title></g>';
    }
    // Le locator
    if (L) {
      const x = X(L.lon), y = Y(L.lat);
      let d = '';
      for (let i = 0; i < 10; i++) { const a = Math.PI / 5 * i - Math.PI / 2, rr = i % 2 ? 2 : 4.6; d += (i ? 'L' : 'M') + (x + rr * Math.cos(a)).toFixed(1) + ' ' + (y + rr * Math.sin(a)).toFixed(1); }
      s += '<path d="' + d + 'Z" fill="#ffe600" stroke="#0a1420" stroke-width=".8"><title>' + esc(myGrid()) + '</title></path>';
    }
    return s + '</svg>';
  }

  // ------------------------------------------------------------------ prévision de trajet, VHF, Lune, étoiles filantes (propcalc.js)
  const PC = window.RSPROPCALC;
  // Destinations rapides : un locator typique de chaque région (un préfixe seul donnerait le centre du pays)
  const QUICK = [['W1', 'FN42', 'Nouvelle-Angleterre (Boston)'], ['W6', 'CM97', 'Californie'], ['PY', 'GG66', 'Brésil (São Paulo)'], ['ZS', 'KG33', 'Afrique du Sud (Johannesburg)'],
    ['JA', 'PM95', 'Japon (Tokyo)'], ['VK', 'QF22', 'Australie (Melbourne)'], ['ZL', 'RF80', 'Nouvelle-Zélande'], ['UA9', 'NO14', 'Sibérie (Novossibirsk)']];
  const TO = { q: '', p: null, n: '', err: false };
  try { TO.q = localStorage.getItem('rs.pd.to') || ''; } catch (e) { /* */ }
  const askWhere = (q) => { try { if (window.RSHOST) window.RSHOST.api.send({ t: 'pd_where', q }); } catch (e) { /* */ } };
  const PBANDS = [['80m', 3.65], ['40m', 7.1], ['30m', 10.12], ['20m', 14.2], ['17m', 18.12], ['15m', 21.2], ['12m', 24.94], ['10m', 28.5], ['6m', 50.2]];
  let LASTPATH = null; // dernier calcul de « Prévision de trajet HF » (pour les barres « Prévision vers le DX »)
  function drawPath() {
    const el = $('pdPath'), L = me();
    LASTPATH = null;
    if (!el || !PC) return;
    if (TO.q && TO.err) { el.innerHTML = '<p class="pd-note warn">« ' + esc(TO.q) + ' » : ni locator ni indicatif connu.</p>'; return; }
    if (!TO.p || !L) return;
    const ssn = M && M.data && M.data.ssn != null ? M.data.ssn : 80;
    const r = PC.path(L, TO.p, { ssn, ionos: (M && M.rt && M.rt.ionos) || [], now: Date.now() });
    LASTPATH = r;
    const nowH = new Date().getUTCHours();
    const ymax = Math.max(32, ...r.hours.map((h) => h.muf)) * 1.05;
    const W = 720, H = 180, Lm = 34, B = 18, T = 6, Rm = 40;
    const Xh = (h) => Lm + (h / 23) * (W - Lm - Rm), Yf = (f) => H - B - (f / ymax) * (H - B - T);
    let g = '';
    for (const [b, f] of PBANDS) if (f < ymax) g += '<line x1="' + Lm + '" x2="' + (W - Rm) + '" y1="' + Yf(f).toFixed(1) + '" y2="' + Yf(f).toFixed(1) + '" stroke="#2b3b4e" stroke-dasharray="2 3"/><text x="' + (W - Rm + 4) + '" y="' + (Yf(f) + 3).toFixed(1) + '">' + b + '</text>';
    for (let h = 0; h <= 23; h += 3) g += '<text x="' + Xh(h).toFixed(1) + '" y="' + (H - 4) + '" text-anchor="middle">' + p2(h) + '</text>';
    for (let v = 0; v <= ymax; v += 10) g += '<text x="' + (Lm - 4) + '" y="' + (Yf(v) + 3).toFixed(1) + '" text-anchor="end">' + v + '</text>';
    g += '<rect x="' + (Xh(nowH) - 4).toFixed(1) + '" y="' + T + '" width="8" height="' + (H - B - T) + '" fill="#ffe600" opacity=".12"/>';
    const line = (k, c, dash) => '<polyline fill="none" stroke="' + c + '" stroke-width="2"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + ' points="' + r.hours.map((h) => Xh(h.h).toFixed(1) + ',' + Yf(h[k]).toFixed(1)).join(' ') + '"/>';
    g += line('muf', '#3ecf6e') + line('fot', '#00d4ff', '5 3') + line('luf', '#ff5c5c');
    // Grille des bandes : vert = entre LUF et FOT (conseillée), orange = entre FOT et MUF, ou juste sous la LUF
    let grid = '<table class="pd-hg"><colgroup><col class="b"></colgroup><thead><tr><th></th>' + r.hours.map((h) => '<th' + (h.h === nowH ? ' class="now"' : '') + '>' + p2(h.h) + '</th>').join('') + '</tr></thead><tbody>';
    for (const [b, f] of PBANDS) {
      grid += '<tr><td class="b">' + b + '</td>' + r.hours.map((h) => {
        const c = f <= h.fot && f >= h.luf ? 'g' : (f <= h.muf && f > h.fot) || (f < h.luf && f >= h.luf * 0.7 && f <= h.fot) ? 'o' : '';
        return '<td class="' + c + (h.h === nowH ? ' now' : '') + '" title="' + b + ' à ' + p2(h.h) + ' h UTC : MUF ' + fr(h.muf, 1) + ' · FOT ' + fr(h.fot, 1) + ' · LUF ' + fr(h.luf, 1) + ' MHz"></td>';
      }).join('') + '</tr>';
    }
    grid += '</tbody></table>';
    const cal = r.cal.filter((c) => c.src).map((c) => c.src.n);
    el.innerHTML = '<p class="pd-pi"><b>' + esc(myGrid()) + ' → <span>' + esc(TO.n || TO.q) + '</span>' + esc(TO.x || '') + '</b> · ' + r.D.toLocaleString('fr-BE') + ' km · azimut <b>' + r.az + '°</b> (long : ' + r.lp + '°) · ' + r.hops + ' bond' + (r.hops > 1 ? 's' : '') + ' F2 · soleil ici ↑ ' + utc(r.sunA.rise) + ' ↓ ' + utc(r.sunA.set) + ', là-bas ↑ ' + utc(r.sunB.rise) + ' ↓ ' + utc(r.sunB.set) + ' UTC</p>' +
      '<div class="pd-pw"><svg viewBox="0 0 ' + W + ' ' + H + '" class="pd-ch" role="img" aria-label="MUF, FOT et LUF du trajet heure par heure">' + g + '</svg>' + grid + '</div>' +
      '<div class="pd-leg"><span><i style="background:#3ecf6e"></i>MUF</span><span><i style="background:#00d4ff"></i>FOT (85 % de la MUF)</span><span><i style="background:#ff5c5c"></i>LUF estimée</span><span><i style="background:#2fae5f;height:9px;width:9px;border-radius:2px"></i>bande conseillée</span><span><i style="background:#b9832c;height:9px;width:9px;border-radius:2px"></i>possible</span></div>' +
      '<p class="pd-note">Estimation : nombre de taches ' + fr(ssn) + (cal.length ? ', calée sur l’ionosonde de ' + esc(cal.join(' / ')) : ', sans ionosonde proche des points de réflexion') + '. Heures UTC d’aujourd’hui ; la colonne jaune est l’heure actuelle.</p>';
  }
  // ------------------------------------------------------------------ barres « Bandes depuis JO20 »
  // Maintenant : spots réels (DX cluster, skimmers compris) des 15 dernières minutes entre votre région (moins de 2 000 km)
  // et le reste du monde, dans les deux sens. Prévision vers le DX : MUF / FOT / LUF du trajet choisi, à l'heure actuelle.
  let bMode = 'now';
  try { if (localStorage.getItem('rs.pd.bmode') === 'dx') bMode = 'dx'; } catch (e) { /* */ }
  function barsNow(L) {
    const now = Date.now(), per = {};
    for (const s of SPOTS.values()) {
      if (now - s.at > 15 * 60000 || s.x) continue;
      const b = bandOf(s.f);
      if (!b || s.dla == null || s.la == null) continue;
      const sp = { lat: s.dla, lon: s.dlo }, dx = { lat: s.la, lon: s.lo };
      const dSp = distKm(L, sp), dDx = distKm(L, dx);
      let other = null, cont = '';
      if (dSp < 2000) { other = s.call; cont = s.c; }          // entendu près de chez vous
      else if (dDx < 2000) { other = s.de; cont = s.dc; }      // une station de chez vous entendue au loin
      if (!other) continue;
      const o = per[b] || (per[b] = { calls: new Set(), conts: new Set(), km: 0 });
      o.calls.add(other);
      if (cont) o.conts.add(cont);
      o.km = Math.max(o.km, distKm(sp, dx));
    }
    return BANDS.map(([b]) => {
      const o = per[b], n = o ? o.calls.size : 0;
      if (!n) return { b, v: 0.03, l: 'Silence', c: 'x', t: b + ' : aucun spot ces 15 dernières minutes' };
      const nc = o.conts.size, km = Math.round(o.km);
      const [l, c] = nc >= 3 && km >= 6000 ? ['Large', 'c'] : km >= 3000 && (n >= 2 || nc >= 2) ? ['Ouverte', 'c'] : n >= 3 ? ['Moyenne', 'y'] : ['Faible', 'y'];
      const v = Math.min(1, 0.12 + 0.55 * Math.min(1, Math.log(1 + n) / Math.log(31)) + 0.33 * Math.min(1, km / 10000));
      return { b, v, l, c, t: b + ' : ' + n + ' station' + (n > 1 ? 's' : '') + ', ' + nc + ' continent' + (nc > 1 ? 's' : '') + ' (' + Array.from(o.conts).join(', ') + '), jusqu’à ' + km.toLocaleString('fr-BE') + ' km' };
    });
  }
  function barsDx() {
    const h = LASTPATH && LASTPATH.hours[new Date().getUTCHours()];
    if (!h) return null;
    return BANDS.map(([b, f]) => {
      const t = b + ' : MUF ' + fr(h.muf, 1) + ' · FOT ' + fr(h.fot, 1) + ' · LUF ' + fr(h.luf, 1) + ' MHz';
      if (f > h.muf) return { b, v: 0.03, l: 'Fermée', c: 'x', t };
      if (f > h.fot) return { b, v: 0.4, l: 'Possible', c: 'y', t };
      if (f >= h.luf) { const v = 0.55 + 0.45 * (h.fot > h.luf ? (f - h.luf) / (h.fot - h.luf) : 1); return { b, v, l: v >= 0.85 ? 'Excellente' : 'Bonne', c: 'c', t }; }
      if (f >= h.luf * 0.7) return { b, v: 0.2, l: 'Faible', c: 'y', t };
      return { b, v: 0.03, l: 'Fermée', c: 'x', t };
    });
  }
  function drawBars() {
    const el = $('pdBars'), nt = $('pdBBn'), L = me();
    if (!el) return;
    $('pdBBg').textContent = myGrid().slice(0, 4) || '—';
    root.querySelectorAll('#pdBBm [data-m]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.m === bMode)));
    if (!L) { el.innerHTML = ''; nt.textContent = 'Locator ?'; drawMini(null); return; }
    const rows = bMode === 'dx' ? barsDx() : barsNow(L);
    drawMini(rows || barsNow(L), rows ? bMode : 'now');
    if (!rows) {
      el.innerHTML = '';
      nt.innerHTML = 'Choisissez une destination dans « Prévision de trajet HF » (case VERS ou un bouton W1, JA, VK…).';
      return;
    }
    el.innerHTML = rows.map((x) => '<div class="bc ' + x.c + '" title="' + esc(x.t) + '"><div class="tr"><div class="fi" style="height:' + Math.round(x.v * 100) + '%"></div></div>' +
      '<b class="n">' + x.b.replace(/m$/, '') + '</b><span class="l">' + esc(x.l) + '</span></div>').join('');
    nt.innerHTML = bMode === 'dx'
      ? 'Prévision pour ' + new Date().getUTCHours() + ' h UTC vers <b>' + esc(TO.n || TO.q) + '</b> : estimation d’après la MUF du trajet (voir « Prévision de trajet HF »)'
      : 'D’après les spots réels du DX cluster (skimmers compris) des 15 dernières minutes, à moins de 2 000 km de <b>' + esc(myGrid()) + '</b> · <span>mis à jour ' + utc(Date.now()) + ' UTC</span>';
  }
  // Bandeau du dashboard (à droite de STEP / BANDES, à la place des indices) : les mêmes barres, en petit ;
  // place étroite (écran moins large) : sans les mots, puis sans l'en-tête
  function fitMini() {
    const el = $('spw');
    if (!el || el.hidden) return;
    const w = el.clientWidth;
    el.classList.toggle('spb-s', w < 640);
    el.classList.toggle('spb-xs', w < 380);
  }
  if (window.ResizeObserver && $('spw')) new ResizeObserver(fitMini).observe($('spw'));
  function drawMini(rows, mode) {
    const el = $('spw');
    if (!el) return;
    el.classList.add('spw-bands');
    if (!rows) { el.hidden = true; return; }
    const g = myGrid().slice(0, 4);
    el.innerHTML = '<div class="spb-h"><span>Bandes</span><b>' + esc(g) + '</b><small>' + (mode === 'dx' ? 'prévision DX' : 'maintenant') + '</small></div>' +
      rows.map((x) => '<div class="spb-c ' + x.c + '" title="' + esc(x.t) + '"><div class="tr"><div class="fi" style="height:' + Math.round(x.v * 100) + '%"></div></div><b>' + x.b.replace(/m$/, '') + '</b><span>' + esc(x.l) + '</span></div>').join('');
    fitMini();
    el.title = 'Bandes depuis ' + g + (mode === 'dx' ? ' : prévision vers ' + (TO.n || TO.q) : ' : spots des 15 dernières minutes') + ' — clic : onglet Propagation';
    el.hidden = false;
  }
  const VB = [['6m', 50000, 54000], ['4m', 70000, 71000], ['2m', 144000, 148000], ['70cm', 430000, 440000], ['23cm', 1240000, 1300000]];
  function drawVhf() {
    const el = $('pdVhfNear'), L = me(), now = Date.now();
    if (!el || !PC) return;
    if (!L) { el.innerHTML = '<p class="pd-note">Locator ?</p>'; return; }
    const rows = [], cnt = {};
    for (const s of SPOTS.values()) {
      if (now - s.at > 60 * 60000) continue;
      const vb = VB.find((b) => s.f >= b[1] && s.f <= b[2]);
      if (!vb) continue;
      const v = PC.vhfInfo(s.cmt);
      const de = v.de ? PC.gridLL(v.de) : s.dla != null ? { lat: s.dla, lon: s.dlo } : null;
      const dx = v.dx ? PC.gridLL(v.dx) : s.la != null ? { lat: s.la, lon: s.lo } : null;
      if (!((de && PC.dist(L, de) < 1200) || (dx && PC.dist(L, dx) < 1200))) continue;
      const km = de && dx ? Math.round(PC.dist(de, dx)) : null;
      const how = v.how || (km == null ? '' : vb[0] === '6m' || vb[0] === '4m' ? (km > 500 && km < 2400 ? 'ES ?' : km >= 2400 ? 'F2 / ES ?' : '') : km > 700 ? 'TROPO ?' : '');
      cnt[vb[0]] = (cnt[vb[0]] || 0) + 1;
      rows.push({ s, b: vb[0], km, how, de: v.de, dx: v.dx });
    }
    rows.sort((a, b) => b.s.at - a.s.at);
    el.innerHTML = '<div class="pd-vc">' + VB.map((b) => '<span class="pd-s ' + (cnt[b[0]] ? 'g' : '') + '"><b>' + b[0] + '</b> ' + (cnt[b[0]] || 0) + '</span>').join('') + '</div>' +
      (rows.length ? '<table class="pd-vt pd-vl"><thead><tr><th>UTC</th><th>Bande</th><th>DX</th><th>Spotter</th><th>Distance</th><th>Mode</th><th>Commentaire</th></tr></thead><tbody>' +
        rows.slice(0, 12).map((x) => '<tr><td>' + utc(x.s.at) + '</td><td><b>' + x.b + '</b></td><td><b>' + esc(x.s.call) + '</b>' + (x.dx ? ' <small>' + esc(x.dx) + '</small>' : '') + '</td><td>' + esc(x.s.de) + (x.de ? ' <small>' + esc(x.de) + '</small>' : '') + '</td>' +
          '<td>' + (x.km != null ? x.km.toLocaleString('fr-BE') + ' km' : '—') + '</td><td>' + esc(x.how || '—') + '</td><td class="cm">' + esc(x.s.cmt) + '</td></tr>').join('') + '</tbody></table>'
        : '<p class="pd-note">Aucun spot VHF / UHF près de chez vous dans la dernière heure.</p>');
  }
  function drawMoon() {
    const el = $('pdMoon'), L = me();
    if (!el || !PC || !L) return;
    const m = PC.moon(L, Date.now()), ref = 356500; // périgée moyen
    el.innerHTML = '<table class="pd-vt"><tr><td><b>Position</b></td><td>' + (m.alt > 0 ? '<span class="pd-s g">Visible</span> ' : '<span class="pd-s">Sous l’horizon</span> ') + 'azimut ' + Math.round(m.az) + '° · hauteur ' + fr(m.alt, 1) + '°</td></tr>' +
      '<tr><td><b>Lever / coucher</b></td><td>↑ ' + utc(m.rise) + ' · ↓ ' + utc(m.set) + ' UTC</td></tr>' +
      '<tr><td><b>Phase</b></td><td>' + Math.round(m.illum * 100) + ' % éclairée, ' + (m.waxing ? 'croissante' : 'décroissante') + '</td></tr>' +
      '<tr><td><b>Distance</b></td><td>' + m.km.toLocaleString('fr-BE') + ' km · déclinaison ' + fr(m.dec, 1) + '°</td></tr>' +
      '<tr><td><b>Pertes EME</b></td><td>' + [144, 432, 1296].map((f) => f + ' MHz : ' + fr(PC.emeLoss(f, m.km), 1) + ' dB').join('<br>') + '</td></tr>' +
      '<tr><td><b>Par rapport au périgée</b></td><td>+' + fr(PC.emeLoss(144, m.km) - PC.emeLoss(144, ref), 1) + ' dB</td></tr></table>';
  }
  function drawMeteors() {
    const el = $('pdMet');
    if (!el || !PC) return;
    const now = Date.now();
    el.innerHTML = '<table class="pd-vt">' + PC.showers(now).map((x) => {
      const dd = Math.round((x.peak - now) / 864e5);
      return '<tr><td><b>' + esc(x.name) + '</b>' + (x.active ? ' <span class="pd-s g">actif</span>' : '') + '</td><td>pic ' + p2(new Date(x.peak).getUTCDate()) + '/' + p2(new Date(x.peak).getUTCMonth() + 1) +
        (dd > 0 ? ' (dans ' + dd + ' j)' : dd === 0 ? ' (aujourd’hui)' : '') + '</td><td>ZHR ' + x.zhr + '</td></tr>';
    }).join('') + '</table><p class="pd-note">Meilleur après minuit, le matin, et près du pic ; en MSK144 sur 6 m et 2 m. Hors essaim : météores sporadiques, surtout le matin.</p>';
  }

  // ------------------------------------------------------------------ rendu
  let built = false;
  function build() {
    if (built) return;
    built = true;
    root.innerHTML =
      '<div class="pd-top">' +
      '<label class="pd-loc" title="Votre locator (QTH) : le soleil, l’ionosonde la plus proche, les bandes ouvertes et les ouvertures entendues sont calculés pour cet endroit. Vide : la station du club.">' +
      '<span>Locator</span><input id="pdGrid" maxlength="6" spellcheck="false" autocomplete="off" placeholder="JO20SM"></label>' +
      '<span class="pd-where" id="pdWhere"></span><span class="pd-sp"></span><span class="pd-upd" id="pdUpd"></span>' +
      '<a class="pd-lnk" href="/prop" target="_blank" rel="noopener">Page Propagation ↗</a></div>' +
      '<div class="pd-grid">' +
      '<section class="pd-c pd-tiles" id="pdTiles"></section>' +
      '<section class="pd-c pd-w2 pd-bb"><div class="pd-bbh"><h3>Bandes depuis <b id="pdBBg"></b></h3><span class="pd-seg" id="pdBBm"><button type="button" data-m="now" title="Les spots réels des 15 dernières minutes autour de votre locator">Maintenant</button><button type="button" data-m="dx" title="La prévision de trajet vers la destination choisie plus bas (case VERS), pour l’heure actuelle">Prévision vers le DX</button></span></div>' +
      '<div class="pd-bars" id="pdBars"></div><p class="pd-note" id="pdBBn"></p></section>' +
      '<section class="pd-c pd-w2"><h3>Bandes HF depuis votre locator</h3><div id="pdBands"></div></section>' +
      '<section class="pd-c pd-w2"><h3>Carte : nuit, ligne grise, MUF des ionosondes <small>MHz, bond de 3 000 km</small></h3><div id="pdMap"></div><div class="pd-leg" id="pdMapLeg"></div></section>' +
      '<section class="pd-c pd-w2"><h3>Prévision de trajet HF <small>heure par heure, depuis votre locator</small></h3>' +
      '<div class="pd-to"><label class="pd-loc"><span>Vers</span><input id="pdTo" maxlength="12" spellcheck="false" autocomplete="off" placeholder="Locator, indicatif ou préfixe"></label>' +
      '<span class="pd-qk" id="pdQk">' + QUICK.map((q) => '<button type="button" data-q="' + q[1] + '" title="' + esc(q[2] + ' : ' + q[1]) + '">' + q[0] + '</button>').join('') + '</span></div>' +
      '<div id="pdPath"><p class="pd-note">Tapez un locator (FN42, PM95…), un indicatif ou un préfixe (W, VK, ZS…) : la MUF du trajet et les bandes qui passent, pour chaque heure UTC d’aujourd’hui.</p></div></section>' +
      '<section class="pd-c pd-w2"><h3>VHF près de chez vous <small>spots de la dernière heure, à moins de 1 200 km</small></h3><div id="pdVhfNear"></div>' +
      '<p class="pd-note">Ailleurs : <a href="https://www.dxinfocentre.com/tropo_eur.html" target="_blank" rel="noopener">prévision tropo de William Hepburn ↗</a> · <a href="https://www.dxmaps.com/spots/mapg.php?Lan=F&Frec=50&ML=M&Map=EU" target="_blank" rel="noopener">carte des liaisons DXMaps (EA6VQ) ↗</a></p></section>' +
      '<section class="pd-c"><h3>Lune <small>EME, depuis votre locator</small></h3><div id="pdMoon"></div></section>' +
      '<section class="pd-c"><h3>Étoiles filantes <small>meteor scatter</small></h3><div id="pdMet"></div></section>' +
      '<section class="pd-c"><h3>Kp, les dernières heures</h3><div id="pdKp"></div></section>' +
      '<section class="pd-c"><h3>Kp sur 7 jours</h3><div id="pdKp7"></div></section>' +
      '<section class="pd-c"><h3>Flux solaire et taches <small>par jour</small></h3><div id="pdSfi"></div></section>' +
      '<section class="pd-c"><h3>MUF max, Kp max, indice A <small>par jour</small></h3><div id="pdHist"></div></section>' +
      '<section class="pd-c"><h3>VHF et ionosphère</h3><div id="pdVhf"></div></section>' +
      '<section class="pd-c pd-img"><h3>Soleil <small>NASA SDO, 193 Å</small></h3><a href="https://sdo.gsfc.nasa.gov/data/" target="_blank" rel="noopener"><img alt="Le Soleil vu par SDO (193 Å)" referrerpolicy="no-referrer" data-src="https://sdo.gsfc.nasa.gov/assets/img/latest/latest_512_0193.jpg"></a></section>' +
      '<section class="pd-c pd-img"><h3>Taches solaires <small>NASA SDO, HMI</small></h3><a href="https://sdo.gsfc.nasa.gov/data/" target="_blank" rel="noopener"><img alt="Le Soleil en lumière visible (SDO HMI)" referrerpolicy="no-referrer" data-src="https://sdo.gsfc.nasa.gov/assets/img/latest/latest_512_HMIIC.jpg"></a></section>' +
      '<section class="pd-c pd-img"><h3>Absorption HF (D-RAP) <small>NOAA SWPC</small></h3><a href="https://www.swpc.noaa.gov/products/d-region-absorption-predictions-d-rap" target="_blank" rel="noopener"><img alt="Absorption de la couche D (D-RAP)" referrerpolicy="no-referrer" data-src="https://services.swpc.noaa.gov/images/animations/d-rap/global/d-rap/latest.png"></a></section>' +
      '<section class="pd-c pd-img"><h3>Aurore (hémisphère nord) <small>NOAA SWPC</small></h3><a href="https://www.swpc.noaa.gov/products/aurora-30-minute-forecast" target="_blank" rel="noopener"><img alt="Prévision d’aurore, hémisphère nord" referrerpolicy="no-referrer" data-src="https://services.swpc.noaa.gov/images/aurora-forecast-northern-hemisphere.jpg"></a></section>' +
      '</div>' +
      '<p class="pd-src">Sources : <a href="https://www.swpc.noaa.gov/" target="_blank" rel="noopener">NOAA SWPC</a> (Kp, vent solaire, Bz, rayons X, protons, D-RAP, aurore) · ' +
      '<a href="https://prop.kc2g.com/" target="_blank" rel="noopener">KC2G</a> / GIRO (ionosondes : foF2, MUF 3 000 km) · <a href="https://www.hamqsl.com/solar.html" target="_blank" rel="noopener">N0NBH hamqsl.com</a> (SFI, taches, A, conditions) · ' +
      '<a href="https://sdo.gsfc.nasa.gov/" target="_blank" rel="noopener">NASA SDO</a> · spots du DX cluster · fond de carte Natural Earth. Les colonnes « F2 » et « NVIS » sont une estimation simple d’après l’ionosonde la plus proche.</p>';
    const inp = $('pdGrid');
    inp.value = grid;
    inp.addEventListener('input', () => {
      const v = inp.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
      if (v !== inp.value) inp.value = v;
      inp.classList.toggle('bad', !!v && !GRID_RE.test(v));
      if (!v || GRID_RE.test(v)) { grid = v; try { localStorage.setItem('rs.pd.grid', v); } catch (e) { /* */ } draw(); }
    });
    $('pdBBm').addEventListener('click', (e) => {
      const b = e.target.closest('[data-m]');
      if (!b) return;
      bMode = b.dataset.m;
      try { localStorage.setItem('rs.pd.bmode', bMode); } catch (x) { /* */ }
      drawBars();
    });
    const to = $('pdTo');
    to.value = TO.q;
    let tt = 0;
    const setTo = (q) => {
      TO.q = q; TO.p = null; TO.n = ''; TO.x = ''; TO.err = false; LASTPATH = null;
      if (bMode === 'dx') drawBars();
      try { localStorage.setItem('rs.pd.to', q); } catch (e) { /* */ }
      if (q) askWhere(q); else $('pdPath').innerHTML = '';
    };
    to.addEventListener('input', () => {
      const v = to.value.toUpperCase().replace(/[^A-Z0-9/]/g, '').slice(0, 12);
      if (v !== to.value) to.value = v;
      clearTimeout(tt); tt = setTimeout(() => setTo(v), 500);
    });
    $('pdQk').addEventListener('click', (e) => { const b = e.target.closest('[data-q]'); if (b) { to.value = b.dataset.q; setTo(b.dataset.q); } });
    if (TO.q) setTimeout(() => askWhere(TO.q), 500);
    root.querySelectorAll('img[data-src]').forEach((im) => {
      im.addEventListener('error', () => { im.closest('.pd-img').classList.add('off'); });
      im.addEventListener('load', () => { im.closest('.pd-img').classList.remove('off'); });
    });
    loadImgs();
    // Cadres en « mur de briques » : chaque cadre prend la hauteur de son contenu, les trous sont comblés
    if (window.ResizeObserver) {
      const ro = new ResizeObserver(() => { if (!packF) packF = requestAnimationFrame(pack); });
      ro.observe(root);
      root.querySelectorAll('.pd-grid > .pd-c').forEach((c) => ro.observe(c));
    }
    fetch('/img/world-110m.json', { cache: 'force-cache' }).then((r) => r.json()).then((w) => { world = w; draw(); }).catch(() => {});
  }
  let packF = 0;
  function pack() {
    packF = 0;
    const gr = root.querySelector('.pd-grid');
    if (!gr || !gr.offsetParent) return;
    const cs = getComputedStyle(gr), row = parseFloat(cs.gridAutoRows) || 4, gap = 8;
    const cols = cs.gridTemplateColumns.split(' ').filter(Boolean).length;
    gr.querySelectorAll(':scope > .pd-c').forEach((c) => {
      if (c.classList.contains('pd-w2')) { const gc = cols >= 2 ? 'span 2' : 'auto'; if (c.style.gridColumn !== gc) c.style.gridColumn = gc; }
      // offsetHeight : en pixels CSS de la page, comme les rangées (getBoundingClientRect compte le zoom AUTO 130 %…)
      const sp = 'span ' + Math.max(1, Math.ceil((c.offsetHeight + gap) / row));
      if (c.style.gridRowEnd !== sp) c.style.gridRowEnd = sp;
    });
  }
  function loadImgs() {
    const q = Math.floor(Date.now() / 900000); // nouvelle image tous les quarts d'heure
    root.querySelectorAll('img[data-src]').forEach((im) => { if (visible()) im.src = im.dataset.src + '?t=' + q; });
  }
  setInterval(() => { if (visible()) loadImgs(); }, 900000);

  function draw() {
    if (!M) return;
    build();
    const L = me(), g = myGrid(), now = Date.now();
    const io = iono();
    // En-tête : le locator, le soleil, l'ionosonde
    const st = M.grid && g !== M.grid && L && S.gridLL(M.grid) ? ' · station ' + M.grid + ' à ' + Math.round(distKm(L, S.gridLL(M.grid))).toLocaleString('fr-BE') + ' km' : '';
    const sn = L ? S.sunTimes(now, L.lat, L.lon) : null;
    $('pdWhere').innerHTML = L ? '<b>' + esc(g) + '</b>' + esc(st) + (sn ? ' · soleil ↑ ' + utc(sn.rise) + ' ↓ ' + utc(sn.set) + ' UTC' : '') +
      (io ? ' · ionosonde <b>' + esc(io.n) + '</b> (' + Math.round(io.km) + ' km, ' + utc(io.t) + ' UTC)' : ' · pas d’ionosonde à jour à moins de 2 500 km') : 'Locator ?';
    const r = M.rt || {};
    $('pdUpd').textContent = 'Mis à jour ' + (r.at ? utc(r.at) : M.at ? utc(M.at) : '—') + ' UTC';
    // Indices (calculés pour ce locator : soleil, MUF de l'ionosonde la plus proche)
    const m2 = Object.assign({}, M, { grid: g, rt: Object.assign({}, r, io ? { muf: io.muf, fof2: io.f2, mufSt: io.n } : {}) });
    $('pdTiles').innerHTML = S.tiles(m2).map((x) => '<div class="pd-t ' + (x.c || '') + '" title="' + esc(x.l + (x.n ? '\n' + x.n : '')) + '"><span class="l">' + esc(x.s || x.l) + '</span><b>' + esc(x.v) + (x.u ? '<small> ' + esc(x.u) + '</small>' : '') + '</b>' + (x.t ? '<span class="s"><i></i>' + esc(x.t) + '</span>' : '') + '</div>').join('');
    // Bandes
    const day = L ? sunEl(L.lat, L.lon, now) > -6 : true;
    const hq = {};
    ((M.data && M.data.bands) || []).forEach((b) => { hq[b.name] = day ? b.day : b.night; });
    const op = openings();
    const maxN = Math.max(1, ...Object.values(op).map((x) => x.size));
    let h = '<table class="pd-bt"><thead><tr><th>Bande</th><th title="Réflexion sur la couche F2, bond de 3 000 km : la bande passe si elle est sous la MUF de l’ionosonde la plus proche">F2 3 000 km</th>' +
      '<th title="Courte distance (0 à 400 km, onde presque verticale) : possible sous foF2">NVIS</th><th title="Prévision hamqsl pour le ' + (day ? 'jour' : 'nuit') + ' à ce locator">hamqsl (' + (day ? 'jour' : 'nuit') + ')</th>' +
      CONTS.map((c) => '<th class="ct" title="Stations de ce continent entendues près de chez vous (spots des 30 dernières minutes, spotters à moins de 2 000 km)">' + c + '</th>').join('') + '</tr></thead><tbody>';
    for (const [b, f] of BANDS) {
      let f2 = ['—', ''];
      if (io && io.muf) f2 = f <= io.muf * 0.85 ? ['Ouverte', 'g'] : f <= io.muf ? ['Limite', 'o'] : ['Fermée', 'r'];
      let nv = ['—', ''];
      if (io && io.f2) nv = f <= io.f2 * 0.9 ? ['Oui', 'g'] : f <= io.f2 * 1.1 ? ['Limite', 'o'] : ['Non', 'r'];
      if (f < 8 && day && L && sunEl(L.lat, L.lon, now) > 10 && f2[1] === 'g') f2 = ['Ouverte, absorbée le jour', 'o'];
      const hc = condFr(hq[HQ[b]]);
      h += '<tr><td class="b">' + b + '</td><td><span class="pd-s ' + f2[1] + '">' + esc(f2[0]) + '</span></td><td><span class="pd-s ' + nv[1] + '">' + esc(nv[0]) + '</span></td>' +
        '<td>' + (HQ[b] ? '<span class="pd-s ' + hc[1] + '">' + esc(hc[0]) + '</span>' : '—') + '</td>' +
        CONTS.map((c) => { const n = op[b + '|' + c] ? op[b + '|' + c].size : 0; const a = n ? 0.18 + 0.72 * Math.min(1, n / maxN) : 0; return '<td class="ct"' + (n ? ' style="background:rgba(61,220,132,' + a.toFixed(2) + ')"' : '') + '>' + (n || '') + '</td>'; }).join('') + '</tr>';
    }
    h += '</tbody></table><p class="pd-note">' + (SPOTS.size ? 'Chiffres : stations différentes entendues par des spotters à moins de 2 000 km de ' + esc(g) + ', ces 30 dernières minutes.' : 'Ouvertures : en attente des spots du DX cluster.') + '</p>';
    $('pdBands').innerHTML = h;
    // Carte
    $('pdMap').innerHTML = mapSvg();
    $('pdMapLeg').innerHTML = [['< 7', '#ff5c5c'], ['7–14', '#f2a33a'], ['14–21', '#f2cf4a'], ['21–28', '#3ecf6e'], ['≥ 28', '#00d4ff']].map((x) => '<span><i style="background:' + x[1] + ';border-radius:50%;width:9px;height:9px"></i>' + x[0] + ' MHz</span>').join('') +
      '<span><i style="background:#00d4ff;height:2px"></i>1 et 2 bonds (3 000 / 6 000 km)</span><span><i style="background:#ffe600"></i>' + esc(g || 'locator') + '</span>';
    drawPath(); drawBars(); drawVhf(); drawMoon(); drawMeteors();
    if (!packF) packF = requestAnimationFrame(pack);
    // Courbes
    $('pdKp').innerHTML = chart([{ n: 'Kp', c: '#00d4ff', pts: r.kpLine || [] }], { max: 9, h: 140, label: 'Kp temps réel', xlab: (x) => utc(x), zones: [[0, 3, '#3ecf6e'], [3, 5, '#f2a33a'], [5, 9, '#ff5c5c']] });
    $('pdKp7').innerHTML = chart([{ n: 'Kp', c: '#00d4ff', col: kpCol, pts: r.kpDays || [] }], { max: 9, h: 140, bars: true, label: 'Kp 7 jours' });
    const hist = (M.hist || []).map((x) => Object.assign({ t: Date.parse(x.d + 'T12:00:00Z') }, x));
    $('pdSfi').innerHTML = chart([{ n: 'Flux solaire (SFI)', c: '#f2cf4a', pts: hist.map((x) => [x.t, x.sfi]) }, { n: 'Taches', c: '#c792ea', pts: hist.map((x) => [x.t, x.ssn]) }], { h: 140, label: 'SFI et taches' });
    $('pdHist').innerHTML = chart([{ n: 'MUF max (MHz)', c: '#3ecf6e', pts: hist.map((x) => [x.t, x.muf]) }, { n: 'Kp max', c: '#ff5c5c', pts: hist.map((x) => [x.t, x.kp]) }, { n: 'Indice A', c: '#f2a33a', pts: hist.map((x) => [x.t, x.a]) }], { h: 140, label: 'MUF, Kp, A' });
    // VHF et ionosphère
    const d = M.data || {};
    $('pdVhf').innerHTML = '<table class="pd-vt">' + (d.vhf || []).map((v) => '<tr><td><b>' + esc(String(v.name).replace(/-/g, ' ')) + '</b></td><td>' + esc(String(v.loc || '').replace(/_/g, ' ')) + '</td><td>' + esc(v.v) + '</td></tr>').join('') +
      '<tr><td><b>foF2</b></td><td>' + esc(io ? io.n : '—') + '</td><td>' + (io && io.f2 != null ? fr(io.f2, 1) + ' MHz' : '—') + '</td></tr>' +
      '<tr><td><b>MUF 3 000 km</b></td><td>' + esc(io ? io.n : '—') + '</td><td>' + (io ? fr(io.muf, 1) + ' MHz' : '—') + '</td></tr>' +
      '<tr><td><b>Facteur M(3000)F2</b></td><td>' + esc(io ? io.n : '—') + '</td><td>' + (io && io.m != null ? fr(io.m, 2) : '—') + '</td></tr>' +
      '<tr><td><b>Champ géomagnétique</b></td><td>—</td><td>' + esc(d.geomag || '—') + '</td></tr>' +
      '<tr><td><b>Bruit de fond</b></td><td>—</td><td>' + esc(d.noise || '—') + '</td></tr></table>';
  }

  function visible() { return !!(root && root.offsetParent !== null && document.visibilityState !== 'hidden'); }
  let tmr = 0;
  // Onglet caché : seulement les barres (le bandeau du dashboard reste à jour)
  const refresh = () => { if (visible()) draw(); else if (built && M) drawBars(); };
  const later = () => { if (!tmr) tmr = setTimeout(() => { tmr = 0; refresh(); }, 3000); };
  setInterval(refresh, 60000);
  const miniVisible = () => { const e = $('spw'); return !!(e && !e.hidden && e.offsetParent !== null && document.visibilityState !== 'hidden'); };
  window.RSPROPD = {
    prop(m) { M = m; if (visible() || !built) draw(); else drawBars(); },
    spots(m) {
      if (m.t === 'cl_all') SPOTS.clear();
      for (const s of m.list || []) if (s && s.call && !s.x) SPOTS.set(s.call + '|' + s.f, s);
      const lim = Date.now() - 65 * 60000; // 30 min pour les ouvertures HF, 1 h pour la VHF
      for (const [k, s] of SPOTS) if (s.at < lim) SPOTS.delete(k);
      later();
    },
    visible,
    miniVisible,
    where(m) {
      if (!m || m.q !== TO.q) return;
      const qk = QUICK.find((x) => x[1] === m.q);
      if (m.err) { TO.err = true; TO.p = null; } else { TO.p = { lat: m.la, lon: m.lo }; TO.n = qk ? qk[2] : m.grid ? m.q : m.n; TO.x = qk ? ' (' + m.q + ')' : !m.grid && m.p ? ' (' + m.p + ')' : ''; }
      drawPath(); drawBars();
    },
    shown() { if (M) draw(); loadImgs(); }
  };
})();
