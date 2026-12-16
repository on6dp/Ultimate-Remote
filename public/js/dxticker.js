/* Bandeau défilant « Actualités DX » : DXpéditions en cours et à venir (source : NG3K ADXO).
 *
 *   <script src="https://cluster.op0p.be/ccuser/dxticker.js" defer></script>
 *
 * Attributs facultatifs de la balise <script> :
 *   data-src    adresse du fichier JSON (par défaut : data/dxped.json à côté de ce script)
 *   data-after  sélecteur CSS de l'élément après lequel placer le bandeau (par défaut : en haut de la page)
 *   data-lang   langue forcée (fr, en, nl, de, es, it) ; sinon celle de la page (<html lang>)
 * Le JSON : { generated, items: [ { call, country, start: "AAAA-MM-JJ", end, qsl, info, url } ] }
 */
(function () {
  'use strict';
  var me = document.currentScript;
  if (!me || window.__dxticker) return;
  window.__dxticker = true;
  var SRC = me.getAttribute('data-src') || new URL('data/dxped.json', me.src).href;
  var AFTER = me.getAttribute('data-after');
  var T = {
    fr: ['ACTUALITÉS DX', 'En l’air maintenant', 'Commence le', 'QSL via', 'Source : NG3K ADXO (DXpéditions annoncées)', 'Défilement en pause'],
    en: ['DX NEWS', 'On the air now', 'Starts on', 'QSL via', 'Source: NG3K ADXO (announced DX operations)', 'Scrolling paused'],
    nl: ['DX-NIEUWS', 'Nu in de lucht', 'Begint op', 'QSL via', 'Bron: NG3K ADXO (aangekondigde DX-activiteiten)', 'Gepauzeerd'],
    de: ['DX-NEWS', 'Jetzt QRV', 'Beginnt am', 'QSL via', 'Quelle: NG3K ADXO (angekündigte DX-Aktivitäten)', 'Angehalten'],
    es: ['NOTICIAS DX', 'En el aire ahora', 'Empieza el', 'QSL vía', 'Fuente: NG3K ADXO (operaciones DX anunciadas)', 'En pausa'],
    it: ['NOTIZIE DX', 'In aria adesso', 'Inizia il', 'QSL via', 'Fonte: NG3K ADXO (operazioni DX annunciate)', 'In pausa']
  };
  var CSS =
    '.dxtk{box-sizing:border-box;display:flex;align-items:center;gap:10px;margin:6px 10px;padding:5px 8px 5px 6px;min-height:38px;border-radius:999px;' +
    'background:linear-gradient(90deg,#0d2340,#163d66 55%,#0d2340);box-shadow:0 2px 8px rgba(0,0,0,.25),inset 0 0 0 1px rgba(111,214,255,.18);' +
    'font:700 15px/1.2 "Segoe UI",Arial,sans-serif;color:#fff;flex:none;overflow:hidden;position:relative;z-index:5}' +
    '.dxtk *{box-sizing:border-box}' +
    '.dxtk[hidden]{display:none}' +
    '.dxtk-lab{flex:none;padding:6px 14px;border-radius:999px;background:linear-gradient(#ffb43b,#f08c00);color:#1a1200;font-weight:900;font-size:13px;letter-spacing:1.6px;white-space:nowrap;box-shadow:0 0 0 2px rgba(255,180,59,.25)}' +
    '.dxtk-vp{flex:1;min-width:0;overflow:hidden;position:relative;-webkit-mask-image:linear-gradient(90deg,transparent,#000 3%,#000 97%,transparent);mask-image:linear-gradient(90deg,transparent,#000 3%,#000 97%,transparent)}' +
    '.dxtk-run{display:inline-flex;white-space:nowrap;will-change:transform;animation:dxtk-go var(--dxtk-d,60s) linear infinite}' +
    '.dxtk:hover .dxtk-run,.dxtk.dxtk-p .dxtk-run{animation-play-state:paused}' +   /* défile toujours, même si Windows coupe les animations ; arrêt sous la souris */
    '@keyframes dxtk-go{from{transform:translateX(0)}to{transform:translateX(-50%)}}' +
    '.dxtk-it{display:inline-flex;align-items:center;gap:7px;padding:0 4px;color:#fff;text-decoration:none;white-space:nowrap}' +
    '.dxtk-it:hover .dxtk-c{text-decoration:underline}' +
    '.dxtk-c{color:#ffd84a;font-weight:900;letter-spacing:.3px}' +
    '.dxtk-n{color:#fff}' +
    '.dxtk-d{color:#bcd8f2;font-weight:700}' +
    '.dxtk-on{width:8px;height:8px;border-radius:50%;background:#3ee06d;box-shadow:0 0 6px #3ee06d;flex:none}' +
    '.dxtk-sep{color:#38c8f5;padding:0 14px;font-size:11px}' +
    '.dxtk-src{flex:none;font-size:11px;font-weight:800;letter-spacing:.5px;color:#8fb6d8;text-decoration:none;padding:3px 8px;border-radius:999px;border:1px solid rgba(143,182,216,.35)}' +
    '.dxtk-src:hover{color:#fff}' +
    '@media (max-width:600px){.dxtk{font-size:13px}.dxtk-lab{font-size:11px;padding:5px 9px}.dxtk-src{display:none}}';

  function lang() {
    var l = (me.getAttribute('data-lang') || document.documentElement.lang || navigator.language || 'en').slice(0, 2).toLowerCase();
    return T[l] ? l : 'en';
  }
  function day(s) { var p = String(s || '').split('-'); return p.length === 3 ? new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])) : null; }
  function dates(it, l) {
    var a = day(it.start), b = day(it.end);
    if (!a || !b) return it.dates || '';
    try {
      var f = new Intl.DateTimeFormat(l, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
      return +a === +b ? f.format(a) : (f.formatRange ? f.formatRange(a, b) : f.format(a) + ' – ' + f.format(b));
    } catch (e) { return it.start + ' – ' + it.end; }
  }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }

  var bar, data = null;
  function render() {
    if (!bar || !data) return;
    var l = lang(), t = T[l];
    var today = new Date(); today = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
    var list = (data.items || []).filter(function (it) { var b = day(it.end); return b && +b >= today; });
    bar.innerHTML = '';
    bar.hidden = !list.length;
    if (!list.length) return;
    bar.appendChild(el('span', 'dxtk-lab', t[0]));
    var vp = el('div', 'dxtk-vp'), run = el('div', 'dxtk-run');
    for (var k = 0; k < 2; k++) {        // deux copies : la boucle ne montre jamais de trou
      list.forEach(function (it) {
        var on = +day(it.start) <= today;
        var a = el(it.url ? 'a' : 'span', 'dxtk-it');
        if (it.url) { a.href = it.url; a.target = '_blank'; a.rel = 'noopener'; }
        if (k) a.setAttribute('aria-hidden', 'true');
        a.title = [it.call + (it.country ? ' — ' + it.country : ''), on ? t[1] : t[2] + ' ' + dates({ start: it.start, end: it.start }, l),
          it.qsl ? t[3] + ' ' + it.qsl : '', it.info || ''].filter(Boolean).join('\n');
        if (on) a.appendChild(el('i', 'dxtk-on'));
        a.appendChild(el('span', 'dxtk-c', it.call));
        if (it.country) a.appendChild(el('span', 'dxtk-n', it.country));
        a.appendChild(el('span', 'dxtk-d', '· ' + dates(it, l)));
        run.appendChild(a);
        run.appendChild(el('span', 'dxtk-sep', '◆'));
      });
    }
    vp.appendChild(run); bar.appendChild(vp);
    var src = el('a', 'dxtk-src', 'NG3K'); src.href = 'https://www.ng3k.com/Misc/adxo.html'; src.target = '_blank'; src.rel = 'noopener'; src.title = t[4];
    bar.appendChild(src);
    requestAnimationFrame(function () {   // vitesse constante, environ 70 pixels par seconde
      var w = run.scrollWidth / 2 || 1000;
      run.style.setProperty('--dxtk-d', Math.max(20, Math.round(w / 70)) + 's');
    });
  }
  function mount() {
    var st = el('style'); st.textContent = CSS; document.head.appendChild(st);
    bar = el('div', 'dxtk'); bar.setAttribute('role', 'marquee'); bar.hidden = true;
    bar.addEventListener('focusin', function () { bar.classList.add('dxtk-p'); });
    bar.addEventListener('focusout', function () { bar.classList.remove('dxtk-p'); });
    var ref = AFTER && document.querySelector(AFTER);
    if (ref) ref.parentNode.insertBefore(bar, ref.nextSibling);
    else {
      document.body.insertBefore(bar, document.body.firstChild);
      // pages dont le contenu occupe 100 % de la hauteur (#root) : on lui retire la hauteur du bandeau
      var root = document.getElementById('root');
      if (root && /100%|100vh/.test(root.style.height || '')) {
        var fix = function () { root.style.height = 'calc(100% - ' + (bar.hidden ? 0 : bar.offsetHeight + 12) + 'px)'; };
        new ResizeObserver(fix).observe(bar); fix();
      }
    }
    new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    load();
    setInterval(load, 3600 * 1000);       // liste relue toutes les heures, sans recharger la page
    setInterval(render, 3600 * 1000);
  }
  function load() {
    fetch(SRC, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { if (j && j.items) { data = j; render(); } }).catch(function () { });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
