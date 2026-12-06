/*
 * i18n.js — langue de l'interface (bouton 🌐 à gauche de « Suivre l'opérateur »).
 * Les pages sont écrites en français ; dans une autre langue, les textes affichés (boutons, libellés, menus, titres de
 * colonnes, textes d'exemple des cases) sont remplacés à la volée d'après le dictionnaire i18n-ui.js, y compris ceux que les
 * pages changent ensuite (MutationObserver). Rien n'est changé dans les données (indicatifs, messages décodés, carnet…) :
 * seul un texte identique à une entrée du dictionnaire est traduit. Retour au français : les textes d'origine sont remis.
 * Langue gardée dans ce navigateur (localStorage « rs_lang ») et suivie en direct par toutes les pages ouvertes.
 * Aide : /aide en français, /help en anglais, /help-nl, /help-de, /help-es, /help-it dans les autres langues.
 */
(function () {
  'use strict';
  const KEY = 'rs_lang';
  const LANGS = [['fr', 'Français'], ['en', 'English'], ['nl', 'Nederlands'], ['de', 'Deutsch'], ['es', 'Español'], ['it', 'Italiano']];
  const COL = { en: 1, nl: 2, de: 3, es: 4, it: 5 };
  let lang = 'fr';
  try { const v = localStorage.getItem(KEY); if (v && COL[v]) lang = v; } catch (e) { /* stockage bloqué */ }

  // ------------------------------------------------------------------ dictionnaire
  // Symboles autour du texte (🏆 … ▾, « … », …) gardés tels quels ; « : » « ? » « ! » sans espace avant hors du français
  const SPLIT = /^([^\p{L}\p{N}«({<[]*)([\s\S]*?)([\s▾▸▴↗⤢…:.!?]*)$/u;
  const norm = (s) => String(s).replace(/[’‘`]/g, "'").replace(/\s+/g, ' ').trim().toLowerCase();
  let D = null, R = null;
  function load() {
    if (D) return;
    D = new Map();
    // Entrées rangées sans les symboles et la ponctuation autour (« : … », « …. », « ▾ ») : ceux du texte de la page sont gardés
    const mid = (x) => { const m = SPLIT.exec(String(x == null ? '' : x)); return m ? m[2] : String(x); };
    for (const e of window.RS_I18N_UI || []) if (Array.isArray(e) && e[0]) { const k = norm(mid(e[0])); if (k && !D.has(k)) D.set(k, e.map((x, i) => (i ? mid(x) : x))); }
    R = [];
    for (const r of window.RS_I18N_RULES || []) { try { R.push([new RegExp(r[0], 'i'), r]); } catch (e) { /* règle invalide */ } }
  }
  const hasL = /\p{L}/u;
  function look(core) {
    const k = norm(core);
    if (!k) return null;
    let t = null;
    const e = D.get(k);
    if (e) t = e[COL[lang]];
    if (t == null || t === '') {
      t = null;
      for (const [re, r] of R) {
        const m = re.exec(core);
        if (!m) continue;
        const o = r[COL[lang]];
        if (o != null && o !== '') t = o.replace(/\$(\d)/g, (x, n) => (m[n] == null ? '' : m[n]));
        break;
      }
    }
    if (t == null) return null;
    // Texte d'origine en capitales (PRENDRE LA MAIN) : traduction en capitales
    if (core === core.toUpperCase() && core !== core.toLowerCase() && /\p{Ll}/u.test(t)) t = t.toUpperCase();
    // Texte d'origine qui commence par une capitale (« Tous les spots ») : la traduction aussi (« All spots »)
    else if (/^\p{Lu}/u.test(core) && /^\p{Ll}/u.test(t)) t = t.charAt(0).toUpperCase() + t.slice(1);
    return t;
  }
  function tr(src) {
    const m = SPLIT.exec(src);
    if (!m || !m[2] || !hasL.test(m[2])) return null;
    const t = look(m[2]);
    if (t == null) return null;
    return m[1] + t + m[3].replace(/^\s+(?=[:!?])/, '');
  }

  // ------------------------------------------------------------------ remplacement dans la page
  const SKIP = 'script,style,textarea,code,pre,[contenteditable],[data-noi18n]';
  const ATTRS = ['placeholder', 'label', 'title']; // title : les infobulles (0.44.43)
  const O = new Map();   // nœud texte → texte d'origine (français)
  const W = new Map();   // nœud texte → texte écrit par nous
  const OA = new Map();  // élément → { attribut: [origine, écrit] }
  function txt(n) {
    const cur = n.data;
    if (W.get(n) === cur) return;
    if (!hasL.test(cur)) return;
    const lead = /^\s*/.exec(cur)[0], tail = /\s*$/.exec(cur)[0];
    const t = tr(cur.slice(lead.length, cur.length - tail.length));
    if (t == null) { O.delete(n); W.delete(n); return; }
    const v = lead + t + tail;
    if (v === cur) return;
    O.set(n, cur);
    W.set(n, v);
    n.data = v;
  }
  function attr(el, a) {
    const cur = el.getAttribute(a);
    if (cur == null) return;
    const s = OA.get(el) || {};
    if (s[a] && s[a][1] === cur) return;
    let t = tr(cur.trim());
    // Infobulle faite de morceaux « … — … » (ex. titre de colonne + aide pour la déplacer) : chaque morceau traduit à part
    if (t == null && cur.indexOf(' — ') > 0) {
      const parts = cur.trim().split(' — '), tp = parts.map((p) => tr(p));
      if (tp.some((x) => x != null)) t = parts.map((p, i) => (tp[i] == null ? p : tp[i])).join(' — ');
    }
    if (t == null) { if (s[a]) delete s[a]; return; }
    s[a] = [cur, t];
    OA.set(el, s);
    el.setAttribute(a, t);
  }
  function el(e) { for (const a of ATTRS) if (e.hasAttribute(a)) attr(e, a); }
  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { if (root.parentElement && !root.parentElement.closest(SKIP)) txt(root); return; }
    if (root.nodeType !== 1 || root.closest(SKIP)) return;
    el(root);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (n.nodeType === 1 && n.matches(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT)
    });
    let n;
    while ((n = w.nextNode())) { if (n.nodeType === 3) txt(n); else el(n); }
  }
  let obs = null;
  function start() {
    if (obs || !document.body) return;
    obs = new MutationObserver((recs) => {
      for (const r of recs) {
        if (r.type === 'characterData') { const p = r.target.parentElement; if (p && !p.closest(SKIP)) txt(r.target); }
        else if (r.type === 'attributes') { if (!r.target.closest(SKIP)) attr(r.target, r.attributeName); }
        else for (const a of r.addedNodes) walk(a);
      }
    });
    obs.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    // Titre de l'onglet du navigateur
    titleTr();
  }
  function stop() { if (obs) { obs.disconnect(); obs = null; } }
  function restore() {
    for (const [n, o] of O) if (n.isConnected && W.get(n) === n.data) n.data = o;
    O.clear(); W.clear();
    for (const [e, s] of OA) for (const a in s) if (e.getAttribute(a) === s[a][1]) e.setAttribute(a, s[a][0]);
    OA.clear();
    if (titleOrig != null) { document.title = titleOrig; titleOrig = null; }
  }
  let titleOrig = null;
  function titleTr() {
    if (lang === 'fr') return;
    const cur = document.title;
    const base = titleOrig != null && cur === titleDone ? titleOrig : cur;
    // « Ultimate Remote — Carte DX » : chaque morceau traduit à part (le nom reste)
    const parts = base.split(' — ');
    const tp = parts.map((p) => tr(p));
    if (tp.every((x) => x == null)) return;
    titleOrig = base;
    titleDone = parts.map((p, i) => (tp[i] == null ? p : tp[i])).join(' — ');
    document.title = titleDone;
  }
  let titleDone = null;
  // Nœuds retirés de la page : oubliés de temps en temps
  setInterval(() => { for (const n of O.keys()) if (!n.isConnected) { O.delete(n); W.delete(n); } for (const e of OA.keys()) if (!e.isConnected) OA.delete(e); titleTr(); }, 30000);

  // Aide dans la langue choisie (traduite : néerlandais, allemand, espagnol, italien ; anglais)
  function helpLinks() {
    for (const a of document.querySelectorAll('a[href]')) {
      const h = a.getAttribute('href');
      if (!a.dataset.hrefFr && /^\/aide(\.html)?(#|$)/.test(h)) a.dataset.hrefFr = h;
      if (!a.dataset.hrefFr) continue;
      a.setAttribute('href', lang === 'fr' ? a.dataset.hrefFr : a.dataset.hrefFr.replace(/^\/aide(\.html)?/, lang === 'en' ? '/help' : '/help-' + lang));
    }
  }

  // ------------------------------------------------------------------ bouton 🌐
  const FOLLOW = ['dgFollow', 'ssFollow', 'followBtn', 'cwFollow', 'clLang'];
  function button() {
    // Dashboard et face avant : juste à droite de votre indicatif (#meCall) ; ailleurs : juste à gauche de « Suivre l'opérateur »
    const mc = document.getElementById('meCall');
    const after = mc && mc.offsetParent !== null ? mc : null;
    const fol = after ? null : FOLLOW.map((id) => document.getElementById(id)).find((x) => x && x.offsetParent !== null) || FOLLOW.map((id) => document.getElementById(id)).find(Boolean);
    let w = document.getElementById('rsLangW');
    if (!fol && !after) { if (w) w.hidden = true; return; }
    if (!w) {
      w = document.createElement('span');
      w.id = 'rsLangW';
      w.className = 'rs-langw';
      w.setAttribute('data-noi18n', '');
      w.innerHTML = '<button type="button" class="btn rs-langb" id="rsLangBtn" aria-haspopup="true" aria-expanded="false"></button><span class="rs-langm" role="menu" hidden></span>';
      const m = w.querySelector('.rs-langm');
      for (const [k, name] of LANGS) {
        const b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('role', 'menuitemradio');
        b.dataset.l = k;
        b.innerHTML = '<b></b><span></span>';
        b.firstChild.textContent = k.toUpperCase();
        b.lastChild.textContent = name;
        m.appendChild(b);
      }
      const btn = w.querySelector('.rs-langb');
      const show = (on) => { m.hidden = !on; btn.setAttribute('aria-expanded', String(on)); };
      btn.addEventListener('click', (e) => { e.stopPropagation(); show(m.hidden); });
      m.addEventListener('click', (e) => { const b = e.target.closest('button[data-l]'); if (!b) return; e.stopPropagation(); show(false); set(b.dataset.l); });
      document.addEventListener('click', (e) => { if (!m.hidden && !e.target.closest('#rsLangW')) show(false); });
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape') show(false); });
    }
    w.hidden = false;
    // Ces boutons changent de place après le chargement de la page : on vérifie à chaque passage
    if (after) { if (after.nextElementSibling !== w) after.parentNode.insertBefore(w, after.nextSibling); }
    else if (w.nextElementSibling !== fol || w.parentNode !== fol.parentNode) fol.parentNode.insertBefore(w, fol);
    label();
  }
  function label() {
    const b = document.getElementById('rsLangBtn');
    if (!b) return;
    const t = '🌐 ' + lang.toUpperCase() + ' ▾';
    if (b.textContent !== t) b.textContent = t;
    b.title = (LANGS.find((x) => x[0] === lang) || LANGS[0])[1] + ' — langue de l’interface / interface language';
    document.querySelectorAll('#rsLangW [data-l]').forEach((x) => x.setAttribute('aria-checked', String(x.dataset.l === lang)));
  }

  // ------------------------------------------------------------------ changement de langue
  function apply() {
    document.documentElement.lang = lang;
    restore();
    if (lang === 'fr') stop();
    else { load(); walk(document.body); start(); }
    helpLinks();
    label();
  }
  function set(l) {
    if (!COL[l] && l !== 'fr') return;
    lang = l;
    try { localStorage.setItem(KEY, l); } catch (e) { /* stockage bloqué */ }
    apply();
  }
  // Langue changée dans une autre page (dashboard, page des modes, face avant…) : suivie ici
  window.addEventListener('storage', (e) => { if (e.key === KEY) { const v = e.newValue && COL[e.newValue] ? e.newValue : 'fr'; if (v !== lang) { lang = v; apply(); } } });
  function boot() {
    if (lang !== 'fr') apply(); else helpLinks();
    button();
    setInterval(() => { button(); if (lang !== 'fr') helpLinks(); }, 1000);
  }
  window.RSI18N = { lang: () => lang, set, t: (s) => (lang === 'fr' ? s : (load(), tr(String(s)) || s)) };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
