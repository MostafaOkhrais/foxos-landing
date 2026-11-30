'use strict';
(function () {
  var root = document.documentElement;

  /* ── اللغة: العربيةُ افتراضيٌّ، وتُحفَظُ المفضّلةُ إن أمكن ── */
  var TITLES = {
    ar: 'Fox OS — نظام إدارة الصيدلية لويندوز | يعمل على جهازك وبلا إنترنت',
    en: 'Fox OS — Pharmacy management software for Windows | Runs offline on your PC'
  };
  function setLang(lang) {
    root.lang = lang;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = TITLES[lang];
    document.querySelectorAll('img[data-alt-en]').forEach(function (img) {
      if (!img.hasAttribute('data-alt-ar')) img.setAttribute('data-alt-ar', img.getAttribute('alt') || '');
      img.setAttribute('alt', lang === 'en' ? img.getAttribute('data-alt-en') : img.getAttribute('data-alt-ar'));
    });
    try { localStorage.setItem('foxos-lang', lang); } catch (e) { /* التخزينُ غيرُ متاح */ }
  }
  var saved = null;
  try { saved = localStorage.getItem('foxos-lang'); } catch (e) { /* تجاهُل */ }
  var initial = saved === 'en' ? 'en' : 'ar';
  if (initial === 'en') setLang('en');
  document.getElementById('lang').addEventListener('click', function () {
    setLang(root.lang === 'ar' ? 'en' : 'ar');
  });

  /* ── التبويبات (لوحةُ مفاتيحٍ كاملة: أسهم + Home/End) ── */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  function select(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      var p = document.getElementById(t.getAttribute('aria-controls'));
      p.classList.toggle('active', on);
      p.hidden = !on;
    });
    if (focus) tab.focus();
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { select(tab, false); });
    tab.addEventListener('keydown', function (e) {
      var rtl = root.dir === 'rtl';
      var next = null;
      if (e.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) next = tabs[(i + 1) % tabs.length];
      else if (e.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) next = tabs[(i - 1 + tabs.length) % tabs.length];
      else if (e.key === 'Home') next = tabs[0];
      else if (e.key === 'End') next = tabs[tabs.length - 1];
      if (next) { e.preventDefault(); select(next, true); }
    });
  });
})();
