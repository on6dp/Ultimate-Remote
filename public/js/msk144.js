/*
 * msk144.js — MSK144, le mode de diffusion météoritique de WSJT-X : code LDPC (128,90) avec CRC-13, trame de
 * 144 bits (mot de synchro de 8 bits, 48 bits, mot de synchro, 80 bits), tonalités MSK (1000 / 2000 Hz, 2000 bauds),
 * synthèse du signal et décodage LDPC par propagation de croyance.
 * Portage en JavaScript de genmsk_128_90.f90, encode_128_90.f90, bpdecode128_90.f90, chkcrc13a.f90 et crc13.cpp
 * de WSJT-X (Joe Taylor K1JT, Steven Franke K9AN et l'équipe WSJT-X, GPL v3). Les tables du code (générateur et
 * matrice de parité) sont celles de ldpc_128_90_generator.f90 et ldpc_128_90_reordered_parity.f90.
 * Commun à la page Station (émission : RSFTXENC.encode('MSK144', …)) et au serveur (décodage : lib/msk144dec.js).
 *   La charge utile de 77 bits est celle du FT8 (même codage des messages) : on la reprend des tonalités FT8 de
 *   ft8_lib (bitsFromFt8Tones), sans coder les messages une seconde fois.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.RSMSK144 = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const N = 128, K = 90, M = 38;
  const SYNC = [0, 1, 1, 1, 0, 0, 1, 0];
  const BAUD = 2000, F0 = 1000, DF = 1000; // tonalités 1000 et 2000 Hz (centre 1500 Hz)
  const G_HEX = [
    'a08ea80879050a5e94da994',
    '59f3b48040ca089c81ee880',
    'e4070262802e31b7b17d3dc',
    '95cbcbaf032dc3d960bacc8',
    'c4d79b5dcc21161a254ffbc',
    '93fde9cdbf2622a70868424',
    'e73b888bb1b01167379ba28',
    '45a0d0a0f39a7ad2439949c',
    '759acef19444bcad79c4964',
    '71eb4dddf4f5ed9e2ea17e0',
    '80f0ad76fb247d6b4ca8d38',
    '184fff3aa1b82dc66640104',
    'ca4e320bb382ed14cbb1094',
    '52514447b90e25b9e459e28',
    'dd10c1666e071956bd0df38',
    '99c332a0b792a2da8ef1ba8',
    '7bd9f688e7ed402e231aaac',
    '00fcad76eb647d6a0ca8c38',
    '6ac8d0499c43b02eed78d70',
    '2c2c764baf795b4788db010',
    '0e907bf9e280d2624823dd0',
    'b857a6e315afd8c1c925e64',
    '8deb58e22d73a141cae3778',
    '22d3cb80d92d6ac132dfe08',
    '754763877b28c187746855c',
    '1d1bb7cf6953732e04ebca4',
    '2c65e0ea4466ab9f5e1deec',
    '6dc530ca37fc916d1f84870',
    '49bccbbee152355be7ac984',
    'e8387f3f4367cf45a150448',
    '8ce25e03d67d51091c81884',
    'b798012ffa40a93852752c8',
    '2e43307933adfca37adc3c8',
    'ca06e0a42ca1ec782d6c06c',
    'c02b762927556a7039e638c',
    '4a3e9b7d08b6807f8619fac',
    '45e8030f68997bb68544424',
    '7e79362c16773efc6482e30'
  ];
  const NM = [[2,15,27,40,53,65,77,91,94,115], [3,6,28,41,54,66,78,92,94,120], [4,16,29,42,55,67,77,90,93,106,118], [5,17,30,43,52,64,79,92,102,119], [6,18,31,44,56,68,80,89,95,108,125], [7,14,32,45,57,68,79,90,96,116,121], [4,19,33,43,58,69,81,97,107,121], [2,20,30,39,54,70,80,98,107,128], [3,21,34,46,59,67,79,99,107,123], [8,15,29,47,56,71,82,100,111,128], [9,22,34,44,52,72,83,101,103,126], [10,17,26,48,60,73,84,91,110,121], [7,23,35,38,55,73,82,101,109,120], [11,19,36,49,53,70,85,102,104,126], [10,20,37,46,58,71,85,105,109,122], [5,23,37,47,57,74,86,93,110,125], [12,13,27,41,61,68,87,97,109,113], [11,16,38,45,58,72,78,99,108,115], [4,22,31,41,60,74,82,105,112,115], [12,24,32,39,62,63,88,99,102,118], [1,19,25,45,62,75,77,100,112,119], [6,25,33,50,59,71,83,98,117,118], [10,16,39,51,53,66,83,95,111,124], [9,24,35,42,59,76,89,94,114,122], [7,17,37,50,54,75,88,111,114,123], [11,25,35,48,61,65,88,105,116,125], [9,21,32,49,55,69,84,86,95,113,119], [2,18,28,47,63,73,87,96,106,126], [12,26,31,49,64,72,81,100,106,120], [13,15,28,48,51,76,85,93,103,123], [8,20,36,44,57,75,78,91,113,117], [5,21,29,40,51,70,81,96,117,122], [8,26,34,40,62,74,80,92,116,127], [1,13,14,36,42,64,66,84,101,108], [14,22,27,50,63,69,89,104,110,128], [1,18,30,46,60,65,90,97,114,127], [3,23,33,52,56,76,87,104,112,124], [24,38,43,61,67,86,98,103,124,127]];

  // Générateur : 38 lignes de 90 bits (chiffres hexadécimaux, poids fort d'abord ; le 23e chiffre ne porte que 2 bits)
  const GEN = G_HEX.map((h) => {
    const row = new Uint8Array(K);
    for (let j = 0; j < 23; j++) {
      const v = parseInt(h[j], 16), nb = j === 22 ? 2 : 4;
      for (let b = 0; b < nb; b++) if (v & (8 >> b)) row[j * 4 + b] = 1;
    }
    return row;
  });
  // Matrice de parité : bits de chaque contrôle (NM, base 0) et contrôles de chaque bit (MN, 3 par bit)
  const NM0 = NM.map((r) => r.map((x) => x - 1));
  const MN = Array.from({ length: N }, () => []);
  NM0.forEach((r, j) => r.forEach((b) => MN[b].push(j)));

  /** CRC-13 « augmenté » de boost (polynôme 0x15D7) sur 96 bits : les 77 bits du message suivis de zéros */
  function crc13(b77) {
    let reg = 0;
    for (let i = 0; i < 96; i++) {
      const bit = i < 77 ? b77[i] & 1 : 0;
      const top = (reg >> 12) & 1;
      reg = ((reg << 1) | bit) & 0x1fff;
      if (top) reg ^= 0x15d7;
    }
    return reg;
  }
  /** 77 bits → mot de code de 128 bits (77 bits, CRC-13, 38 bits de parité) */
  function encode128(b77) {
    const msg = new Uint8Array(K);
    for (let i = 0; i < 77; i++) msg[i] = b77[i] & 1;
    const crc = crc13(msg);
    for (let i = 0; i < 13; i++) msg[77 + i] = (crc >> (12 - i)) & 1;
    const cw = new Uint8Array(N);
    cw.set(msg, 0);
    for (let i = 0; i < M; i++) { let s = 0; const g = GEN[i]; for (let j = 0; j < K; j++) s += msg[j] & g[j]; cw[K + i] = s & 1; }
    return cw;
  }
  /** Trame de 144 bits : synchro + 48 bits + synchro + 80 bits */
  function frame144(cw) {
    const b = new Uint8Array(144);
    b.set(SYNC, 0); b.set(cw.subarray(0, 48), 8); b.set(SYNC, 56); b.set(cw.subarray(48, 128), 64);
    return b;
  }
  /** Bits de la trame → 144 tonalités (0 : 1000 Hz, 1 : 2000 Hz), comme genmsk_128_90 */
  function tones144(bits) {
    const s = Array.from(bits, (x) => 2 * x - 1);
    const t = new Uint8Array(144);
    for (let i = 1; i <= 72; i++) {
      const a = (s[2 * i - 1] * s[2 * i - 2] + 1) / 2;
      const b = -(s[2 * i - 1] * s[(2 * i) % 144] - 1) / 2;
      t[2 * i - 2] = 1 - a;
      t[2 * i - 1] = 1 - b;
    }
    return t;
  }
  /** Signal MSK (fréquence d’échantillonnage rate, durée seconds) : la trame de 72 ms répétée sans interruption de phase */
  function synth(tones, rate, seconds) {
    const n = Math.max(0, Math.round(seconds * rate));
    const w = new Float32Array(n);
    let phi = 0;
    const ramp = Math.round(0.004 * rate);
    for (let k = 0; k < n; k++) {
      const sym = Math.floor(k * BAUD / rate) % 144;
      w[k] = Math.sin(phi);
      phi += 2 * Math.PI * (F0 + DF * tones[sym]) / rate;
      if (phi > 2 * Math.PI) phi -= 2 * Math.PI;
    }
    for (let i = 0; i < ramp && i < n / 2; i++) { const e = (1 - Math.cos(Math.PI * i / ramp)) / 2; w[i] *= e; w[n - 1 - i] *= e; }
    return w;
  }
  // Tonalités FT8 → bits : Gray inverse des 58 symboles de données (synchro Costas aux symboles 0-6, 36-42, 72-78)
  const GRAY_INV = [0, 1, 3, 2, 6, 4, 5, 7];
  function bitsFromFt8Tones(tones) {
    const out = new Uint8Array(77);
    let k = 0;
    for (let t = 7; t < 72 && k < 77; t++) {
      if (t >= 36 && t < 43) continue;
      const v = GRAY_INV[tones[t] & 7];
      for (let b = 2; b >= 0 && k < 77; b--) out[k++] = (v >> b) & 1;
    }
    return out;
  }
  /** Message → { tones, bits77 } à partir des tonalités FT8 (ft8_lib) */
  function fromFt8(ft8Tones) {
    const b77 = bitsFromFt8Tones(ft8Tones);
    return { bits77: b77, tones: tones144(frame144(encode128(b77))) };
  }

  // ------------------------------------------------------------ décodage LDPC (propagation de croyance, log)
  function platanh(x) {
    const s = x < 0 ? -1 : 1, z = Math.abs(x);
    if (z <= 0.664) return x / 0.83;
    if (z <= 0.9217) return s * (z - 0.4064) / 0.322;
    if (z <= 0.9951) return s * (z - 0.8378) / 0.0524;
    if (z <= 0.9998) return s * (z - 0.9914) / 0.0012;
    return s * 7.0;
  }
  function crcOk(cw) {
    let rx = 0;
    for (let i = 0; i < 13; i++) rx = (rx << 1) | cw[77 + i];
    return crc13(cw) === rx;
  }
  /** llr (128 valeurs, > 0 pour un 1) → { bits77, nhard, iter } ou null, comme bpdecode128_90 */
  function bpdecode(llr, maxIter) {
    maxIter = maxIter == null ? 10 : maxIter;
    const toc = NM0.map((r) => Float64Array.from(r, (b) => llr[b]));
    const tanhtoc = NM0.map((r) => new Float64Array(r.length));
    const tov = Array.from({ length: N }, () => new Float64Array(3));
    const zn = new Float64Array(N), cw = new Uint8Array(N);
    let ncnt = 0, nclast = 0;
    for (let iter = 0; iter <= maxIter; iter++) {
      for (let i = 0; i < N; i++) { const t = tov[i]; zn[i] = llr[i] + t[0] + t[1] + t[2]; cw[i] = zn[i] > 0 ? 1 : 0; }
      let ncheck = 0;
      for (let j = 0; j < M; j++) { let s = 0; for (const b of NM0[j]) s += cw[b]; if (s & 1) ncheck++; }
      if (ncheck === 0 && crcOk(cw)) {
        let nhard = 0;
        for (let i = 0; i < N; i++) if ((2 * cw[i] - 1) * llr[i] < 0) nhard++;
        return { bits77: cw.slice(0, 77), cw: cw.slice(), nhard, iter };
      }
      if (iter > 0) {
        if (ncheck - nclast < 0) ncnt = 0; else ncnt++;
        if (ncnt >= 3 && iter >= 5 && ncheck > 10) return null;
      }
      nclast = ncheck;
      for (let j = 0; j < M; j++) {
        const r = NM0[j];
        for (let i = 0; i < r.length; i++) {
          const b = r[i];
          let v = zn[b];
          for (let kk = 0; kk < 3; kk++) if (MN[b][kk] === j) v -= tov[b][kk];
          toc[j][i] = v;
          tanhtoc[j][i] = Math.tanh(-v / 2);
        }
      }
      for (let b = 0; b < N; b++) {
        for (let i = 0; i < 3; i++) {
          const c = MN[b][i], r = NM0[c];
          let t = 1;
          for (let q = 0; q < r.length; q++) if (r[q] !== b) t *= tanhtoc[c][q];
          tov[b][i] = 2 * platanh(-t);
        }
      }
    }
    return null;
  }

  return { N, K, SYNC, BAUD, F0, DF, crc13, encode128, frame144, tones144, synth, bitsFromFt8Tones, fromFt8, bpdecode, _tables: { GEN, NM0, MN } };
});
