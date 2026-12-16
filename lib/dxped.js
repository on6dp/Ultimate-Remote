'use strict';
/*
 * dxped.js — DXpéditions annoncées (flux RSS « NG3K ADXO », Bill Feidt NG3K) pour le bandeau « Actualités DX » de la Carte DX.
 * Le flux RSS est fait pour être repris ; le bandeau cite sa source (NG3K ADXO) avec un lien vers la page d'ADXO.
 * Lu au plus toutes les 3 heures, et seulement quand une page le demande (GET /api/dxped).
 * Réponse : { generated, source, source_url, items: [ { call, country, start: "AAAA-MM-JJ", end, qsl, info, url } ] } :
 * les opérations en cours et celles qui commencent dans les 60 jours, triées par date de début.
 */

const URL_RSS = 'https://www.ng3k.com/adxo.xml';
const SOURCE_URL = 'https://www.ng3k.com/Misc/adxo.html';
const EVERY = 3 * 3600000;
const AHEAD = 60;
const MON = { Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6, Jul: 7, Aug: 8, Sep: 9, Oct: 10, Nov: 11, Dec: 12 };
// « Nov 28, 2026-Jan 31, 2027 », « Oct 25-Dec 20, 2026 », « Dec 6-15, 2026 », « Dec 8, 2026 », « Sept 3-9, 2026 »
const RX = /^([A-Z][a-z]{2})[a-z]*\.? (\d{1,2})(?:, (\d{4}))?(?:\s*-\s*(?:([A-Z][a-z]{2})[a-z]*\.? )?(\d{1,2}))?, (\d{4})$/;

const unxml = (s) => String(s || '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
  .replace(/&#0*39;|&apos;/g, "'").replace(/&#(\d+);/g, (x, n) => String.fromCharCode(+n)).replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const tag = (blk, n) => { const m = new RegExp('<' + n + '(?:\\s[^>]*)?>([\\s\\S]*?)</' + n + '>', 'i').exec(blk); return m ? unxml(m[1]) : ''; };
const iso = (y, m, d) => {
  const t = new Date(Date.UTC(y, m - 1, d));
  return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d ? t.toISOString().slice(0, 10) : null;
};

function parseDates(s) {
  const m = RX.exec(String(s || '').trim());
  if (!m || !MON[m[1]] || (m[4] && !MON[m[4]])) return null;
  const y2 = +m[6], m1 = MON[m[1]], d1 = +m[2];
  const m2 = m[4] ? MON[m[4]] : m1, d2 = m[5] ? +m[5] : d1;
  const y1 = m[3] ? +m[3] : (m1 * 100 + d1 > m2 * 100 + d2 ? y2 - 1 : y2);
  const a = iso(y1, m1, d1), b = iso(y2, m2, d2);
  return a && b && b >= a ? [a, b] : null;
}
function parseRss(xml) {
  const out = [];
  const re = /<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi;
  let m;
  while ((m = re.exec(String(xml || ''))) && out.length < 500) {
    const parts = tag(m[1], 'title').split('--').map((x) => x.trim());
    if (parts.length < 2 || parts[0].indexOf(':') < 0) continue;
    const i = parts[0].indexOf(':');
    const d = parseDates(parts[0].slice(i + 1));
    const call = (parts[1].split(/\s+/)[0] || '').toUpperCase();
    if (!d || !/^[A-Z0-9/]{3,15}$/.test(call)) continue;
    let qsl = '';
    for (const p of parts.slice(2)) if (/^qsl via:/i.test(p)) qsl = p.slice(p.indexOf(':') + 1).trim().slice(0, 60);
    const link = tag(m[1], 'link');
    out.push({
      call, country: parts[0].slice(0, i).trim().slice(0, 60), start: d[0], end: d[1], qsl,
      info: tag(m[1], 'description').replace(/^Source:.*?--\s*/, '').slice(0, 240),
      url: /^https:\/\/[^\s"<>]+$/.test(link) ? link.slice(0, 200) : ''
    });
  }
  return out;
}

class DxPed {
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
        const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 30000);
        let r;
        try { r = await (this.opt.fetch || fetch)(this.url, { headers: { 'User-Agent': 'UltimateRemote/' + (this.opt.version || '0') + ' (github.com/on6dp/Ultimate-Remote; DXpeditions ticker)', Accept: 'application/rss+xml, application/xml, text/xml' }, signal: ctl.signal }); } finally { clearTimeout(to); }
        if (!r.ok) throw new Error('HTTP ' + r.status);
        const txt = await r.text();
        if (txt.length > 4e6) throw new Error('réponse trop grande');
        const list = parseRss(txt);
        if (!list.length) throw new Error(/<rss|<channel/i.test(txt) ? 'aucune DXpédition lue' : 'format inattendu');
        this.list = list; this.at = Date.now(); this.err = '';
        if (this.opt.log) this.opt.log('[dxped] NG3K ADXO : ' + list.length + ' opérations lues');
      } catch (e) {
        this.err = (e && e.name === 'AbortError') ? 'pas de réponse' : /fetch failed|ENOTFOUND|ECONNREFUSED/i.test(String(e && e.message)) ? 'injoignable' : String((e && e.message) || e).slice(0, 80);
        if (this.opt.log) this.opt.log('[dxped] NG3K ADXO : ' + this.err);
      } finally {
        this.p = null;
      }
      return this.view();
    })();
    return this.p;
  }
  view() {
    const today = new Date().toISOString().slice(0, 10);
    const lim = new Date(Date.now() + AHEAD * 86400000).toISOString().slice(0, 10);
    const items = this.list.filter((x) => x.end >= today && x.start <= lim)
      .sort((a, b) => (a.start < b.start ? -1 : a.start > b.start ? 1 : a.call < b.call ? -1 : 1));
    return { generated: this.at ? new Date(this.at).toISOString().replace(/\.\d+Z$/, 'Z') : '', source: 'NG3K ADXO', source_url: SOURCE_URL, items, err: this.err || undefined };
  }
}

module.exports = { DxPed, parseRss, parseDates, URL_RSS };
