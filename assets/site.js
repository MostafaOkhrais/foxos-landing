'use strict';
(function () {
  var root = document.documentElement;
  var mq = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  var pref = null;
  try { pref = localStorage.getItem('foxos-motion'); } catch (e) { /* تجاهُل */ }
  var osReduces = !!(mq && mq.matches);
  var reduce = pref === 'off' || (pref !== 'on' && osReduces);
  var finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (id) { return document.getElementById(id); };

  /* ───────── اللغة ───────── */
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
    requestAnimationFrame(buildMarquee);
  }
  var saved = null;
  try { saved = localStorage.getItem('foxos-lang'); } catch (e) { /* تجاهُل */ }
  if (saved === 'en') setLang('en');
  $('lang').addEventListener('click', function () { setLang(root.lang === 'ar' ? 'en' : 'ar'); });

  /* ───────── ترويسةٌ لاصقة + شريطُ التقدّم + قائمةُ الجوال ───────── */
  var head = $('head'), progress = $('progress');
  function onScroll() {
    var y = window.scrollY || 0;
    head.classList.toggle('scrolled', y > 24);
    var max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.setProperty('--p', max > 0 ? Math.min(1, y / max).toFixed(4) : 0);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();
  var menu = $('menu'), nav = $('nav');
  function closeMenu() { menu.setAttribute('aria-expanded', 'false'); nav.classList.remove('open'); }
  menu.addEventListener('click', function () {
    var open = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', open ? 'true' : 'false');
    nav.classList.toggle('open', open);
    if (open) head.classList.add('scrolled');
    else onScroll();
  });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) closeMenu(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

  /* ───────── شريطُ المزايا المتحرّك: نسخٌ متتابعةٌ لحلقةٍ بلا فواصل ───────── */
  var trust = $('trust');
  var trustOriginal = trust ? Array.prototype.slice.call(trust.children) : [];
  function buildMarquee() {
    if (!trust) return;
    if (reduce) { trust.classList.add('static'); return; }
    Array.prototype.slice.call(trust.querySelectorAll('[data-clone]')).forEach(function (n) { n.remove(); });
    var seqW = 0;
    trustOriginal.forEach(function (li) { seqW += li.getBoundingClientRect().width + 14; });
    if (!seqW) return;
    var cw = trust.parentElement.getBoundingClientRect().width;
    var copies = Math.max(2, Math.ceil((cw * 2) / seqW) + 1);
    if (copies % 2) copies += 1;
    for (var c = 1; c < copies; c++) {
      trustOriginal.forEach(function (li) {
        var cl = li.cloneNode(true);
        cl.setAttribute('aria-hidden', 'true');
        cl.setAttribute('data-clone', '1');
        trust.appendChild(cl);
      });
    }
    trust.style.setProperty('animation-duration', Math.max(24, Math.round((seqW * copies) / 2 / 45)) + 's');
    trust.classList.add('live');
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(buildMarquee);
  window.addEventListener('load', buildMarquee);
  if (trust && window.ResizeObserver) {
    new ResizeObserver(function () { clearTimeout(buildMarquee.t); buildMarquee.t = setTimeout(buildMarquee, 120); }).observe(trust.parentElement);
  }
  setTimeout(buildMarquee, 600);
  setTimeout(buildMarquee, 2200);
  window.addEventListener('resize', function () { clearTimeout(buildMarquee.t); buildMarquee.t = setTimeout(buildMarquee, 200); });

  /* ───────── البطل: إضاءةٌ وميلانٌ ثلاثيُّ الأبعاد يتبعان المؤشّر ───────── */
  var hero = $('hero');
  if (hero && finePointer && !reduce) {
    var shot = hero.querySelector('.main-shot');
    hero.addEventListener('mousemove', function (e) {
      var r = hero.getBoundingClientRect();
      var x = e.clientX - r.left, y = e.clientY - r.top;
      hero.style.setProperty('--gx', x + 'px');
      hero.style.setProperty('--gy', y + 'px');
      if (shot) {
        var nx = x / r.width - 0.5, ny = y / Math.min(r.height, 900) - 0.5;
        shot.style.setProperty('--ry', (nx * 8).toFixed(2));
        shot.style.setProperty('--rx', (-ny * 6).toFixed(2));
      }
    });
    hero.addEventListener('mouseleave', function () {
      if (shot) { shot.style.setProperty('--ry', 0); shot.style.setProperty('--rx', 0); }
    });
  }

  /* ───────── كشفٌ عند التمرير + إضاءةُ البطاقات + عدّادُ الأرقام ───────── */
  var REVEAL = '.sec-head, .tile, .index > div, .trust-grid > div, .steps li, .faq details, .dl-card, .stats li, .also, .reqs, .final h2, .final p, .final .cta-row, .note-demo';
  var els = Array.prototype.slice.call(document.querySelectorAll(REVEAL));
  if (reduce || !('IntersectionObserver' in window)) {
    els.forEach(function (el) { el.classList.add('in'); });
  } else {
    els.forEach(function (el) {
      var sib = Array.prototype.indexOf.call(el.parentElement.children, el);
      el.classList.add('rv');
      el.style.setProperty('--d', (Math.min(sib, 6) * 0.08).toFixed(2) + 's');
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        el.classList.add('in');
        io.unobserve(el);
        // بعدَ انتهاءِ الظهورِ نُزيلُ فئةَ الكشفِ ليعودَ تأثيرُ التحويمِ الخاصُّ بالعنصر
        setTimeout(function () { el.classList.remove('rv'); el.style.removeProperty('--d'); }, 1500 + parseFloat(el.style.getPropertyValue('--d') || 0) * 1000);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  document.querySelectorAll('.tile').forEach(function (t) {
    t.addEventListener('mousemove', function (e) {
      var r = t.getBoundingClientRect();
      t.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      t.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  var stats = document.querySelector('.stats');
  if (stats) {
    var nums = Array.prototype.slice.call(stats.querySelectorAll('b'));
    var finals = nums.map(function (b) { return b.textContent; });
    var run = function () {
      nums.forEach(function (b, i) {
        var m = finals[i].match(/(\d+)(\D*)/);
        if (!m) return;
        var target = parseInt(m[1], 10), suffix = m[2], t0 = null;
        if (reduce) { b.textContent = finals[i]; return; }
        var step = function (t) {
          if (t0 === null) t0 = t;
          var p = Math.min(1, (t - t0) / 1500);
          var eased = 1 - Math.pow(1 - p, 3);
          b.textContent = (finals[i].charAt(0) === '+' ? '+' : '') + Math.round(target * eased) + (finals[i].charAt(0) === '+' ? '' : suffix);
          if (p < 1) requestAnimationFrame(step); else b.textContent = finals[i];
        };
        requestAnimationFrame(step);
      });
    };
    if (!reduce && 'IntersectionObserver' in window) {
      nums.forEach(function (b) { b.textContent = '0'; });
      var sio = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { sio.disconnect(); run(); } }, { threshold: 0.4 });
      sio.observe(stats);
    }
  }

  /* ───────── التبويبات: لوحةُ مفاتيحٍ كاملة + تقدّمٌ تلقائيٌّ يتوقّفُ بتفاعلِك ───────── */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  var autoplay = !reduce;
  function select(tab, focus, byUser) {
    if (byUser) stopAuto();
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      var p = $(t.getAttribute('aria-controls'));
      p.classList.toggle('active', on);
      p.hidden = !on;
    });
    if (focus) tab.focus();
  }
  function stopAuto() {
    autoplay = false;
    tabs.forEach(function (t) { t.classList.remove('auto'); });
  }
  tabs.forEach(function (tab, i) {
    var bar = document.createElement('i');
    bar.className = 'bar';
    bar.setAttribute('aria-hidden', 'true');
    tab.appendChild(bar);
    bar.addEventListener('animationend', function () {
      if (!autoplay) return;
      select(tabs[(i + 1) % tabs.length], false, false);
    });
    tab.addEventListener('click', function () { select(tab, false, true); });
    tab.addEventListener('keydown', function (e) {
      var rtl = root.dir === 'rtl';
      var next = null;
      if (e.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) next = tabs[(i + 1) % tabs.length];
      else if (e.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) next = tabs[(i - 1 + tabs.length) % tabs.length];
      else if (e.key === 'Home') next = tabs[0];
      else if (e.key === 'End') next = tabs[tabs.length - 1];
      if (next) { e.preventDefault(); select(next, true, true); }
    });
  });
  var tour = $('tour');
  if (tour && autoplay && 'IntersectionObserver' in window) {
    var tio = new IntersectionObserver(function (en) {
      if (!autoplay) { tio.disconnect(); return; }
      tabs.forEach(function (t) { t.classList.toggle('auto', en[0].isIntersecting); });
    }, { threshold: 0.35 });
    tio.observe(tour);
  }

  /* ───────── نبضةٌ على زرِّ التنزيل الرئيسيّ ───────── */
  var dlBtn = document.querySelector('#download .btn-primary');
  if (dlBtn && !reduce) dlBtn.classList.add('pulse');

  /* ───────── الحركة: تنبيهٌ إن كان النظامُ يطلبُ تقليلَها + مفتاحُ تبديلٍ في التذييل ───────── */
  function setMotion(v) { try { localStorage.setItem('foxos-motion', v); } catch (e) { /* تجاهُل */ } location.reload(); }
  var toggle = $('motionToggle');
  if (toggle) {
    var label = function () { toggle.textContent = root.lang === 'en' ? (reduce ? 'Enable animations' : 'Turn animations off') : (reduce ? 'تفعيلُ الحركات' : 'إيقافُ الحركات'); };
    label();
    toggle.addEventListener('click', function () { setMotion(reduce ? 'on' : 'off'); });
    new MutationObserver(label).observe(root, { attributes: true, attributeFilter: ['lang'] });
  }
  var dismissed = false;
  try { dismissed = sessionStorage.getItem('foxos-motion-note') === '1'; } catch (e) { /* تجاهُل */ }
  if (osReduces && pref !== 'on' && !dismissed) {
    var note = document.createElement('div');
    note.className = 'motion-note';
    note.setAttribute('role', 'status');
    note.innerHTML = '<div><span class="ar">ويندوز (أو متصفّحُك) يطلبُ تقليلَ الحركة، فالتأثيراتُ البصريةُ متوقّفةٌ في هذه الصفحة.</span><span class="en">Your system asks for reduced motion, so the page animations are paused.</span> <button type="button" id="motionOn"><span class="ar">فعّلِ الحركات</span><span class="en">Enable animations</span></button> <button type="button" class="x" id="motionX"><span class="ar">إغلاق</span><span class="en">Dismiss</span></button></div>';
    document.body.appendChild(note);
    $('motionOn').addEventListener('click', function () { setMotion('on'); });
    $('motionX').addEventListener('click', function () { try { sessionStorage.setItem('foxos-motion-note', '1'); } catch (e) { /* تجاهُل */ } note.remove(); });
  }
})();
