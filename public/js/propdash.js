/*
 * propdash.js — onglet « Modes » du dashboard : la propagation des ondes, calculée pour un locator (case en haut : le vôtre,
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

  // ------------------------------------------------------------------ rendu
  let built = false;
  function build() {
    if (built) return;
    built = true;
    root.innerHTML =
      '<div class="pd-top"><b class="pd-h">Propagation</b>' +
      '<label class="pd-loc" title="Votre locator (QTH) : le soleil, l’ionosonde la plus proche, les bandes ouvertes et les ouvertures entendues sont calculés pour cet endroit. Vide : la station du club.">' +
      '<span>Locator</span><input id="pdGrid" maxlength="6" spellcheck="false" autocomplete="off" placeholder="JO20SM"></label>' +
      '<span class="pd-where" id="pdWhere"></span><span class="pd-sp"></span><span class="pd-upd" id="pdUpd"></span>' +
      '<a class="pd-lnk" href="/prop" target="_blank" rel="noopener">Page Propagation ↗</a></div>' +
      '<div class="pd-grid">' +
      '<section class="pd-c pd-tiles" id="pdTiles"></section>' +
      '<section class="pd-c pd-w2"><h3>Bandes HF depuis votre locator</h3><div id="pdBands"></div></section>' +
      '<section class="pd-c pd-w2"><h3>Carte : nuit, ligne grise, MUF des ionosondes <small>MHz, bond de 3 000 km</small></h3><div id="pdMap"></div><div class="pd-leg" id="pdMapLeg"></div></section>' +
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
    root.querySelectorAll('img[data-src]').forEach((im) => {
      im.addEventListener('error', () => { im.closest('.pd-img').classList.add('off'); });
      im.addEventListener('load', () => { im.closest('.pd-img').classList.remove('off'); });
    });
    loadImgs();
    fetch('/img/world-110m.json', { cache: 'force-cache' }).then((r) => r.json()).then((w) => { world = w; draw(); }).catch(() => {});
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
    $('pdTiles').innerHTML = S.tiles(m2).map((x) => '<div class="pd-t ' + (x.c || '') + '" title="' + esc(x.n || '') + '"><span class="l">' + esc(x.l) + '</span><b>' + esc(x.v) + (x.u ? '<small> ' + esc(x.u) + '</small>' : '') + '</b>' + (x.t ? '<span class="s"><i></i>' + esc(x.t) + '</span>' : '') + '</div>').join('');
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
  const later = () => { if (!tmr) tmr = setTimeout(() => { tmr = 0; if (visible()) draw(); }, 3000); };
  setInterval(() => { if (visible()) draw(); }, 60000);
  window.RSPROPD = {
    prop(m) { M = m; if (visible() || !built) draw(); },
    spots(m) {
      if (m.t === 'cl_all') SPOTS.clear();
      for (const s of m.list || []) if (s && s.call && !s.x) SPOTS.set(s.call + '|' + s.f, s);
      const lim = Date.now() - 35 * 60000;
      for (const [k, s] of SPOTS) if (s.at < lim) SPOTS.delete(k);
      later();
    },
    visible,
    shown() { if (M) draw(); loadImgs(); }
  };
})();
