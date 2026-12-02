/*
 * propcalc.js — calculs de propagation pour l'onglet Propagation du dashboard (propdash.js) ; fonctions pures, sans réseau.
 *  - prévision de trajet HF heure par heure : MUF, FOT et LUF estimées entre deux points (modèle simple décrit plus bas,
 *    calé sur la mesure de l'ionosonde la plus proche du point de réflexion quand il y en a une) ;
 *  - Lune pour l'EME : position (azimut, hauteur) au locator, phase, distance, pertes du trajet Terre-Lune-Terre ;
 *  - essaims d'étoiles filantes (meteor scatter) : dates habituelles, pic, taux horaire (ZHR).
 * Ce n'est ni VOACAP ni ITU-R P.533 : une estimation pour savoir quelles bandes essayer, à vérifier sur l'air.
 */
(function () {
  'use strict';
  const R = Math.PI / 180, RE = 6371;
  const J2000 = Date.UTC(2000, 0, 1, 12);
  const days = (t) => (t - J2000) / 864e5;

  // ------------------------------------------------------------------ géométrie
  function dist(a, b) {
    return RE * Math.acos(Math.min(1, Math.max(-1, Math.sin(a.lat * R) * Math.sin(b.lat * R) + Math.cos(a.lat * R) * Math.cos(b.lat * R) * Math.cos((b.lon - a.lon) * R))));
  }
  function bearing(a, b) {
    const dl = (b.lon - a.lon) * R;
    return (Math.atan2(Math.sin(dl) * Math.cos(b.lat * R), Math.cos(a.lat * R) * Math.sin(b.lat * R) - Math.sin(a.lat * R) * Math.cos(b.lat * R) * Math.cos(dl)) / R + 360) % 360;
  }
  function dest(a, brg, km) {
    const d = km / RE, f1 = a.lat * R, l1 = a.lon * R, t = brg * R;
    const f2 = Math.asin(Math.sin(f1) * Math.cos(d) + Math.cos(f1) * Math.sin(d) * Math.cos(t));
    const l2 = l1 + Math.atan2(Math.sin(t) * Math.sin(d) * Math.cos(f1), Math.cos(d) - Math.sin(f1) * Math.sin(f2));
    return { lat: f2 / R, lon: ((l2 / R + 540) % 360) - 180 };
  }

  // ------------------------------------------------------------------ Soleil
  function sunPos(t) {
    const d = days(t);
    const M = (357.5291 + 0.98560028 * d) * R;
    const C = (1.9148 * Math.sin(M) + 0.02 * Math.sin(2 * M) + 0.0003 * Math.sin(3 * M)) * R;
    const L = M + C + (102.9372 + 180) * R; // longitude écliptique
    const e = 23.4397 * R;
    const dec = Math.asin(Math.sin(e) * Math.sin(L));
    const ra = Math.atan2(Math.sin(L) * Math.cos(e), Math.cos(L));
    return { dec, ra, L };
  }
  const sidereal = (t, lon) => (280.16 + 360.9856235 * days(t)) * R + lon * R;
  // Hauteur du soleil (degrés) en un point
  function sunElev(lat, lon, t) {
    const s = sunPos(t), H = sidereal(t, lon) - s.ra;
    return Math.asin(Math.sin(lat * R) * Math.sin(s.dec) + Math.cos(lat * R) * Math.cos(s.dec) * Math.cos(H)) / R;
  }

  // ------------------------------------------------------------------ ionosphère (modèle simple)
  // foF2 au point de réflexion : de nuit un plancher, de jour une valeur qui monte avec la hauteur du soleil (vue avec
  // une heure de retard : l'ionosphère réagit lentement) ; les deux croissent avec le nombre de taches (SSN).
  function foF2Model(lat, lon, t, ssn) {
    const s = Math.max(0, Math.min(250, Number(ssn) || 0));
    const noon = 4.2 + 0.042 * s, night = 2.4 + 0.016 * s;
    const el = sunElev(lat, lon, t - 3600e3);
    const c = Math.max(0, Math.sin(Math.max(-4, el) * R + 4 * R)); // ≈ cos de l'angle zénithal, qui s'annule un peu après le coucher
    const lat2 = Math.abs(lat) > 60 ? 0.85 : 1; // hautes latitudes : un peu moins
    return lat2 * (night + (noon - night) * Math.pow(c, 0.6));
  }
  // Facteur M d'un bond de d km sur la couche F2 (300 km) : sécante de l'angle d'incidence, Terre ronde
  function mFactor(dkm) {
    const phi = dkm / (2 * RE), h = 300;
    const i = Math.atan((RE * Math.sin(phi)) / (RE + h - RE * Math.cos(phi)));
    return 1 / Math.cos(i);
  }
  // Calage sur les ionosondes : rapport mesure / modèle de celle (moins de 2 h) la plus proche du point, à 1 500 km au plus
  function calib(pt, ionos, ssn, now) {
    let best = null;
    for (const o of ionos || []) {
      if (!o || o.f2 == null || now - o.t > 2 * 3600e3) continue;
      const d = dist(pt, { lat: o.la, lon: o.lo });
      if (d < 1500 && (!best || d < best.d)) best = { d, o };
    }
    if (!best) return { k: 1, src: null };
    const m = foF2Model(best.o.la, best.o.lo, best.o.t, ssn);
    return { k: Math.max(0.6, Math.min(1.6, best.o.f2 / m)), src: best.o };
  }

  // Prévision d'un trajet a → b : par heure UTC (0 à 23 du jour t0), MUF, FOT (85 %), LUF estimée.
  // Bonds de 4 000 km au plus ; points de réflexion : milieu (1 bond) ou milieu du premier et du dernier bond (plusieurs) ;
  // MUF du trajet = la plus basse des deux. LUF : absorption de jour (couche D) aux points de réflexion, plus forte avec le
  // soleil haut, les taches et le nombre de bonds.
  function path(a, b, o) {
    o = o || {};
    const ssn = o.ssn != null ? o.ssn : 80, ionos = o.ionos || [], now = o.now || Date.now();
    const D = Math.max(1, dist(a, b)), az = bearing(a, b), n = Math.max(1, Math.ceil(D / 4000)), d = D / n;
    const pts = n === 1 ? [dest(a, az, D / 2)] : [dest(a, az, d / 2), dest(b, bearing(b, a), d / 2)];
    const cal = pts.map((p) => calib(p, ionos, ssn, now));
    const M = mFactor(Math.min(d, 4000));
    const day0 = Date.UTC(new Date(now).getUTCFullYear(), new Date(now).getUTCMonth(), new Date(now).getUTCDate());
    const hours = [];
    for (let h = 0; h < 24; h++) {
      const t = day0 + h * 3600e3 + 1800e3;
      let muf = Infinity, luf = 0;
      pts.forEach((p, i) => {
        const f = foF2Model(p.lat, p.lon, t, ssn) * cal[i].k;
        muf = Math.min(muf, f * M);
        const el = sunElev(p.lat, p.lon, t);
        const ab = el > 0 ? Math.pow(Math.sin(el * R), 0.75) : 0;
        luf = Math.max(luf, (2.2 + 9 * ab * (0.6 + 0.004 * ssn)) * Math.sqrt(n) * (D < 1000 ? 0.6 : 1));
      });
      const fot = muf * 0.85;
      hours.push({ h, t, muf: Math.round(muf * 10) / 10, fot: Math.round(fot * 10) / 10, luf: Math.round(Math.min(luf, fot) * 10) / 10 });
    }
    const sa = sunTimes(day0 + 12 * 3600e3, a), sb = sunTimes(day0 + 12 * 3600e3, b);
    return { D: Math.round(D), az: Math.round(az), lp: Math.round((az + 180) % 360), hops: n, M: Math.round(M * 100) / 100, pts, cal, hours, sunA: sa, sunB: sb };
  }
  // Lever / coucher du soleil (UTC, ms) du jour contenant t, par balayage de la hauteur
  function sunTimes(t, p) {
    const d0 = Date.UTC(new Date(t).getUTCFullYear(), new Date(t).getUTCMonth(), new Date(t).getUTCDate());
    let rise = null, set = null, prev = sunElev(p.lat, p.lon, d0);
    for (let m = 5; m <= 1440; m += 5) {
      const e = sunElev(p.lat, p.lon, d0 + m * 60000);
      if (prev < -0.833 && e >= -0.833 && rise === null) rise = d0 + m * 60000;
      if (prev >= -0.833 && e < -0.833 && set === null) set = d0 + m * 60000;
      prev = e;
    }
    return { rise, set };
  }

  // ------------------------------------------------------------------ Lune (EME)
  function moonPos(t) {
    const d = days(t);
    const L = (218.316 + 13.176396 * d) * R, M = (134.963 + 13.064993 * d) * R, F = (93.272 + 13.229350 * d) * R;
    const lon = L + 6.289 * R * Math.sin(M), lat = 5.128 * R * Math.sin(F), km = 385001 - 20905 * Math.cos(M);
    const e = 23.4397 * R;
    const ra = Math.atan2(Math.sin(lon) * Math.cos(e) - Math.tan(lat) * Math.sin(e), Math.cos(lon));
    const dec = Math.asin(Math.sin(lat) * Math.cos(e) + Math.cos(lat) * Math.sin(e) * Math.sin(lon));
    return { ra, dec, km, lon, lat };
  }
  function moonAt(p, t) {
    const m = moonPos(t), H = sidereal(t, p.lon) - m.ra, phi = p.lat * R;
    let alt = Math.asin(Math.sin(phi) * Math.sin(m.dec) + Math.cos(phi) * Math.cos(m.dec) * Math.cos(H));
    alt -= Math.asin(RE / m.km) * Math.cos(alt); // parallaxe : la Lune paraît plus basse vue de la surface
    const az = (Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(phi) - Math.tan(m.dec) * Math.cos(phi)) / R + 180 + 360) % 360;
    return { alt: alt / R, az, km: m.km, dec: m.dec / R };
  }
  function moon(p, t) {
    t = t || Date.now();
    const now = moonAt(p, t), m = moonPos(t), s = sunPos(t);
    const elong = Math.acos(Math.cos(m.lon - s.L) * Math.cos(m.lat));
    const illum = (1 - Math.cos(Math.PI - elong)) / 2;
    const waxing = ((m.lon - s.L) / R % 360 + 360) % 360 < 180;
    // Lever et coucher dans les 24 h qui viennent
    let rise = null, set = null, prev = now.alt;
    for (let k = 10; k <= 1440 && (rise === null || set === null); k += 10) {
      const a = moonAt(p, t + k * 60000).alt;
      if (prev < 0 && a >= 0 && rise === null) rise = t + k * 60000;
      if (prev >= 0 && a < 0 && set === null) set = t + k * 60000;
      prev = a;
    }
    return { alt: now.alt, az: now.az, km: Math.round(now.km), dec: now.dec, illum, waxing, rise, set };
  }
  // Pertes du trajet Terre-Lune-Terre (dB) : radar, Lune de surface équivalente 0,065 × π × r²
  function emeLoss(fMHz, km) {
    const lam = 299.792458 / fMHz, r = km * 1000, sigma = 0.065 * Math.PI * Math.pow(1737.4e3, 2);
    return 10 * Math.log10(Math.pow(4 * Math.PI, 3) * Math.pow(r, 4) / (sigma * lam * lam));
  }

  // ------------------------------------------------------------------ étoiles filantes (meteor scatter)
  // Dates habituelles (elles varient d'un jour selon les années) : début, pic, fin (mois, jour), ZHR au pic
  const SHOWERS = [
    ['Quadrantides', [12, 28], [1, 3], [1, 12], 110], ['Lyrides', [4, 14], [4, 22], [4, 30], 18], ['Êta Aquarides', [4, 19], [5, 6], [5, 28], 50],
    ['Arietides (de jour)', [5, 14], [6, 7], [6, 24], 30], ['Delta Aquarides Sud', [7, 12], [7, 31], [8, 23], 25], ['Perséides', [7, 17], [8, 12], [8, 24], 100],
    ['Draconides', [10, 6], [10, 8], [10, 10], 10], ['Orionides', [10, 2], [10, 21], [11, 7], 20], ['Léonides', [11, 6], [11, 17], [11, 30], 15],
    ['Géminides', [12, 4], [12, 14], [12, 20], 150], ['Ursides', [12, 17], [12, 22], [12, 26], 10]
  ];
  function showers(t) {
    t = t || Date.now();
    const y = new Date(t).getUTCFullYear(), out = [];
    for (const [name, a, pk, b, zhr] of SHOWERS) {
      for (const yy of [y - 1, y, y + 1]) {
        // Année ancrée sur le début de l'essaim (les Quadrantides commencent fin décembre)
        const start = Date.UTC(yy, a[0] - 1, a[1]);
        const peak = Date.UTC(pk[0] < a[0] ? yy + 1 : yy, pk[0] - 1, pk[1], 12);
        const end = Date.UTC(b[0] < a[0] ? yy + 1 : yy, b[0] - 1, b[1], 23, 59);
        if (end < t - 864e5 || start > t + 60 * 864e5) continue;
        out.push({ name, start, peak, end, zhr, active: t >= start && t <= end });
      }
    }
    out.sort((p, q) => p.peak - q.peak);
    return out.filter((x, i, a) => a.findIndex((z) => z.name === x.name && z.peak === x.peak) === i).slice(0, 4);
  }

  // ------------------------------------------------------------------ VHF : locators dans les commentaires des spots
  const GRID = /\b([A-R]{2}\d{2}(?:[A-X]{2})?)\b/gi;
  function gridLL(g) {
    const m = /^([A-R])([A-R])(\d)(\d)(?:([A-X])([A-X]))?$/i.exec(String(g || ''));
    if (!m) return null;
    const U = (c) => c.toUpperCase().charCodeAt(0) - 65;
    let lon = U(m[1]) * 20 - 180 + Number(m[3]) * 2 + 1, lat = U(m[2]) * 10 - 90 + Number(m[4]) + 0.5;
    if (m[5]) { lon += U(m[5]) * (5 / 60) + 2.5 / 60 - 1; lat += U(m[6]) * (2.5 / 60) + 1.25 / 60 - 0.5; }
    return { lat, lon };
  }
  // « JO20RP<ES>JN45 », « IN83 ES JO22 », « tropo JO20 » → { de, dx, how } (locators du spotter et du DX, mode annoncé)
  function vhfInfo(cmt) {
    const c = String(cmt || '').toUpperCase(), g = [];
    let m;
    GRID.lastIndex = 0;
    while ((m = GRID.exec(c)) && g.length < 2) g.push(m[1]);
    const how = (/<\s*(ES|TR|MS|AU|EME|F2|TEP|FAI|AS|SCAT|RS)\s*>/.exec(c) || /\b(ES|TROPO|MS|AURORA|EME|TEP|FAI|AIRSCAT|RAINSCAT|F2)\b/.exec(c) || [])[1] || '';
    const H = { TR: 'TROPO', AU: 'AURORA', AS: 'AIRSCAT', RS: 'RAINSCAT', SCAT: 'SCATTER' };
    return { de: g.length === 2 ? g[0] : null, dx: g.length === 2 ? g[1] : g[0] || null, how: H[how] || how };
  }

  window.RSPROPCALC = { dist, bearing, dest, sunElev, sunTimes, foF2Model, mFactor, path, moon, emeLoss, showers, vhfInfo, gridLL };
  if (typeof module !== 'undefined') module.exports = window.RSPROPCALC;
})();
