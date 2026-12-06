/*
 * manual-labels.js — aide en ligne traduite (help-nl.html…, help.html) : les noms des boutons et des champs cités
 * (<span class="k">, écrits en français dans le texte source) sont montrés tels que l'interface les affiche dans la langue de
 * la page, d'après le dictionnaire de l'interface (i18n-ui.js). Sans traduction connue : le libellé français, comme l'interface.
 */
(function () {
  'use strict';
  const COL = { en: 1, nl: 2, de: 3, es: 4, it: 5 };
  const col = COL[(document.documentElement.lang || 'fr').slice(0, 2)];
  if (!col) return;
  const SPLIT = /^([^\p{L}\p{N}«({<[]*)([\s\S]*?)([\s▾▸▴↗⤢…:.!?]*)$/u;
  const norm = (s) => String(s).replace(/[’‘`]/g, "'").replace(/\s+/g, ' ').trim().toLowerCase();
  const mid = (x) => { const m = SPLIT.exec(String(x == null ? '' : x)); return m ? m[2] : String(x); };
  const D = new Map();
  for (const e of window.RS_I18N_UI || []) if (Array.isArray(e) && e[0]) { const k = norm(mid(e[0])); if (k && !D.has(k)) D.set(k, e.map((x, i) => (i ? mid(x) : x))); }
  const R = [];
  for (const r of window.RS_I18N_RULES || []) { try { R.push([new RegExp(r[0], 'i'), r]); } catch (e) { /* règle invalide */ } }
  function look(core) {
    const e = D.get(norm(core));
    let t = e ? e[col] : null;
    if (t == null || t === '') {
      t = null;
      for (const [re, r] of R) { const m = re.exec(core); if (!m) continue; const o = r[col]; if (o) t = o.replace(/\$(\d)/g, (x, n) => (m[n] == null ? '' : m[n])); break; }
    }
    if (t == null) return null;
    if (core === core.toUpperCase() && core !== core.toLowerCase() && /\p{Ll}/u.test(t)) t = t.toUpperCase();
    else if (/^\p{Lu}/u.test(core) && /^\p{Ll}/u.test(t)) t = t.charAt(0).toUpperCase() + t.slice(1);
    return t;
  }
  document.querySelectorAll('span.k').forEach((el) => {
    if (el.children.length) return;
    const m = SPLIT.exec(el.textContent);
    if (!m || !m[2] || !/\p{L}/u.test(m[2])) return;
    const t = look(m[2]);
    if (t != null && t !== m[2]) { el.title = el.title || m[2]; el.textContent = m[1] + t + m[3]; unGloss(el, t); }
  });
  // « Libellé (traduction) » : la traduction entre parenthèses qui suit le libellé français devient inutile quand le
  // libellé est montré dans la langue de la page → retirée si elle dit la même chose (« (take control, top bar) » → « (top bar) »)
  function unGloss(el, t) {
    const n = el.nextSibling;
    if (!n || n.nodeType !== 3) return;
    const g = /^(\s*)\(([^()]{1,80})\)/.exec(n.nodeValue);
    if (!g) return;
    const a = norm(t).replace(/[.…:!?]+$/, ''), b = norm(g[2]);
    if (b === a) n.nodeValue = n.nodeValue.slice(g[0].length);
    else if (b.startsWith(a + ',')) n.nodeValue = g[1] + '(' + g[2].slice(g[2].indexOf(',') + 1).trim() + ')' + n.nodeValue.slice(g[0].length);
  }
})();
