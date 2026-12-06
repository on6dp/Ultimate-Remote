'use strict';
/*
 * freedata.js — protocole de FreeDATA 0.18 (protocole ARQ 1), pour échanger avec ses utilisateurs depuis Ultimate Remote.
 * Portage en JavaScript, fait pour ce projet, de freedata_server (DJ2LS et l'équipe FreeDATA, GPL v3) :
 * data_frame_factory.py (trames), helpers.py (CRC, indicatifs, locators, SNR), arq_session*.py (sessions ARQ),
 * arq_data_type_handler.py (messages compressés), message_p2p.py (messages), frame_handler*.py (CQ, QRV, PING, balise).
 *
 * Le modem (lib/bin/fdatad : modes DATAC et « data_ofdm » de codec2 réglés comme FreeDATA) est branché par le serveur :
 *   fd.onFrame({ m: 'DATAC13', b: 'hex sans CRC', snr, fo })   trame reçue
 *   fd.setBusy(bool)                                         canal occupé (signal codec2 en cours)
 *   options.tx(mode, frames[]) → Promise                     émission (résolue à la fin de l'émission, rejetée si refusée)
 * Événements : 'heard', 'activity', 'message', 'arq', 'log'.
 */
const EventEmitter = require('events');
const zlib = require('zlib');

const FT = {
  ARQ_STOP: 10, ARQ_STOP_ACK: 11, ARQ_SESSION_OPEN: 12, ARQ_SESSION_OPEN_ACK: 13, ARQ_SESSION_INFO: 14, ARQ_SESSION_INFO_ACK: 15,
  ARQ_BURST_FRAME: 20, ARQ_BURST_ACK: 21,
  P2P_CONNECTION_CONNECT: 30, P2P_CONNECTION_CONNECT_ACK: 31, P2P_CONNECTION_HEARTBEAT: 32, P2P_CONNECTION_HEARTBEAT_ACK: 33,
  P2P_CONNECTION_PAYLOAD: 34, P2P_CONNECTION_PAYLOAD_ACK: 35, P2P_CONNECTION_DISCONNECT: 36, P2P_CONNECTION_DISCONNECT_ACK: 37,
  NORM_DATA: 100, NORM_NACK: 101, NORM_REPAIR: 102, NORM_CMD: 103,
  CQ: 200, QRV: 201, PING: 210, PING_ACK: 211, BEACON: 250, IDENT: 254, TEST_FRAME: 255
};
const FT_NAME = {};
for (const k of Object.keys(FT)) FT_NAME[FT[k]] = k;
const SIG = 'DATAC13';     // « signalling » de FreeDATA
const SIG_ACK = 'DATAC14'; // « signalling_ack »
const LENGTH_SIG = 14;
const ARQ_PROTOCOL_VERSION = 1;
// Octets par trame de chaque mode (CRC16 compris), comme freedv_get_bits_per_modem_frame / 8
const BYTES = { DATAC13: 16, DATAC14: 5, DATAC4: 56, OFDM500: 121, DATAC1: 512, OFDM2438: 1215, DATAC0: 16, DATAC3: 128 };
// Niveaux de vitesse ARQ (arq_session.py SPEED_LEVEL_DICT)
const SPEED = [
  { mode: 'DATAC4', minSnr: -10, bw: 250 },
  { mode: 'OFDM500', minSnr: 0, bw: 500 },
  { mode: 'DATAC1', minSnr: 3, bw: 1700 },
  { mode: 'OFDM2438', minSnr: 8.5, bw: 2438 }
];
const ARQ_FLAGS = { FINAL: 0, ABORT: 1, CHECKSUM: 2 };
const BEACON_FLAGS = { AWAY_FROM_KEY: 0 };
// Types de données ARQ (arq_data_type_handler.py)
const TYPE = { raw: 0, raw_lzma: 10, raw_gzip: 11, p2pmsg_zlib: 20, p2p_connection: 30 };

// Champs de chaque trame, dans l'ordre (longueur en octets ; 'dyn' = le reste)
const TPL = {
  [FT.CQ]: [['origin', 6], ['gridsquare', 4]],
  [FT.QRV]: [['origin', 6], ['gridsquare', 4], ['snr', 1]],
  [FT.BEACON]: [['origin', 6], ['gridsquare', 4], ['flag', 1]],
  [FT.PING]: [['destination_crc', 3], ['origin_crc', 3], ['origin', 6]],
  [FT.PING_ACK]: [['destination_crc', 3], ['origin_crc', 3], ['gridsquare', 4], ['snr', 1]],
  [FT.ARQ_SESSION_OPEN]: [['destination_crc', 3], ['origin', 6], ['session_id', 1], ['maximum_bandwidth', 2], ['protocol_version', 1]],
  [FT.ARQ_SESSION_OPEN_ACK]: [['session_id', 1], ['origin', 6], ['destination_crc', 3], ['version', 1], ['snr', 1], ['flag', 1]],
  [FT.ARQ_SESSION_INFO]: [['session_id', 1], ['total_length', 4], ['total_crc', 4], ['snr', 1], ['flag', 1], ['data_type', 1]],
  [FT.ARQ_SESSION_INFO_ACK]: [['session_id', 1], ['offset', 4], ['snr', 1], ['speed_level', 1], ['frames_per_burst', 1], ['flag', 1]],
  [FT.ARQ_STOP]: [['session_id', 1]],
  [FT.ARQ_STOP_ACK]: [['session_id', 1]],
  [FT.ARQ_BURST_FRAME]: [['session_id', 1], ['speed_level', 1], ['offset', 4], ['data', 'dyn']],
  [FT.ARQ_BURST_ACK]: [['session_id', 1], ['speed_level', 1], ['flag', 1]],
  [FT.P2P_CONNECTION_CONNECT]: [['destination', 6], ['origin', 6], ['session_id', 1]],
  [FT.P2P_CONNECTION_CONNECT_ACK]: [['destination_crc', 3], ['origin', 6], ['session_id', 1]],
  [FT.P2P_CONNECTION_DISCONNECT]: [['session_id', 1]],
  [FT.P2P_CONNECTION_DISCONNECT_ACK]: [['session_id', 1]]
};
const INT_FIELDS = new Set(['session_id', 'speed_level', 'frames_per_burst', 'version', 'offset', 'total_length', 'data_type', 'maximum_bandwidth', 'protocol_version']);

// ----------------------------------------------------------------------------------------------------------- outils
function crc24(data) {
  const b = Buffer.isBuffer(data) ? data : Buffer.from(String(data), 'utf8');
  let crc = 0xB704CE;
  for (const byte of b) {
    crc ^= byte << 16;
    for (let i = 0; i < 8; i++) { crc = crc & 0x800000 ? (crc << 1) ^ 0x864CFB : crc << 1; crc &= 0xFFFFFF; }
  }
  return Buffer.from([(crc >> 16) & 255, (crc >> 8) & 255, crc & 255]);
}
let CRC32_T = null;
function crc32(b) {
  if (!CRC32_T) { CRC32_T = new Int32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; CRC32_T[n] = c; } }
  let c = -1;
  for (const x of b) c = CRC32_T[(c ^ x) & 255] ^ (c >>> 8);
  c = (c ^ -1) >>> 0;
  return Buffer.from([(c >>> 24) & 255, (c >>> 16) & 255, (c >>> 8) & 255, c & 255]);
}
/** Indicatif « CALL-SSID » → 6 octets (6 bits par caractère, SSID binaire en dernier), comme helpers.callsign_to_bytes */
function callToBytes(full) {
  const [c, s] = String(full).toUpperCase().split('-');
  const ssid = Math.max(0, Math.min(63, parseInt(s, 10) || 0));
  const call = c.replace(/[^A-Z0-9]/g, '').slice(0, 7);
  let w = 0n;
  for (const ch of call + String.fromCharCode(ssid)) w = (w << 6n) | BigInt((ch.charCodeAt(0) - 48) & 63);
  w = (w >> 6n) << 6n | BigInt(ssid & 63);
  const out = Buffer.alloc(6);
  for (let i = 5; i >= 0; i--) { out[i] = Number(w & 255n); w >>= 8n; }
  return out;
}
function bytesToCall(b) {
  let w = 0n;
  for (const x of b) w = (w << 8n) | BigInt(x);
  const ssid = Number(w & 63n);
  let call = '';
  while (w !== 0n) { call = String.fromCharCode(Number(w & 63n) + 48) + call; w >>= 6n; }
  return call.slice(0, -1) + '-' + ssid;
}
/** Locator 6 caractères → 4 octets (26 bits), comme helpers.encode_grid */
function encodeGrid(g) {
  g = String(g || '').toUpperCase();
  if (!/^[A-R]{2}\d{2}[A-X]{2}$/.test(g)) g = (g.slice(0, 4) + 'LL').slice(0, 6);
  // Mêmes décalages que FreeDATA : 9 bits (lettres 1 et 2), << 9, | chiffres (7 bits), << 7, | lettre 5, << 5, | lettre 6
  let w = ((g.charCodeAt(0) - 65) * 18 + (g.charCodeAt(1) - 65)) & 511;
  w = w * 512 + (parseInt(g.slice(2, 4), 10) & 127);
  w = w * 128 + ((g.charCodeAt(4) - 65) & 31);
  w = w * 32 + ((g.charCodeAt(5) - 65) & 31);
  const out = Buffer.alloc(4);
  out.writeUInt32BE(w >>> 0, 0);
  return out;
}
function decodeGrid(b) {
  let w = b.readUInt32BE(0);
  const c6 = String.fromCharCode((w & 31) + 65); w = Math.floor(w / 32);
  const c5 = String.fromCharCode((w & 31) + 65); w = Math.floor(w / 128);
  const n = w & 127; w = Math.floor(w / 512);
  const v = w & 511;
  return String.fromCharCode(Math.floor(v / 18) + 65) + String.fromCharCode((v % 18) + 65) + String(n).padStart(2, '0') + c5 + c6;
}
const snrToByte = (snr) => { let v = Math.trunc(Math.max(-127, Math.min(127, Number(snr) * 10 || 0))); return Buffer.from([v & 255]); };
const snrFromByte = (b) => (b[0] > 127 ? b[0] - 256 : b[0]) / 10;
const flagByte = (flags, dict) => { let v = 0; for (const k of Object.keys(flags || {})) if (flags[k] && dict[k] != null) v |= 1 << dict[k]; return Buffer.from([v]); };
const flagRead = (v, dict) => { const o = {}; for (const k of Object.keys(dict)) o[k] = !!(v & (1 << dict[k])); return o; };

/** Construit une trame (sans le CRC16, ajouté par le modem) ; len : longueur totale (14 pour la signalisation) */
function build(type, content, len) {
  const tpl = TPL[type];
  const L = len || LENGTH_SIG;
  const out = Buffer.alloc(L);
  let p = 0;
  if (type !== FT.ARQ_BURST_ACK) out[p++] = type;
  for (const [k, n] of tpl) {
    const b = content[k];
    if (p + b.length > L) throw new Error('trame trop longue (' + FT_NAME[type] + ')');
    b.copy(out, p);
    p += b.length;
  }
  return type === FT.ARQ_BURST_ACK ? out.subarray(0, 3) : out;
}
const u = (v, n) => { const b = Buffer.alloc(n); b.writeUIntBE(v >>> 0, 0, n); return b; };

/** Trame reçue → objet ; mode : mode du modem (DATAC14 : accusé de rafale ARQ sans octet de type) */
function parse(buf, mode) {
  let type = buf[0], p = 1;
  if (mode === SIG_ACK && buf[0] !== FT.P2P_CONNECTION_PAYLOAD_ACK) { type = FT.ARQ_BURST_ACK; p = 0; }
  const tpl = TPL[type];
  if (!tpl) return { type, name: FT_NAME[type] || String(type) };
  const f = { type, name: FT_NAME[type] };
  for (const [k, n] of tpl) {
    const d = n === 'dyn' ? buf.subarray(p) : buf.subarray(p, p + n);
    if (k === 'origin' || k === 'destination') f[k] = bytesToCall(d);
    else if (k.endsWith('_crc')) f[k] = d.toString('hex');
    else if (k === 'gridsquare') f[k] = decodeGrid(d);
    else if (k === 'snr') f[k] = snrFromByte(d);
    else if (k === 'flag') f[k] = flagRead(d[0], type === FT.BEACON ? BEACON_FLAGS : ARQ_FLAGS);
    else if (INT_FIELDS.has(k)) f[k] = d.length ? d.readUIntBE(0, d.length) : 0;
    else f[k] = Buffer.from(d);
    p += n === 'dyn' ? d.length : n;
  }
  return f;
}
const dataPerFrame = (mode) => BYTES[mode] - 2 - 1 - 6; // CRC16, type, session + niveau + décalage

/** Message P2P (message_p2p.py) : JSON, caractères non ASCII en \uXXXX comme json.dumps de Python (lu par json.loads) */
function pyJson(o) {
  return JSON.stringify(o).replace(/[\u007f-\uffff]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
}
function msgPayload(m) {
  return Buffer.from(pyJson({ id: m.id, origin: m.origin, destination: m.destination, body: m.body, attachments: (m.attachments || []).map((a) => ({ name: a.name, type: a.type, data: a.data })) }), 'utf8');
}
const deflate = (b) => zlib.deflateRawSync(b, { level: 6, strategy: zlib.constants.Z_FILTERED });
const inflate = (b) => zlib.inflateRawSync(b);

// ----------------------------------------------------------------------------------------------------------- modem et protocole
class FreeData extends EventEmitter {
  constructor(o) {
    super();
    o = o || {};
    this.tx = o.tx;                          // (mode, frames) → Promise (fin d'émission)
    this.canTx = o.canTx || (() => null);    // raison du refus, ou null
    this.autoOk = o.autoOk || (() => true);  // réponses automatiques permises (accusés, QRV, PING_ACK)
    this.latency = o.latency || (() => 0);   // délai de la BF reçue (s) : ajouté à nos délais d'attente
    this.setIdentity(o.call || 'N0CALL', o.ssid || 0, o.grid || 'JJ00AA');
    this.maxBw = o.maxBw || 2438;
    this.respondCq = o.respondCq !== false;
    this.busy = false;
    this.busyAt = 0;
    this.heard = new Map();     // indicatif → { call, grid, snr, type, at, n, away }
    this.crcCalls = new Map();  // CRC24 → indicatif (stations entendues ou appelées)
    this.activity = [];
    this.iss = new Map();       // id → session émise
    this.irs = new Map();       // id → session reçue
    this.messages = o.messages || [];
    this.txChain = Promise.resolve();
    this.now = o.now || (() => Date.now());
  }
  setIdentity(call, ssid, grid) {
    this.call = String(call || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 7) || 'N0CALL';
    this.ssid = Math.max(0, Math.min(15, parseInt(ssid, 10) || 0));
    this.full = this.call + '-' + this.ssid;
    this.grid = /^[A-R]{2}\d{2}([A-X]{2})?$/i.test(grid || '') ? (String(grid).toUpperCase() + 'LL').slice(0, 6) : 'JJ00LL';
    this.myCrcs = new Set([crc24(this.full).toString('hex'), crc24(this.call).toString('hex')]);
    // PING_ACK de FreeDATA : CRC24 du texte du CRC de l'appelant (frame_handler_ping : build_ping_ack(origin_crc…))
    this.myAckCrcs = new Set(Array.from(this.myCrcs).map((h) => crc24(h).toString('hex')));
  }
  log(msg) { this.emit('log', msg); }
  act(dir, name, o) {
    const a = Object.assign({ at: this.now(), dir, type: name }, o || {});
    this.activity.unshift(a);
    if (this.activity.length > 200) this.activity.pop();
    this.emit('activity', a);
  }
  hear(call, o) {
    if (!call || /^-/.test(call)) return;
    const base = call.split('-')[0];
    if (!/^[A-Z0-9]{3,7}$/.test(base) || call === this.full) return;
    let h = this.heard.get(call);
    if (!h) { h = { call, n: 0 }; this.heard.set(call, h); }
    Object.assign(h, o, { at: this.now() });
    h.n++;
    this.crcCalls.set(crc24(call).toString('hex'), call);
    this.crcCalls.set(crc24(base).toString('hex'), call);
    this.emit('heard', h);
    // Station entendue (assez fort) : ses messages en échec repartent (« enable_auto_repeat » de FreeDATA)
    if ((o.snr == null || o.snr >= -2) && this.messages.some((m) => m.dir === 'tx' && m.status === 'failed' && sameCall(m.destination, call))) {
      for (const m of this.messages) if (m.dir === 'tx' && m.status === 'failed' && sameCall(m.destination, call)) { m.status = 'queued'; this.emit('message', m); }
      this.kick();
    }
  }
  setBusy(on) { this.busy = !!on; if (on) this.busyAt = this.now(); }
  channelBusy() { return this.busy || this.now() - this.busyAt < 1500; }
  arqRunning() {
    for (const s of this.iss.values()) if (['OPEN_SENT', 'INFO_SENT', 'BURST_SENT', 'NEW', 'ABORTING'].indexOf(s.state) >= 0) return true;
    for (const s of this.irs.values()) if (['OPEN_ACK_SENT', 'INFO_ACK_SENT', 'BURST_REPLY_SENT'].indexOf(s.state) >= 0 && this.now() - s.lastAt < 95000) return true;
    return false;
  }

  /** Émission (une à la fois, dans l'ordre) ; résolue à la fin de l'émission */
  send(mode, frames, label) {
    const run = () => {
      const why = this.canTx();
      if (why) { this.log('Émission ' + label + ' refusée : ' + why); return Promise.reject(new Error(why)); }
      this.act('tx', label, { mode });
      return this.tx(mode, Array.isArray(frames) ? frames : [frames]);
    };
    const p = this.txChain.then(run, run);
    this.txChain = p.catch(() => {});
    return p;
  }

  // ------------------------------------------------------------------------------------------------- réception
  onFrame(r) {
    let f;
    try { f = parse(Buffer.from(r.b, 'hex'), r.m); } catch (e) { return; }
    if (!f || !f.name) return;
    const snr = Number(r.snr) || 0, fo = Number(r.fo) || 0;
    f.snr_rx = snr;
    // Indicatif de la session (trames sans indicatif) ou d'après le CRC (PING_ACK)
    if (!f.origin && f.session_id != null) {
      const s = this.irs.get(f.session_id) || this.iss.get(f.session_id);
      if (s) f.origin = s.dx;
    }
    if (!f.origin && f.origin_crc) f.origin = this.crcCalls.get(f.origin_crc) || '';
    this.act('rx', f.name, { from: f.origin || '', snr, fo, grid: f.gridsquare, session: f.session_id, mode: r.m });
    if (f.origin && [FT.CQ, FT.QRV, FT.BEACON, FT.PING, FT.PING_ACK, FT.ARQ_SESSION_OPEN].indexOf(f.type) >= 0) {
      this.hear(f.origin, { snr, grid: f.gridsquare || (this.heard.get(f.origin) || {}).grid || '', type: f.name, away: f.flag ? !!f.flag.AWAY_FROM_KEY : false });
    }
    switch (f.type) {
      case FT.CQ: return this.onCq(f, snr);
      case FT.PING: return this.onPing(f, snr);
      case FT.PING_ACK:
        if (this.myAckCrcs.has(f.destination_crc) || this.myCrcs.has(f.destination_crc)) this.emit('pingack', { from: f.origin, snr: f.snr, grid: f.gridsquare, rxSnr: snr });
        return;
      case FT.ARQ_SESSION_OPEN: return this.irsOpen(f, snr);
      case FT.ARQ_SESSION_INFO: case FT.ARQ_BURST_FRAME: case FT.ARQ_STOP: {
        const s = this.irs.get(f.session_id);
        if (s) this.irsFrame(s, f, snr);
        return;
      }
      case FT.ARQ_SESSION_OPEN_ACK: case FT.ARQ_SESSION_INFO_ACK: case FT.ARQ_BURST_ACK: case FT.ARQ_STOP_ACK: {
        const s = this.iss.get(f.session_id);
        if (s) this.issFrame(s, f, snr);
        return;
      }
      default:
    }
  }
  onCq(f, snr) {
    if (!this.respondCq || this.arqRunning() || !this.autoOk()) return;
    // Réponse QRV après 0 à 5 s, canal libre (frame_handler_cq)
    const wait = Math.floor(Math.random() * 6) * 1000;
    setTimeout(() => {
      const go = () => {
        if (this.arqRunning() || !this.autoOk()) return;
        this.send(SIG, build(FT.QRV, { origin: callToBytes(this.full), gridsquare: encodeGrid(this.grid), snr: snrToByte(snr) }), 'QRV').catch(() => {});
      };
      if (this.channelBusy()) setTimeout(go, 3000); else go();
    }, wait);
  }
  onPing(f, snr) {
    if (!this.myCrcs.has(f.destination_crc) || this.arqRunning() || !this.autoOk()) return;
    this.send(SIG, build(FT.PING_ACK, { destination_crc: crc24(f.origin_crc), origin_crc: crc24(this.full), gridsquare: encodeGrid(this.grid), snr: snrToByte(snr) }), 'PING_ACK').catch(() => {});
  }

  // ------------------------------------------------------------------------------------------------- commandes
  cq() { return this.send(SIG, build(FT.CQ, { origin: callToBytes(this.full), gridsquare: encodeGrid(this.grid) }), 'CQ'); }
  beacon(away) { return this.send(SIG, build(FT.BEACON, { origin: callToBytes(this.full), gridsquare: encodeGrid(this.grid), flag: flagByte({ AWAY_FROM_KEY: !!away }, BEACON_FLAGS) }), 'BEACON'); }
  ping(dx) {
    const d = fullCall(dx);
    this.crcCalls.set(crc24(d).toString('hex'), d);
    return this.send(SIG, build(FT.PING, { destination_crc: crc24(d), origin_crc: crc24(this.full), origin: callToBytes(this.full) }), 'PING ' + d);
  }
  /** Message à envoyer : mis en file ; part dès que le canal est libre (aucune session ARQ en cours) */
  queueMessage(dx, body, attachments) {
    const dest = fullCall(dx);
    const ts = new Date(this.now()).toISOString().replace('Z', '+00:00');
    const m = { id: this.full + '_' + dest + '_' + ts, origin: this.full, destination: dest, body: String(body || ''), attachments: attachments || [],
      dir: 'tx', status: 'queued', at: this.now() };
    this.messages.push(m);
    this.emit('message', m);
    this.kick();
    return m;
  }
  resend(id) {
    const m = this.messages.find((x) => x.id === id && x.dir === 'tx');
    if (!m || m.status === 'transmitting') return;
    m.status = 'queued';
    this.emit('message', m);
    this.kick();
  }
  /** File des messages : un à la fois, après 0 à 10 s au hasard et 10 s de canal libre (command_message_send) */
  kick() {
    if (this.kickT || this.arqRunning()) return;
    const m = this.messages.find((x) => x.dir === 'tx' && x.status === 'queued');
    if (!m) return;
    if (this.canTx()) return;
    const wait = (this.fastStart ? 0 : Math.floor(Math.random() * 10)) * 1000;
    this.kickT = setTimeout(() => {
      this.kickT = null;
      const t0 = this.now();
      const check = () => {
        if (this.arqRunning() || this.canTx()) return;
        if (this.channelBusy()) { setTimeout(() => this.kick(), 2000); return; }
        if (this.now() - t0 < (this.fastStart ? 0 : 10000)) { this.kickT = setTimeout(() => { this.kickT = null; check(); }, 500); return; }
        if (m.status !== 'queued') return this.kick();
        this.issStart(m);
      };
      check();
    }, wait);
  }
  stopArq() {
    for (const s of this.iss.values()) if (['OPEN_SENT', 'INFO_SENT', 'BURST_SENT'].indexOf(s.state) >= 0) this.issAbort(s, true);
    for (const s of this.irs.values()) if (['OPEN_ACK_SENT', 'INFO_ACK_SENT', 'BURST_REPLY_SENT'].indexOf(s.state) >= 0) { s.abort = true; }
  }

  // ------------------------------------------------------------------------------------------------- session émise (ISS)
  issStart(m) {
    const data = deflate(msgPayload(m));
    const crc = crc32(data);
    let id = crc.readUInt32LE(0) % 256;
    while (this.iss.has(id) && ['FAILED', 'ABORTED', 'ENDED'].indexOf(this.iss.get(id).state) < 0) id = 1 + Math.floor(Math.random() * 255);
    const s = { id, dx: m.destination, msg: m, data, crc, total: data.length, type: TYPE.p2pmsg_zlib, state: 'NEW', speed: 0, confirmed: 0, expected: 0,
      started: this.now(), timer: null, retries: 0, snr: 0, fallbackDone: false };
    this.iss.set(id, s);
    m.status = 'transmitting';
    m.session = id;
    this.emit('message', m);
    this.crcCalls.set(crc24(s.dx).toString('hex'), s.dx);
    this.issProgress(s);
    const open = build(FT.ARQ_SESSION_OPEN, { destination_crc: crc24(s.dx), origin: callToBytes(this.full), session_id: u(id, 1), maximum_bandwidth: u(this.maxBw, 2), protocol_version: u(ARQ_PROTOCOL_VERSION, 1) });
    this.issTwr(s, [open], SIG, 4.5, 5, 'OPEN_SENT', 'ARQ_SESSION_OPEN');
  }
  /** Émission puis attente de la réponse, répétée (transmit_wait_and_retry) */
  issTwr(s, frames, mode, timeout, retries, state, label, isBurst) {
    clearTimeout(s.timer);
    s.state = state;
    s.twr = (s.twr || 0) + 1;
    const tag = s.twr;
    const attempt = (left) => {
      if (s.twr !== tag || ['ABORTED', 'ABORTING', 'ENDED', 'FAILED'].indexOf(s.state) >= 0 && s.state !== state) return;
      this.send(mode, frames, label).then(() => {
        if (s.twr !== tag) return;
        // Délai d'attente de FreeDATA, plus le retard de notre BF (réponse entendue plus tard chez nous)
        s.timer = setTimeout(() => {
          if (s.twr !== tag) return;
          left--;
          if (left > 0 && isBurst && left === 25 - 2 && s.speed > 0) {
            this.log('ARQ ' + s.dx + ' : repli sur le niveau de vitesse 0');
            s.speed = 0;
            return this.issSendData(s, { flag: {}, speed_level: 0 }, true);
          }
          if (left > 0) return attempt(left);
          this.issFailed(s);
        }, (timeout + this.latency() + 1) * 1000);
      }, () => { if (s.twr === tag) this.issFailed(s, 'émission refusée'); });
    };
    attempt(retries);
  }
  issFrame(s, f, snr) {
    s.snr = snr;
    const st = s.state;
    if (f.type === FT.ARQ_STOP_ACK) return this.issAborted(s);
    if (f.type === FT.ARQ_SESSION_OPEN_ACK && (st === 'OPEN_SENT' || st === 'INFO_SENT')) {
      if (f.flag && f.flag.ABORT) return this.issAborted(s);
      const info = build(FT.ARQ_SESSION_INFO, { session_id: u(s.id, 1), total_length: u(s.total, 4), total_crc: s.crc, snr: snrToByte(1), flag: Buffer.from([0]), data_type: u(s.type, 1) });
      return this.issTwr(s, [info], SIG, 4.5, 10, 'INFO_SENT', 'ARQ_SESSION_INFO');
    }
    if ((f.type === FT.ARQ_SESSION_INFO_ACK && (st === 'INFO_SENT' || st === 'BURST_SENT')) || (f.type === FT.ARQ_BURST_ACK && st === 'BURST_SENT')) return this.issSendData(s, f);
  }
  issSendData(s, f, fallback) {
    if (f.offset != null) s.expected = f.offset;
    if (['ABORTED', 'ABORTING'].indexOf(s.state) >= 0) return;
    if (f.speed_level != null && f.speed_level >= 0 && f.speed_level < SPEED.length) s.speed = f.speed_level;
    if (s.expected > s.total) s.confirmed = s.total;
    else if (!fallback) s.confirmed = s.expected;
    this.issProgress(s);
    const flag = f.flag || {};
    if (flag.ABORT) return this.issAborted(s);
    if (flag.FINAL) {
      if (s.confirmed === s.total && flag.CHECKSUM) return this.issEnded(s);
      return this.issFailed(s);
    }
    const mode = SPEED[s.speed].mode;
    const n = dataPerFrame(mode);
    const off = s.confirmed;
    const payload = s.data.subarray(off, off + n);
    s.expected = off + payload.length;
    const frame = build(FT.ARQ_BURST_FRAME, { session_id: u(s.id, 1), speed_level: u(s.speed, 1), offset: u(off, 4), data: payload }, BYTES[mode] - 2);
    this.issTwr(s, [frame], mode, 3.5, 25, 'BURST_SENT', 'ARQ_BURST_FRAME ' + mode, true);
  }
  issProgress(s) {
    this.emit('arq', { dir: 'tx', id: s.id, dx: s.dx, state: s.state, bytes: s.confirmed, total: s.total, speed: s.speed, mode: SPEED[s.speed].mode, snr: s.snr,
      bps: s.confirmed && this.now() > s.started ? Math.round(s.confirmed * 8 / ((this.now() - s.started) / 1000)) : 0, msg: s.msg && s.msg.id });
  }
  issEnded(s) {
    clearTimeout(s.timer); s.twr++;
    s.state = 'ENDED';
    s.confirmed = s.total;
    this.issProgress(s);
    s.msg.status = 'transmitted';
    s.msg.sentAt = this.now();
    s.msg.stats = { bytes: s.total, s: Math.round((this.now() - s.started) / 100) / 10 };
    this.emit('message', s.msg);
    setTimeout(() => this.kick(), 1000);
  }
  issFailed(s, why) {
    clearTimeout(s.timer); s.twr++;
    if (['ENDED', 'ABORTED'].indexOf(s.state) >= 0) return;
    s.state = 'FAILED';
    this.issProgress(s);
    if (s.msg) { s.msg.status = 'failed'; s.msg.why = why || ''; this.emit('message', s.msg); }
    setTimeout(() => this.kick(), 1000);
  }
  issAbort(s, sendStop) {
    clearTimeout(s.timer); s.twr++;
    s.state = 'ABORTING';
    this.issProgress(s);
    if (s.msg) { s.msg.status = 'failed'; s.msg.why = 'arrêté'; this.emit('message', s.msg); }
    if (sendStop) this.issTwr(s, [build(FT.ARQ_STOP, { session_id: u(s.id, 1) })], SIG, 4.5, 5, 'ABORTING', 'ARQ_STOP');
  }
  issAborted(s) {
    clearTimeout(s.timer); s.twr++;
    if (['ABORTED', 'ENDED'].indexOf(s.state) >= 0) return;
    s.state = 'ABORTED';
    this.issProgress(s);
    if (s.msg && s.msg.status !== 'transmitted') { s.msg.status = 'failed'; s.msg.why = s.msg.why || 'refusé par ' + s.dx; this.emit('message', s.msg); }
    setTimeout(() => this.kick(), 1000);
  }

  // ------------------------------------------------------------------------------------------------- session reçue (IRS)
  irsOpen(f, snr) {
    if (!this.myCrcs.has(f.destination_crc)) return;
    let s = this.irs.get(f.session_id);
    if (s) {
      if (s.state === 'FAILED' || s.state === 'ABORTED') s.state = 'NEW';
      else if (s.state === 'ENDED') { Object.assign(s, { state: 'NEW', received: 0, data: null, total: 0 }); }
    } else {
      if (this.arqRunning()) return this.log('Ouverture ARQ de ' + f.origin + ' ignorée : session déjà en cours');
      s = { id: f.session_id, dx: f.origin, state: 'NEW', received: 0, total: 0, data: null, speed: 0, prevSpeed: 0, started: this.now(), lastAt: this.now(), abort: false, snr };
      this.irs.set(s.id, s);
    }
    if (!this.autoOk()) return this.log('Ouverture ARQ de ' + f.origin + ' : réponses automatiques coupées (main, page FreeDATA, émission)');
    s.lastAt = this.now();
    s.snr = snr;
    s.maxBw = Math.min(f.maximum_bandwidth || 2438, this.maxBw || 2438);
    if (f.protocol_version !== ARQ_PROTOCOL_VERSION) { s.abort = true; s.state = 'ABORTED'; }
    const ack = build(FT.ARQ_SESSION_OPEN_ACK, { session_id: u(s.id, 1), origin: callToBytes(this.full), destination_crc: crc24(s.dx), version: u(ARQ_PROTOCOL_VERSION, 1), snr: snrToByte(1), flag: flagByte({ ABORT: s.abort }, ARQ_FLAGS) });
    this.irsTx(s, [ack], SIG, 'ARQ_SESSION_OPEN_ACK', 55);
    if (!s.abort) s.state = 'OPEN_ACK_SENT';
    this.irsProgress(s);
  }
  irsFrame(s, f, snr) {
    s.lastAt = this.now();
    s.snr = snr;
    const st = s.state;
    if (f.type === FT.ARQ_STOP && ['NEW', 'OPEN_ACK_SENT', 'INFO_ACK_SENT', 'BURST_REPLY_SENT', 'ENDED', 'ABORTED'].indexOf(st) >= 0) {
      // Accusé d'arrêt en signalisation (FreeDATA l'envoie en DATAC14, où il ne tient pas)
      this.irsTx(s, [build(FT.ARQ_STOP_ACK, { session_id: u(s.id, 1) })], SIG, 'ARQ_STOP_ACK', 0);
      s.state = 'ABORTED';
      return this.irsProgress(s);
    }
    if (f.type === FT.ARQ_SESSION_INFO && (st === 'OPEN_ACK_SENT' || st === 'INFO_ACK_SENT')) {
      if (s.received === 0) s.data = Buffer.alloc(f.total_length);
      s.total = f.total_length;
      s.totalCrc = f.total_crc;
      s.dataType = f.data_type;
      this.irsSpeed(s, null);
      const ack = build(FT.ARQ_SESSION_INFO_ACK, { session_id: u(s.id, 1), offset: u(s.received, 4), snr: snrToByte(1), speed_level: u(s.speed, 1), frames_per_burst: u(1, 1), flag: flagByte({ ABORT: s.abort }, ARQ_FLAGS) });
      this.irsTx(s, [ack], SIG, 'ARQ_SESSION_INFO_ACK', 55);
      if (!s.abort) s.state = 'INFO_ACK_SENT';
      return this.irsProgress(s);
    }
    if (f.type === FT.ARQ_BURST_FRAME && ['INFO_ACK_SENT', 'BURST_REPLY_SENT', 'ENDED', 'FAILED', 'RESUME'].indexOf(st) >= 0) {
      if (!s.data) return;
      if (f.offset !== s.received) s.received = Math.min(f.offset, s.total);
      const rest = s.total - s.received;
      const part = f.data.subarray(0, Math.max(0, Math.min(rest, f.data.length)));
      part.copy(s.data, f.offset);
      s.received = Math.min(s.total, f.offset + part.length);
      if (s.received < s.total) {
        this.irsSpeed(s, f);
        s.state = 'BURST_REPLY_SENT';
        this.irsProgress(s);
        return this.irsTx(s, [build(FT.ARQ_BURST_ACK, { session_id: u(s.id, 1), speed_level: u(s.speed, 1), flag: flagByte({ ABORT: s.abort }, ARQ_FLAGS) })], SIG_ACK, 'ARQ_BURST_ACK', 90);
      }
      const ok = crc32(s.data).toString('hex') === s.totalCrc;
      this.irsTx(s, [build(FT.ARQ_BURST_ACK, { session_id: u(s.id, 1), speed_level: u(s.speed, 1), flag: flagByte({ FINAL: true, CHECKSUM: ok }, ARQ_FLAGS) })], SIG_ACK, 'ARQ_BURST_ACK', 0);
      if (!ok) { s.state = 'FAILED'; s.received = 0; s.data = null; return this.irsProgress(s); }
      if (s.state === 'ENDED') return; // rafale répétée après la fin (accusé perdu) : déjà remis
      s.state = 'ENDED';
      this.irsProgress(s);
      this.irsDeliver(s);
    }
  }
  /** Niveau de vitesse selon le SNR mesuré (calibrate_speed_settings) */
  irsSpeed(s) {
    const snr = s.snr != null ? s.snr : -10;
    let lvl = 0;
    for (let i = SPEED.length - 1; i >= 0; i--) if (snr >= SPEED[i].minSnr && SPEED[i].bw <= (s.maxBw || 2438)) { lvl = i; break; }
    s.prevSpeed = s.speed;
    s.speed = lvl;
  }
  irsTx(s, frames, mode, label, waitS) {
    clearTimeout(s.timer);
    this.send(mode, frames, label).then(() => {
      if (!waitS) return;
      const at = s.lastAt;
      s.timer = setTimeout(() => {
        if (s.lastAt !== at || ['ABORTED', 'FAILED', 'ENDED'].indexOf(s.state) >= 0) return;
        s.state = 'FAILED';
        this.irsProgress(s);
      }, waitS * 1000);
    }, () => {});
  }
  irsProgress(s) {
    this.emit('arq', { dir: 'rx', id: s.id, dx: s.dx, state: s.state, bytes: s.received, total: s.total, speed: s.speed, mode: SPEED[s.speed].mode, snr: s.snr,
      bps: s.received && this.now() > s.started ? Math.round(s.received * 8 / ((this.now() - s.started) / 1000)) : 0 });
  }
  irsDeliver(s) {
    let raw = s.data;
    const t = s.dataType;
    try {
      if (t === TYPE.p2pmsg_zlib || t === TYPE.p2p_connection) raw = inflate(s.data);
      else if (t === TYPE.raw_gzip) raw = zlib.gunzipSync(s.data);
    } catch (e) { this.log('Message de ' + s.dx + ' illisible (décompression)'); }
    if (t === TYPE.p2pmsg_zlib) {
      let o = null;
      try { o = JSON.parse(raw.toString('utf8')); } catch (e) { o = null; }
      if (o && typeof o === 'object') {
        if (this.messages.some((m) => m.dir === 'rx' && m.id === o.id)) return;
        const m = { id: String(o.id || ''), origin: String(o.origin || s.dx), destination: String(o.destination || this.full), body: String(o.body == null ? '' : o.body),
          attachments: Array.isArray(o.attachments) ? o.attachments.filter((a) => a && typeof a === 'object').map((a) => ({ name: String(a.name || 'fichier'), type: String(a.type || ''), data: String(a.data || '') })) : [],
          dir: 'rx', status: 'received', at: this.now(), snr: s.snr, read: false };
        this.messages.push(m);
        return this.emit('message', m);
      }
    }
    // Données brutes (autre type) : montrées telles quelles
    const m = { id: s.dx + '_' + this.now(), origin: s.dx, destination: this.full, body: raw.toString('utf8').replace(/[^\x09\x0a\x0d\x20-\uffff]/g, '·').slice(0, 4000),
      attachments: [], dir: 'rx', status: 'received', at: this.now(), raw: true, snr: s.snr, read: false };
    this.messages.push(m);
    this.emit('message', m);
  }
}
const sameCall = (a, b) => String(a || '').split('-')[0].toUpperCase() === String(b || '').split('-')[0].toUpperCase();
const fullCall = (c) => { c = String(c || '').toUpperCase().trim(); return /-\d{1,2}$/.test(c) ? c : c + '-0'; };

module.exports = { FreeData, FT, FT_NAME, SPEED, BYTES, SIG, SIG_ACK, TYPE, build, parse, crc24, crc32, callToBytes, bytesToCall, encodeGrid, decodeGrid, snrToByte, snrFromByte, pyJson, msgPayload, deflate, inflate, dataPerFrame, fullCall, u };
