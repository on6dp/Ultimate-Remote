/*
 * ft710.js — pilote CAT du Yaesu FT-710 (port Enhanced COM)
 *
 * Référence : FT-710 CAT Operation Reference Manual (Yaesu, édition 2212-B ; ID du TRX : 0800).
 * Très proche du FTDX10 ; différences relevées dans le manuel :
 *  - pas de filtre de toit réglable (pas de commande RF) ni de RIT/XIT séparés (clarifier CF, comme la base Yaesu) ;
 *  - accord du tuner : AC003 (P3 = 3), lecture de l'accord en cours par RI0 (P6), HI-SWR par RI0 (P2) ;
 *  - largeurs SH en CW / RTTY / PSK / DATA : 50 … 3000, 3500, 4000 Hz (pas de 3200 Hz) ;
 *  - menus EX : MOD SOURCE SSB 010114, AM 010214, FM 010313 (0 MIC, 1 USB, 2 REAR, 3 AUTO) ;
 *    PC KEYING 020115 (2 = DTR) ; CW MEMORY 5 020210 (0 = TEXT) ; égaliseur paramétrique 030302 … 030319
 *    (FREQ / LEVEL −20…+10 / BWTH 00…10, puis la série P-PRMTRC) ;
 *  - CW : mémoire TEXT 5 écrite par KM5, jouée par KY05, arrêtée par KY00 (comme le FTX-1) ;
 *  - squelch 000–100, niveau du processeur 001–100, puissance 005–100 W.
 * Pas de page « face avant » (pas de photo du FT-710) : dashboard, modes numériques, carnet et page SDR.
 */
(function (root) {
  'use strict';
  const Y = (typeof module !== 'undefined' && module.exports) ? require('./yaesu.js') : root.YAESU;
  const pad = Y.pad;
  const RANGE = { D: [5, 100] };
  // Table 3 du manuel (SH) : CW / RTTY / PSK / DATA → 01 = 50 Hz … 18 = 3000, 19 = 3500, 20 = 4000 Hz
  const NARROW_710 = [50, 100, 150, 200, 250, 300, 350, 400, 450, 500, 600, 800, 1200, 1400, 1700, 2000, 2400, 3000, 3500, 4000];
  const apfHz = (v) => (v - 25) * 10 + ' Hz'; // APF : 0000-0050 = −250…+250 Hz

  const api = Y.build({
    // Égaliseur paramétrique du TRX (TX AUDIO) : EX030302 à EX030319
    trxEq: { menu: '0303', first: 2, lvl: [-20, 10], bw: [0, 10] },
    // Phonie à distance : MOD SOURCE du mode sur USB (1) le temps de l'émission, puis remise comme avant
    voice: { LSB: [['010114', '1']], USB: [['010114', '1']], AM: [['010214', '1']], 'AM-N': [['010214', '1']], FM: [['010313', '1']], 'FM-N': [['010313', '1']] },
    // CW : mémoire 5 du manipulateur en TEXT (CW MEMORY 5 = EX020210), texte écrit par KM5, joué par KY05, arrêt KY00.
    // Manipulation par DTR : PC KEYING = DTR (EX020115 = 2) et BREAK-IN en service.
    cw: { pre: ['EX0202100;'], mem: 'KM5', play: 'KY05;', stop: 'KY00;',
      dtr: { on: ['EX0201152;', 'BI1;'], off: ['EX0201150;'] } },
    ID: 'ft710',
    NAME: 'Yaesu FT-710',
    FREQ_MAX: 75000000,
    widthTable(mode) {
      if (mode === 'LSB' || mode === 'USB') return Y.WIDTH_SSB;
      if (Y.NARROW_MODES.indexOf(mode) >= 0) return NARROW_710;
      return null;
    },
    power: {
      read: 'PC;',
      re: /^PC(\d{3})$/,
      parse: (m) => ({ powerHead: 'D', power: +m[1] }),
      range: RANGE,
      step: { D: 5 },
      cmd(watts) {
        const w = Math.round(Number(watts));
        if (!(w >= RANGE.D[0] && w <= RANGE.D[1])) throw new Error('puissance hors plage (5–100 W)');
        return 'PC' + pad(w, 3) + ';';
      },
      fakeHead: 'D',
      fakeRead: (f) => 'PC' + pad(f.power, 3),
      fakeWrite(f, c) {
        const w = +/^PC(\d{3})$/.exec(c)[1];
        if (w < 5 || w > 100) return false;
        f.power = w;
        return true;
      }
    },
    readOverrides: {
      'RA0;': { re: /^RA0([0-3])$/, parse: (m) => ({ att: +m[1] }), sim: 'RA00' },
      'PR0;': { re: /^PR0([12])$/, parse: (m) => ({ proc: m[1] === '2' ? 1 : 0 }), sim: 'PR01' },
      // AC P1 P2 P3 : P3 0 = tuner coupé, 1 = en service, 3 = accord
      'AC;': { re: /^AC0([0-2])([0-3])$/, parse: (m) => ({ tuner: m[2] === '0' ? 0 : 1, tuning: m[2] === '3' ? 1 : 0 }), sim: 'AC000' },
      // NB et DNR : interrupteur et niveau séparés (NL 000–010, RL 01–15)
      'NL0;': { re: /^NL0(\d{3})$/, parse: (m) => ({ nbLvl: +m[1] }), sim: 'NL0005' },
      'RL0;': { re: /^RL0(\d{2})$/, parse: (m) => ({ nrLvl: +m[1] }), sim: 'RL008' }
    },
    controlOverrides: {
      att: { type: 'select', label: 'ATT', options: [[0, 'OFF'], [1, '6 dB'], [2, '12 dB'], [3, '18 dB']], write: (v) => 'RA0' + v + ';', when: (s) => s.freq != null && s.freq <= 60000000 },
      proc: { write: (v) => 'PR0' + (v ? 2 : 1) + ';' },
      procLvl: { min: 1 }, // PL 001–100
      sql: { max: 100, pct: false, unit: '%', write: (v) => 'SQ0' + pad(v, 3) + ';' },
      nb: { type: 'toggle', off0: false, write: (v) => 'NB0' + v + ';' },
      nr: { type: 'toggle', off0: false, write: (v) => 'NR0' + v + ';' },
      tuner: { write: (v) => 'AC00' + v + ';' },
      tune: { write: () => 'AC003;' }
    },
    // Lectures et réglages en plus (manuel CAT FT-710)
    extraReads: [
      // KEY PITCH (00–75 = 300 à 1050 Hz), BREAK-IN, manipulateur électronique
      { cmd: 'KP;', when: (st) => /^CW/.test(st.mode || ''), re: /^KP(\d\d)$/, parse: (m) => ({ cwPitch: 300 + 10 * +m[1] }), sim: 'KP40' },
      { cmd: 'BI;', re: /^BI([01])$/, parse: (m) => ({ bkin: +m[1] }), sim: 'BI0' },
      { cmd: 'KR;', re: /^KR([01])$/, parse: (m) => ({ keyer: +m[1] }), sim: 'KR0' },
      // Fréquence du CONTOUR (0010–3200 Hz) et de l'APF (0000–0050 = −250…+250 Hz, en CW)
      { cmd: 'CO01;', re: /^CO01(\d{4})$/, parse: (m) => ({ contourFreq: +m[1] }), sim: 'CO011000' },
      { cmd: 'CO03;', when: (st) => /^CW/.test(st.mode || ''), re: /^CO03(\d{4})$/, parse: (m) => ({ apfFreq: +m[1] }), sim: 'CO030025' },
      // RADIO INFORMATION : P2 = HI-SWR, P6 = accord du tuner en cours
      { cmd: 'RI0;', re: /^RI0(\d)(\d)(\d)(\d)(\d)(\d)(\d)$/, parse: (m) => ({ hiSwr: m[1] === '1' ? 1 : 0, tuningRi: m[5] === '1' ? 1 : 0 }), sim: 'RI00000000' }
    ],
    extraStateKeys: ['cwPitch', 'bkin', 'keyer', 'contourFreq', 'apfFreq'],
    extraControls: [
      { id: 'bkin', g: 'tx', label: 'BK-IN', type: 'toggle', face: true, write: (v) => 'BI' + v + ';' },
      { id: 'keyer', g: 'tx', label: 'KEYER', type: 'toggle', face: true, write: (v) => 'KR' + v + ';' },
      { id: 'contourFreq', g: 'flt', label: 'Fréquence CONTOUR', type: 'level', min: 10, max: 3200, step: 10, unit: 'Hz', face: true, write: (v) => 'CO01' + pad(v, 4) + ';' },
      { id: 'apfFreq', g: 'flt', label: 'Fréquence APF', type: 'level', min: 0, max: 50, step: 1, face: true, fmt: apfHz, write: (v) => 'CO03' + pad(v, 4) + ';' }
    ],
    // Console CAT (lecture seulement) : réglages utiles au diagnostic
    extraQueries: ['RI0;', 'AC;', 'EX010114;', 'EX020115;', 'EX020210;', 'EX030105;'],
    fakeTuning: 'AC003',
    serial: { baudRate: 38400, stopBits: 1, portHint: 'Enhanced COM Port' },
    hint: 'FT-710 : MENU → OPERATION SETTING → GENERAL, « CAT-1 RATE » doit correspondre à la vitesse choisie ici (38400 conseillé). Choisissez le port Enhanced COM Port.'
  });

  // Interrupteurs NB / DNR et MIC EQ (PR1 : 1 = coupé, 2 = en service), comme le FTDX10
  api.READS.push(
    { cmd: 'NB0;', re: /^NB0([01])$/, parse: (m) => ({ nb: +m[1] }), sim: 'NB00' },
    { cmd: 'NR0;', re: /^NR0([01])$/, parse: (m) => ({ nr: +m[1] }), sim: 'NR00' },
    { cmd: 'PR1;', re: /^PR1([12])$/, parse: (m) => ({ micEq: m[1] === '2' ? 1 : 0 }), sim: 'PR11' }
  );
  api.SLOW.push('NB0;', 'NR0;', 'PR1;', 'RI0;');
  api.STATE_KEYS.push('nbLvl', 'nrLvl', 'micEq', 'hiSwr', 'tuningRi');
  const extra = [
    { id: 'nbLvl', g: 'flt', sec: 'dsp', label: 'Niveau NB', type: 'level', min: 0, max: 10, step: 1, write: (v) => 'NL0' + pad(v, 3) + ';' },
    { id: 'nrLvl', g: 'flt', sec: 'dsp', label: 'Niveau DNR', type: 'level', min: 1, max: 15, step: 1, write: (v) => 'RL0' + pad(v, 2) + ';' },
    { id: 'micEq', g: 'tx', sec: 'tx', label: 'MIC EQ', type: 'toggle', write: (v) => 'PR1' + (v ? 2 : 1) + ';' }
  ];
  for (const c of extra) { api.CONTROLS.push(c); api.CONTROL[c.id] = c; }

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else {
    root.RIGS = root.RIGS || {};
    root.RIGS[api.ID] = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
