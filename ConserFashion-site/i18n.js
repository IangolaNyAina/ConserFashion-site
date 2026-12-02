/* =========================================================
   ConserFashion — EN / FR language switch
   English is the text written in the HTML. French lives in fr.js
   (window.CF_FR), keyed by the English text, so pages need no extra
   markup. When the same English words need two translations, the
   parent element names its own key with data-i18n="…".
   The choice is remembered across pages; ?lang=fr or ?lang=en wins.
   ========================================================= */
(function () {
  'use strict';

  var STORAGE_KEY = 'cf-lang';
  var root = document.documentElement;

  function norm(s) {
    return s.replace(/[‐‑]/g, '-').replace(/’/g, "'").replace(/\s+/g, ' ').trim();
  }
  // French typography: no-break space before : ; ! ? » and after «
  function frenchSpacing(s) {
    return s.replace(/ ([:;!?»])/g, ' $1').replace(/« /g, '« ');
  }

  var DICT = {};
  var source = window.CF_FR || {};
  Object.keys(source).forEach(function (k) { DICT[norm(k)] = frenchSpacing(source[k]); });

  // Snapshot the English once: text nodes, translatable attributes, title
  var texts = [];
  var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode: function (node) {
      var tag = node.parentNode && node.parentNode.nodeName;
      if (tag === 'SCRIPT' || tag === 'STYLE' || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    }
  });
  while (walker.nextNode()) texts.push({ node: walker.currentNode, en: walker.currentNode.nodeValue });

  var attrs = [];
  document.querySelectorAll('[alt], [placeholder], [aria-label], meta[name="description"]').forEach(function (el) {
    ['alt', 'placeholder', 'aria-label', 'content'].forEach(function (name) {
      if (el.hasAttribute(name) && (name !== 'content' || el.nodeName === 'META')) {
        attrs.push({ el: el, name: name, en: el.getAttribute(name) });
      }
    });
  });
  var titleEn = document.title;

  function translate(en, key) {
    var fr = DICT[key || norm(en)];
    if (fr === undefined) return null;
    return en.match(/^\s*/)[0] + fr + en.match(/\s*$/)[0];
  }

  function apply(lang) {
    var fr = lang === 'fr';
    var missing = [];
    texts.forEach(function (t) {
      var out = fr ? translate(t.en, t.node.parentNode.getAttribute && t.node.parentNode.getAttribute('data-i18n')) : t.en;
      if (out === null) { missing.push(norm(t.en)); out = t.en; }
      t.node.nodeValue = out;
    });
    attrs.forEach(function (a) {
      a.el.setAttribute(a.name, fr ? (translate(a.en) || a.en) : a.en);
    });
    document.title = fr ? (translate(titleEn) || titleEn) : titleEn;
    root.lang = lang;
    document.querySelectorAll('[data-lang]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-lang') === lang));
    });
    if (fr && missing.length) console.debug('[i18n] kept in English:', missing);
  }

  function remember(lang) {
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) { /* private mode: the switch still works on this page */ }
  }

  function initialLang() {
    var forced = location.search.match(/[?&]lang=(fr|en)\b/);
    if (forced) { remember(forced[1]); return forced[1]; }
    try { return localStorage.getItem(STORAGE_KEY) === 'fr' ? 'fr' : 'en'; } catch (e) { return 'en'; }
  }

  document.addEventListener('click', function (event) {
    var btn = event.target.closest('[data-lang]');
    if (!btn) return;
    remember(btn.getAttribute('data-lang'));
    apply(btn.getAttribute('data-lang'));
  });

  var lang = initialLang();
  if (lang === 'fr') apply('fr');
  root.classList.remove('lang-pending');
})();
