'use strict';
/*
 * contests.js — « WA7BNM Contest Calendar » (contestcalendar.com, Bruce Horn WA7BNM) pour la page Carte DX.
 * Ses conditions d'utilisation permettent d'afficher le flux RSS (les concours des 8 prochains jours) sur le site d'un club,
 * avec le titre « WA7BNM Contest Calendar » et des liens vers son site : c'est ce que fait la page (chaque concours renvoie
 * à sa fiche sur contestcalendar.com). Le flux est lu au plus toutes les 6 heures, et seulement quand une page le demande.
 * Concours : { t (nom), link (fiche), start, end (ms), segs: [{ s, e, note }] } — note = CW, SSB… quand le flux la donne.
 */

const URL_RSS = 'https://www.contestcalendar.com/calendar.rss';
const EVERY = 6 * 3600000;
const MON = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };

const unxml = (s) => String(s || '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
  .replace(/&#0*39;|&apos;/g, "'").replace(/&#(\d+);/g, (x, n) => String.fromCharCode(+n)).replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const tag = (blk, n) => { const m = new RegExp('<' + n + '(?:\\s[^>]*)?>([\\s\\S]*?)</' + n + '>', 'i').exec(blk); return m ? unxml(m[1]) : ''; };

// Le flux ne donne pas l'année : celle qui met la date le plus près d'aujourd'hui
function when(mon, day, hhmm, now) {
  if (MON[mon] === undefined) return null;
  const y = new Date(now).getUTCFullYear();
  let best = null;
  for (const yy of [y - 1, y, y + 1]) {
    const t = Date.UTC(yy, MON[mon], +day, +hhmm.slice(0, 2), +hhmm.slice(2, 4));
    if (best === null || Math.abs(t - now) < Math.abs(best - now)) best = t;
  }
  return best;
}
// « 0200Z-0330Z, Dec 2 » | « 0700Z, Aug 12 to 0700Z, Aug 14 » | « 0800Z-0829Z (CW), Aug 11 and 0830Z-0859Z (SSB), Aug 11 »
function parseWhen(desc, now) {
  const segs = [];
  for (const part of String(desc || '').split(/\s+and\s+/i)) {
    const p = part.trim();
    let m = /^(\d{4})Z\s*-\s*(\d{4})Z(?:\s*\(([^)]*)\))?,\s*([A-Z][a-z]{2})\.?\s+(\d{1,2})$/.exec(p);
    if (m) {
      const s = when(m[4], m[5], m[1], now);
      let e = when(m[4], m[5], m[2], now);
      if (s == null || e == null) continue;
      if (e <= s) e += 86400000; // passe minuit
      segs.push({ s, e, note: m[3] || '' });
      continue;
    }
    m = /^(\d{4})Z(?:\s*\(([^)]*)\))?,\s*([A-Z][a-z]{2})\.?\s+(\d{1,2})\s+to\s+(\d{4})Z(?:\s*\(([^)]*)\))?,\s*([A-Z][a-z]{2})\.?\s+(\d{1,2})$/.exec(p);
    if (m) {
      const s = when(m[3], m[4], m[1], now);
      let e = when(m[7], m[8], m[5], now);
      if (s == null || e == null) continue;
      if (e <= s) e += 365 * 86400000; // fin d'année
      segs.push({ s, e, note: m[2] || m[6] || '' });
    }
  }
  return segs;
}
function parseRss(xml, now) {
  const out = [];
  const re = /<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi;
  let m;
  while ((m = re.exec(String(xml || ''))) && out.length < 200) {
    const t = tag(m[1], 'title').slice(0, 120), d = tag(m[1], 'description'), link = tag(m[1], 'link');
    if (!t) continue;
    const segs = parseWhen(d, now);
    if (!segs.length) continue;
    out.push({ t, link: /^https:\/\/(www\.)?contestcalendar\.com\//.test(link) ? link.slice(0, 200) : 'https://www.contestcalendar.com/', start: Math.min(...segs.map((x) => x.s)), end: Math.max(...segs.map((x) => x.e)), segs });
  }
  out.sort((a, b) => a.start - b.start || a.end - b.end);
  return out;
}

class Contests {
  constructor(opt) {
    this.opt = opt || {};
    this.url = this.opt.url || URL_RSS;
    this.list = [];
    this.at = 0; // dernière lecture réussie
    this.tried = 0;
    this.err = '';
    this.p = null;
  }
  // Liste à jour (lue au plus toutes les 6 h ; après un échec, nouvel essai au plus tôt 20 min plus tard)
  get() {
    const now = Date.now();
    const fresh = this.at && now - this.at < EVERY;
    if (fresh || this.p || (this.tried && now - this.tried < 20 * 60000)) return this.p || Promise.resolve(this.view());
    this.tried = now;
    this.p = (async () => {
      try {
        const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 20000);
        let r;
        try { r = await (this.opt.fetch || fetch)(this.url, { headers: { 'User-Agent': 'RemoteStation/' + (this.opt.version || '0') + ' (club ON5VL, github.com/on6dp/Ultimate-Remote)', Accept: 'application/rss+xml, application/xml, text/xml' }, signal: ctl.signal }); } finally { clearTimeout(to); }
        if (!r.ok) throw new Error('HTTP ' + r.status);
        const txt = await r.text();
        if (txt.length > 2e6) throw new Error('réponse trop grande');
        const list = parseRss(txt, Date.now());
        if (!list.length && !/<rss|<channel/i.test(txt)) throw new Error('format inattendu');
        this.list = list; this.at = Date.now(); this.err = '';
        if (this.opt.log) this.opt.log('[concours] WA7BNM Contest Calendar : ' + list.length + ' concours lus');
      } catch (e) {
        this.err = (e && e.name === 'AbortError') ? 'pas de réponse' : /fetch failed|ENOTFOUND|ECONNREFUSED/i.test(String(e && e.message)) ? 'injoignable' : String((e && e.message) || e).slice(0, 80);
        if (this.opt.log) this.opt.log('[concours] WA7BNM Contest Calendar : ' + this.err);
      } finally {
        this.p = null;
      }
      return this.view();
    })();
    return this.p;
  }
  view() {
    const now = Date.now();
    return { list: this.list.filter((c) => c.end > now), at: this.at, err: this.err };
  }
}

module.exports = { Contests, parseRss, parseWhen, URL_RSS };
