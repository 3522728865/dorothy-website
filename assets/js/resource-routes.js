/* Share-link entry points for the independent FAQ and How It Works pages.
   Examples:
     ?page=faq&lang=zh        #/faq        #/faq/zh
     ?page=how-it-works&lang=en            #/how-it-works/en

   This script only redirects the browser to an existing static HTML page.
   It never swaps text inside a page and it leaves normal home-page visits alone. */
(function () {
  'use strict';

  var allowedPages = ['faq', 'how-it-works'];
  var allowedLangs = ['zh', 'en', 'es', 'ja'];
  var script = document.currentScript;
  var fallbackLang = script && script.getAttribute('data-route-default');
  if (allowedLangs.indexOf(fallbackLang) === -1) fallbackLang = 'zh';
  var prefix = (script && script.getAttribute('data-route-prefix')) || '';

  var params = new URLSearchParams(window.location.search);
  var page = (params.get('page') || '').trim().toLowerCase();
  var lang = (params.get('lang') || '').trim().toLowerCase();

  // Also accept the compact hash form used by static single-page demos.
  if (allowedPages.indexOf(page) === -1) {
    var hashParts = (window.location.hash || '').replace(/^#\/?/, '').split('/').filter(Boolean);
    if (hashParts.length >= 1 && hashParts.length <= 2) {
      page = hashParts[0].toLowerCase();
      if (!lang) lang = (hashParts[1] || '').toLowerCase();
    }
  }

  if (allowedPages.indexOf(page) === -1) return;
  if (allowedLangs.indexOf(lang) === -1) lang = fallbackLang;

  window.location.replace(prefix + page + '-' + lang + '.html');
})();
