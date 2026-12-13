'use strict';
/*
 * sdr-agent.js — côté serveur de l'« Agent SDR » (agent/agent-sdr.js sur le PC de la station où tourne SDR++).
 *
 * L'agent lit l'IQ du récepteur SDR (RX888 MkII…) que SDR++ exporte en local (module IQ Exporter), calcule le spectre
 * sur place et n'envoie au serveur que les lignes demandées par les pages SDR ouvertes (une ligne par vue : bas, haut,
 * nombre de points). Le serveur rassemble les vues des pages, les transmet à l'agent et relaie chaque ligne aux pages
 * qui ont cette vue. Rien d'autre ne passe : l'agent ne commande ni le TRX ni le serveur.
 *
 * - Appairage : un administrateur demande un code (8 caractères, 15 minutes, une seule fois) dans la page SDR ;
 *   l'agent le présente une fois et reçoit un jeton propre à ce PC. Le serveur ne garde que l'empreinte SHA-256 du
 *   jeton (sdr-agents.json, jamais publié).
 * - Un seul agent en service à la fois (le dernier connecté remplace l'autre).
 */
const fs = require('fs');
const crypto = require('crypto');
const { EventEmitter } = require('events');

const AGENT_VERSION = 1; // version de agent/agent-sdr.js livrée avec ce serveur
const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const sha = (s) => crypto.createHash('sha256').update(String(s)).digest('hex');
const safeEq = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };
const clean = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f<>]/g, '').slice(0, n || 80);
const num = (v, lo, hi) => (Number.isFinite(v) && v >= lo && v <= hi ? v : null);

const VIEW_TTL = 45000;  // vue oubliée sans renouvellement (la page la renvoie toutes les 20 s)
const MAX_VIEWS = 16;    // vues différentes envoyées à l'agent au plus

class SdrAgents extends EventEmitter {
  /** @param {object} o  file, send(conn, msg), journal(type, data) */
  constructor(o) {
    super();
    this.o = o;
    this.reg = [];
    this.codes = new Map();  // code → { by, exp }
    this.live = null;        // { conn, id, name, v, info, since, ip }
    this.views = new Map();  // conn → [vue 0, vue 1] ; vue = { lo, hi, n, at, key } (page SDR : un panorama par VFO)
    this.ids = new Map();    // clé de vue → n° envoyé à l'agent
    this.byId = new Map();   // n° → clé
    this.seq = 0;
    this.fails = new Map();
    this.pushT = null;
    this.lastPush = '';
    try { const r = JSON.parse(fs.readFileSync(o.file, 'utf8')); if (Array.isArray(r)) this.reg = r; } catch (e) { /* aucun agent */ }
    setInterval(() => this.expire(), 10000).unref();
  }
  save() {
    const tmp = this.o.file + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(this.reg, null, 2) + '\n', { mode: 0o600 });
    fs.renameSync(tmp, this.o.file);
  }
  /** Code d'appairage (administrateur) : un seul valable à la fois */
  newCode(by) {
    for (const [k, v] of this.codes) if (v.by === by || v.exp < Date.now()) this.codes.delete(k);
    let code = '';
    const b = crypto.randomBytes(8);
    for (let i = 0; i < 8; i++) code += ALPHA[b[i] % 32];
    const exp = Date.now() + 15 * 60000;
    this.codes.set(code, { by, exp });
    return { code: code.slice(0, 4) + '-' + code.slice(4), exp };
  }
  limited(ip) { const f = this.fails.get(ip); return !!(f && f.until > Date.now()); }
  failed(ip) {
    const f = this.fails.get(ip);
    const n = (f && f.until > Date.now() - 600000 ? f.n : 0) + 1;
    this.fails.set(ip, { n, until: n >= 6 ? Date.now() + 10 * 60000 : 0 });
  }
  refuse(conn, msg) {
    this.o.send(conn, { t: 'sdr_agent_fail', msg });
    setTimeout(() => { try { conn.close(4003, 'agent refusé'); } catch (e) { /* fermée */ } }, 300);
  }
  /** Première trame d'une connexion d'agent : appairage (code) ou connexion (id + jeton) */
  accept(conn, m) {
    conn.isSdrAgent = true;
    if (this.limited(conn.ip)) return this.refuse(conn, 'trop d’essais, réessayez dans quelques minutes');
    if (m.t === 'sdr_agent_pair') {
      const code = String(m.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
      const p = this.codes.get(code);
      if (!p || p.exp < Date.now()) { this.failed(conn.ip); this.o.journal('sdr_agent_pair_fail', { ip: conn.ip }); return this.refuse(conn, 'code inconnu ou expiré (15 minutes) : demandez-en un nouveau dans la page SDR'); }
      this.codes.delete(code);
      const token = crypto.randomBytes(32).toString('base64url');
      const a = { id: crypto.randomBytes(9).toString('base64url'), name: clean(m.name, 40) || 'PC', by: p.by, hash: sha(token), created: Date.now(), seen: 0 };
      this.reg.push(a);
      this.save();
      this.o.journal('sdr_agent_paired', { by: p.by, name: a.name, ip: conn.ip });
      this.o.send(conn, { t: 'sdr_agent_paired', id: a.id, token });
      setTimeout(() => { try { conn.close(1000, 'appairé'); } catch (e) { /* fermée */ } }, 300);
      return;
    }
    const a = this.reg.find((x) => x.id === m.id);
    if (!a || !safeEq(a.hash, sha(m.token || ''))) { this.failed(conn.ip); this.o.journal('sdr_agent_refused', { ip: conn.ip }); return this.refuse(conn, 'appairage inconnu ou retiré : appairez de nouveau ce PC (code dans la page SDR)'); }
    if (this.live && this.live.conn !== conn) { const old = this.live.conn; this.live = null; try { old.close(4004, 'remplacé'); } catch (e) { /* fermée */ } }
    a.seen = Date.now();
    a.name = clean(m.name, 40) || a.name;
    this.save();
    this.live = { conn, id: a.id, name: a.name, v: Number(m.v) || 0, info: {}, since: Date.now(), ip: conn.ip };
    this.o.journal('sdr_agent_on', { name: a.name, ip: conn.ip });
    this.o.send(conn, { t: 'sdr_agent_ok', agentV: AGENT_VERSION });
    this.lastPush = '';
    this.pushViews(true);
    this.emit('change');
  }
  closed(conn) {
    if (this.live && this.live.conn === conn) {
      this.o.journal('sdr_agent_off', { name: this.live.name });
      this.live = null;
      this.emit('change');
    }
  }
  /** Trames de l'agent : état (sdr_info) et lignes du spectre (sdr_line) */
  onMsg(conn, m) {
    if (!this.live || this.live.conn !== conn) return;
    if (m.t === 'ping') return this.o.send(conn, { t: 'pong', ts: m.ts });
    if (m.t === 'sdr_info') {
      const i = {
        iq: !!m.iq,
        rate: num(m.rate, 0, 1e9), meas: num(m.meas, 0, 1e9), centre: num(m.centre, -1e9, 1e10),
        f0: num(m.f0, 0, 1e10), f1: num(m.f1, 0, 1e10), fft: num(m.fft, 0, 1 << 24), binHz: num(m.binHz, 0, 1e7),
        ips: num(m.ips, 0, 100), ms: num(m.ms, 0, 1e5), src: clean(m.src, 60), err: clean(m.err, 160)
      };
      const was = JSON.stringify(this.live.info);
      this.live.info = i;
      if (JSON.stringify(i) !== was) this.emit('change');
      return;
    }
    if (m.t === 'sdr_line') {
      const key = this.byId.get(m.id);
      if (!key || typeof m.d !== 'string' || m.d.length > 8192 || !/^[A-Za-z0-9+/=]*$/.test(m.d)) return;
      const lo = num(m.lo, -1e9, 1e10), hi = num(m.hi, -1e9, 1e10), db0 = num(m.db0, -400, 100), dbs = num(m.dbs, 0.01, 10);
      if (lo == null || hi == null || db0 == null || dbs == null) return;
      const out = [0, 1].map((w) => JSON.stringify({ t: 'sdr_line', lo, hi, db0, dbs, d: m.d, w }));
      const now = Date.now();
      for (const [c, vs] of this.views) for (let w = 0; w < 2; w++) { const v = vs[w]; if (v && v.key === key && now - v.at < VIEW_TTL && c.open && (c.backlog || 0) < 65536) c.send(out[w]); }
    }
  }
  /** Vue d'une page SDR : bas, haut (Hz), nombre de points, w = panorama (0 haut, 1 VFO B) ;
   *  on : false = plus de vue (sans w : plus aucune vue de cette page) */
  setView(conn, m) {
    const vs = this.views.get(conn) || [null, null];
    if (!m.on) {
      if (m.w == null) { if (this.views.delete(conn)) this.pushViews(); return; }
      const w = m.w === 1 ? 1 : 0;
      if (!vs[w]) return;
      vs[w] = null;
      if (!vs[0] && !vs[1]) this.views.delete(conn);
      return this.pushViews();
    }
    const w = m.w === 1 ? 1 : 0;
    const lo = Math.round(Number(m.lo)), hi = Math.round(Number(m.hi)), n = Math.round(Number(m.n));
    if (!Number.isFinite(lo) || !Number.isFinite(hi) || !(hi - lo >= 500) || lo < -1e9 || hi > 1e10 || !(n >= 64 && n <= 4096)) return;
    const key = lo + ':' + hi + ':' + n;
    const was = vs[w];
    vs[w] = { lo, hi, n, at: Date.now(), key };
    this.views.set(conn, vs);
    if (!was || was.key !== key) this.pushViews();
  }
  dropConn(conn) { if (this.views.delete(conn)) this.pushViews(); }
  expire() {
    const now = Date.now();
    let ch = false;
    for (const [c, vs] of this.views) {
      for (let w = 0; w < 2; w++) if (vs[w] && (now - vs[w].at > VIEW_TTL || !c.open)) { vs[w] = null; ch = true; }
      if (!vs[0] && !vs[1]) this.views.delete(c);
    }
    if (ch) this.pushViews();
  }
  /** Vues différentes vers l'agent (regroupées ; 100 ms d'attente pour ne pas envoyer chaque pas d'un glisser) */
  pushViews(now) {
    if (this.pushT && !now) return;
    clearTimeout(this.pushT);
    this.pushT = setTimeout(() => {
      this.pushT = null;
      const keys = [];
      for (const vs of this.views.values()) for (const v of vs) if (v && keys.indexOf(v.key) < 0 && keys.length < MAX_VIEWS) keys.push(v.key);
      // N° des vues : gardés tant que la vue existe ; les autres oubliés
      for (const [k, id] of this.ids) if (keys.indexOf(k) < 0) { this.ids.delete(k); this.byId.delete(id); }
      for (const k of keys) if (!this.ids.has(k)) { const id = this.seq = (this.seq % 65535) + 1; this.ids.set(k, id); this.byId.set(id, k); }
      const list = keys.map((k) => { const [lo, hi, n] = k.split(':').map(Number); return { id: this.ids.get(k), lo, hi, n }; });
      const s = JSON.stringify(list);
      if (s === this.lastPush) return;
      this.lastPush = s;
      if (this.live) this.o.send(this.live.conn, { t: 'sdr_views', views: list });
    }, now ? 0 : 100);
  }
  /** État public (dans « state ») : agent en service et ce qu'il couvre */
  pub() {
    if (!this.live) return this.reg.length ? { on: false } : null;
    const i = this.live.info || {};
    return { on: true, name: this.live.name, iq: !!i.iq, rate: i.rate, meas: i.meas, f0: i.f0, f1: i.f1, binHz: i.binHz, fft: i.fft, ips: i.ips, src: i.src, err: i.err, v: this.live.v, old: this.live.v < AGENT_VERSION };
  }
  /** Liste pour les administrateurs */
  list() {
    return this.reg.map((a) => ({ id: a.id, name: a.name, by: a.by, created: a.created, seen: a.seen, on: !!(this.live && this.live.id === a.id) }));
  }
  forget(id) {
    const i = this.reg.findIndex((a) => a.id === id);
    if (i < 0) return false;
    this.reg.splice(i, 1);
    this.save();
    if (this.live && this.live.id === id) { const c = this.live.conn; this.live = null; try { c.close(4005, 'appairage retiré'); } catch (e) { /* fermée */ } }
    this.emit('change');
    return true;
  }
}

module.exports = { SdrAgents, AGENT_VERSION };
