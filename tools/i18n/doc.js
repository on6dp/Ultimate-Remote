'use strict';
/*
 * doc.js — traduction des documents longs (aide en ligne, guide administrateur) par segments, avec mémoire de traduction.
 *
 *   node tools/i18n/doc.js stat  help|guide                 nombre de segments, et ce qui manque dans chaque langue
 *   node tools/i18n/doc.js todo  help|guide LANGUE [N] [O]  N segments à traduire (JSON [{h, s}]), à partir du rang O
 *   node tools/i18n/doc.js add   help|guide LANGUE f.json   ajoute des traductions ({ h: texte } ou [{ h, t }]) à la mémoire
 *   node tools/i18n/doc.js build help|guide                 écrit les documents traduits (segments manquants : texte source)
 *
 * Sources : public/help.html (anglais) pour l'aide en néerlandais, allemand, espagnol et italien ; GUIDE-ADMINISTRATEUR.md
 * (français) pour le guide en anglais, néerlandais, allemand, espagnol et italien. Mémoire : tools/i18n/docs/DOC-LANGUE.json
 * (empreinte du segment source → traduction). Une mise à jour du document source ne demande que ses segments nouveaux.
 *
 * Aide (HTML) : un segment = une suite de texte et de balises en ligne (b, i, span, a, code, kbd…) entre deux balises de bloc.
 * Les libellés des boutons (<span class="k">) restent tels quels : manual-labels.js les montre dans la langue de la page.
 * Guide (Markdown) : un segment = une ligne (titre, paragraphe, élément de liste, ligne de tableau), hors blocs de code.
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.join(__dirname, '..', '..');
const MEM = path.join(__dirname, 'docs');
const DOCS = {
  help: { src: 'public/help.html', kind: 'html', langs: ['nl', 'de', 'es', 'it'], out: (l) => 'public/help-' + l + '.html' },
  guide: { src: 'GUIDE-ADMINISTRATEUR.md', kind: 'md', langs: ['en', 'nl', 'de', 'es', 'it'], out: (l) => 'docs/GUIDE-ADMIN-' + l.toUpperCase() + '.md' }
};
const INLINE = new Set(['a', 'b', 'i', 'em', 'strong', 'span', 'code', 'kbd', 'sup', 'sub', 'small', 'br', 'u', 'mark', 'abbr', 'img', 'wbr', 's', 'q', 'var', 'samp', 'time']);
const RAW = new Set(['script', 'style', 'pre']);
const norm = (s) => s.replace(/\s+/g, ' ').trim();
const hash = (s) => crypto.createHash('sha1').update(norm(s)).digest('hex').slice(0, 16);

/** HTML → morceaux : { seg: true, text } (à traduire) ou { seg: false, text } (tel quel) */
function splitHtml(src) {
  const out = [];
  const re = /<!--[\s\S]*?-->|<\/?([a-zA-Z][a-zA-Z0-9]*)\b[^>]*>/g;
  let pos = 0, run = '', raw = null, m;
  const flush = () => {
    if (!run) return;
    // espaces de début et de fin hors du segment
    const lead = run.match(/^\s*/)[0], trail = run.slice(lead.length).match(/\s*$/)[0];
    const core = run.slice(lead.length, run.length - trail.length);
    // Texte à traduire : hors libellés de boutons, code et touches (gardés tels quels)
    const plain = core.replace(/<span class="k">[\s\S]*?<\/span>|<code>[\s\S]*?<\/code>|<kbd>[\s\S]*?<\/kbd>/g, ' ').replace(/<[^>]+>/g, '').replace(/&[a-z#0-9]+;/gi, ' ');
    if (/[A-Za-zÀ-ÿ]{2,}/.test(plain)) { if (lead) out.push({ seg: false, text: lead }); out.push({ seg: true, text: core }); if (trail) out.push({ seg: false, text: trail }); } else out.push({ seg: false, text: run });
    run = '';
  };
  while ((m = re.exec(src))) {
    const text = src.slice(pos, m.index);
    const tag = (m[1] || '').toLowerCase();
    const isClose = m[0][1] === '/';
    if (raw) {
      run += text + m[0];
      if (isClose && tag === raw) { out.push({ seg: false, text: run }); run = ''; raw = null; }
      pos = re.lastIndex;
      continue;
    }
    run += text;
    if (m[0].startsWith('<!--')) { flush(); out.push({ seg: false, text: m[0] }); }
    else if (RAW.has(tag) && !isClose) { flush(); raw = tag; run = m[0]; }
    else if (INLINE.has(tag)) run += m[0];
    else { flush(); out.push({ seg: false, text: m[0] }); }
    pos = re.lastIndex;
  }
  run += src.slice(pos);
  flush();
  // <head> : seulement le titre se traduit (le reste tel quel)
  return out;
}
/** Markdown → morceaux : une ligne de texte = un segment (hors blocs de code, lignes de séparation de tableau, lignes vides) */
function splitMd(src) {
  const out = [];
  let code = false;
  const lines = src.split('\n');
  lines.forEach((line, i) => {
    const nl = i < lines.length - 1 ? '\n' : '';
    if (/^\s*```/.test(line)) { code = !code; out.push({ seg: false, text: line + nl }); return; }
    if (code || !line.trim() || /^\s*\|?[\s:|-]+\|?\s*$/.test(line) || /^\s*<!--.*-->\s*$/.test(line) || !/[A-Za-zÀ-ÿ]{2,}/.test(line.replace(/`[^`]*`/g, ''))) { out.push({ seg: false, text: line + nl }); return; }
    out.push({ seg: true, text: line });
    if (nl) out.push({ seg: false, text: nl });
  });
  return out;
}
const parts = (d) => { const src = fs.readFileSync(path.join(ROOT, d.src), 'utf8'); return d.kind === 'html' ? splitHtml(src) : splitMd(src); };
const memFile = (doc, l) => path.join(MEM, doc + '-' + l + '.json');
const loadMem = (doc, l) => { try { return JSON.parse(fs.readFileSync(memFile(doc, l), 'utf8')); } catch (e) { return {}; } };
const saveMem = (doc, l, m) => { fs.mkdirSync(MEM, { recursive: true }); const o = {}; for (const k of Object.keys(m).sort()) o[k] = m[k]; fs.writeFileSync(memFile(doc, l), JSON.stringify(o, null, 0).replace(/","/g, '",\n"') + '\n'); };
/** Contrôle d'une traduction : mêmes balises (noms et attributs href / class), mêmes `code` (Markdown) */
function check(kind, s, t) {
  if (kind === 'html') {
    const tags = (x) => (x.match(/<\/?[a-z][^>]*>/gi) || []).map((g) => g.replace(/\s+title="[^"]*"/i, '').replace(/\s+aria-label="[^"]*"/i, '').replace(/\s+alt="[^"]*"/i, '')).sort().join('|');
    if (tags(s) !== tags(t)) return 'balises différentes';
    const ks = (x) => (x.match(/<span class="k">[\s\S]*?<\/span>|<code>[\s\S]*?<\/code>|<kbd>[\s\S]*?<\/kbd>/g) || []).sort().join('|');
    if (ks(s) !== ks(t)) return 'libellé, code ou touche modifié';
  } else {
    const codes = (x) => (x.match(/`[^`]+`/g) || []).sort().join('|');
    if (codes(s) !== codes(t)) return 'code `…` modifié';
    const pre = (x) => (x.match(/^\s*(#{1,6} |[-*] |\d+\. |\|)?/) || [''])[0];
    if (pre(s) !== pre(t)) return 'début de ligne Markdown différent';
  }
  return null;
}

/** Aide traduite : langue de la page, liens des langues, libellés des boutons dans la langue (manual-labels.js) */
function htmlFix(s, l) {
  s = s.replace(/<html lang="en">/, '<html lang="' + l + '">');
  s = s.replace(/<nav><a href="\/aide"[\s\S]*?<\/nav>/, (nav) => {
    const back = (nav.match(/<a href="\/">[\s\S]*?<\/a>/) || [''])[0];
    return '<nav>' + LANG_LINKS.map(([k, href, name]) => '<a href="' + href + '"' + (k === l ? ' class="on"' : '') + ' lang="' + k + '">' + name + '</a>').join('') + back + '</nav>';
  });
  if (!/manual-labels\.js/.test(s)) s = s.replace('</body>', '<script src="/js/i18n-ui.js"></script>\n<script src="/js/manual-labels.js"></script>\n</body>');
  return s;
}
const LANG_LINKS = [['fr', '/aide', 'Français'], ['en', '/help', 'English'], ['nl', '/help-nl', 'Nederlands'], ['de', '/help-de', 'Deutsch'], ['es', '/help-es', 'Español'], ['it', '/help-it', 'Italiano']];
function mdFix(s, l) {
  const head = { en: 'English translation of', nl: 'Nederlandse vertaling van', de: 'Deutsche Übersetzung von', es: 'Traducción al español de', it: 'Traduzione italiana di' }[l];
  return '<!-- ' + head + ' GUIDE-ADMINISTRATEUR.md (tools/i18n/doc.js build guide) -->\n' + s;
}
function main() {
const [cmd, doc, lang, a4, a5] = process.argv.slice(2);
  const D = DOCS[doc];
  if (!D) { console.error('document : help ou guide'); process.exit(1); }
  const P = parts(D);
  const segs = P.filter((p) => p.seg);
  if (cmd === 'stat') {
    const uniq = new Map();
    for (const s of segs) uniq.set(hash(s.text), s.text);
    const chars = Array.from(uniq.values()).reduce((a, s) => a + s.length, 0);
    console.log(doc + ' : ' + segs.length + ' segments (' + uniq.size + ' différents, ' + Math.round(chars / 1000) + ' k caractères)');
    for (const l of D.langs) {
      const m = loadMem(doc, l);
      const miss = Array.from(uniq.keys()).filter((h) => !(h in m));
      console.log('  ' + l + ' : ' + (uniq.size - miss.length) + ' traduits, ' + miss.length + ' à faire (' + Math.round(miss.reduce((a, h) => a + uniq.get(h).length, 0) / 1000) + ' k caractères)');
    }
  } else if (cmd === 'todo') {
    const m = loadMem(doc, lang);
    const seen = new Set(), list = [];
    for (const s of segs) { const h = hash(s.text); if (seen.has(h) || h in m) continue; seen.add(h); list.push({ h, s: s.text }); }
    // N : nombre de segments, ou « 12000c » = jusqu'à 12 000 caractères ; sortie texte : « @@empreinte » puis le segment
    const off = Number(a5) || 0;
    let sel;
    if (/c$/.test(a4 || '')) { const max = parseInt(a4, 10); sel = []; let n = 0; for (const x of list.slice(off)) { if (sel.length && n + x.s.length > max) break; sel.push(x); n += x.s.length; } }
    else sel = list.slice(off, off + (Number(a4) || 40));
    console.log(sel.map((x) => '@@' + x.h + '\n' + x.s).join('\n'));
    console.error(sel.length + ' segments, ' + sel.reduce((a, x) => a + x.s.length, 0) + ' caractères ; reste ' + (list.length - off - sel.length) + ' après');
  } else if (cmd === 'add') {
    const m = loadMem(doc, lang);
    const src = new Map(segs.map((s) => [hash(s.text), s.text]));
    // Fichier texte : « @@empreinte » sur sa ligne, puis la traduction (une ou plusieurs lignes) ; ou JSON
    const raw = fs.readFileSync(a4, 'utf8');
    let add;
    if (/^\s*@@/.test(raw)) {
      add = {};
      const re = /^@@([0-9a-f]{16})[ \t]*\r?\n/gm;
      const marks = [];
      let mm;
      while ((mm = re.exec(raw))) marks.push([mm[1], mm.index, re.lastIndex]);
      marks.forEach(([h, , start], i) => { const end = i + 1 < marks.length ? marks[i + 1][1] : raw.length; add[h] = raw.slice(start, end).replace(/\r?\n$/, ''); });
    } else {
      add = JSON.parse(raw);
      if (Array.isArray(add)) { const o = {}; for (const x of add) o[x.h] = x.t; add = o; }
    }
    let ok = 0; const bad = [];
    for (const [h, t] of Object.entries(add)) {
      if (!src.has(h)) { bad.push(h + ' : segment inconnu'); continue; }
      const why = check(D.kind, src.get(h), String(t));
      if (why) { bad.push(h + ' : ' + why); continue; }
      m[h] = String(t); ok++;
    }
    saveMem(doc, lang, m);
    console.log(ok + ' ajoutés' + (bad.length ? ', refusés : \n  ' + bad.join('\n  ') : ''));
    if (bad.length) process.exitCode = 2;
  } else if (cmd === 'build') {
    for (const l of D.langs) {
      const m = loadMem(doc, l);
      let miss = 0;
      let txt = P.map((p) => { if (!p.seg) return p.text; const t = m[hash(p.text)]; if (t == null) { miss++; return p.text; } return t; }).join('');
      if (D.kind === 'html') txt = htmlFix(txt, l);
      else txt = mdFix(txt, l);
      const out = path.join(ROOT, D.out(l));
      fs.mkdirSync(path.dirname(out), { recursive: true });
      fs.writeFileSync(out, txt);
      console.log(D.out(l) + (miss ? ' (' + miss + ' segments encore dans la langue source)' : ' : complet'));
    }
  } else { console.error('commande : stat, todo, add, build'); process.exit(1); }
}
main();
