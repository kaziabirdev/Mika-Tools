/* Mika Tools: theme toggle, English/বাংলা toggle, Ctrl+K command palette, share button. */
(function () {
  'use strict';
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  var dict = {
    en: { home: 'Home', allTools: 'All Tools', favorites: 'Favorites', recent: 'Recent', all: 'All',
      search: 'Search tools… (try: QR, password, crop, BMI)  —  press / to focus',
      noResults: 'No tools match your search. Try a shorter word, or clear the category filter.',
      favAdd: 'Add to favorites', favOn: 'Favorited', share: 'Share', copied: 'Link copied',
      palette: 'Search 55 tools…', privacy: 'Privacy Policy', terms: 'Terms of Use' },
    bn: { home: 'হোম', allTools: 'সব টুল', favorites: 'পছন্দের', recent: 'সাম্প্রতিক', all: 'সব',
      search: 'টুল খুঁজুন… (যেমন: QR, পাসওয়ার্ড, ক্রপ, BMI)',
      noResults: 'কোনো টুল মিলল না। ছোট শব্দ দিয়ে চেষ্টা করুন, বা ফিল্টার মুছে ফেলুন।',
      favAdd: 'পছন্দে যোগ করুন', favOn: 'পছন্দের তালিকায় আছে', share: 'শেয়ার', copied: 'লিংক কপি হয়েছে',
      palette: '৫৫টি টুল খুঁজুন…', privacy: 'গোপনীয়তা নীতি', terms: 'ব্যবহারের শর্ত' }
  };
  var cats = {
    'Trending Now': 'জনপ্রিয়', 'Image & Graphics': 'ছবি ও গ্রাফিক্স', 'Text Tools': 'লেখার টুল',
    'Calculators': 'ক্যালকুলেটর', 'Developer Tools': 'ডেভেলপার টুল'
  };
  var lang = store.get('mika-lang', 'en');
  if (lang !== 'bn') lang = 'en';
  var theme = store.get('mika-theme', null);
  if (!theme) theme = (window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches) ? 'light' : 'dark';

  function applyTheme() {
    document.documentElement.setAttribute('data-theme', theme);
    var b = document.getElementById('theme-btn');
    if (b) { b.innerHTML = window.MikaIcon ? MikaIcon(theme === 'dark' ? 'light_mode' : 'dark_mode') : ''; b.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'); }
  }
  function applyLang() {
    document.documentElement.lang = lang === 'bn' ? 'bn' : 'en';
    document.querySelectorAll('[data-en]').forEach(function (n) {
      var v = n.getAttribute(lang === 'bn' ? 'data-bn' : 'data-en');
      if (v) n.textContent = v;
    });
    var b = document.getElementById('lang-btn');
    if (b) b.textContent = lang === 'bn' ? 'English' : 'বাংলা';
    document.dispatchEvent(new CustomEvent('mika-lang', { detail: { lang: lang } }));
  }
  window.MikaI18n = {
    get lang() { return lang; },
    t: function (k) { return (dict[lang] && dict[lang][k]) || dict.en[k] || k; },
    cat: function (c) { return lang === 'bn' ? (cats[c] || c) : c; },
    title: function (t) { return lang === 'bn' && t.bnTitle ? t.bnTitle : t.title; },
    desc: function (t) { return lang === 'bn' && t.bnDesc ? t.bnDesc : t.desc; }
  };

  function injectChrome() {
    var nav = document.querySelector('.nav-links');
    if (nav && !document.getElementById('theme-btn')) {
      var mk = function (id, text, label, fn) {
        var b = document.createElement('button');
        b.type = 'button'; b.id = id; b.className = 'chip'; b.textContent = text;
        b.setAttribute('aria-label', label); b.addEventListener('click', fn);
        nav.appendChild(b); return b;
      };
      mk('palette-btn', '⌘K', 'Search tools (Ctrl+K)', openPalette);
      mk('lang-btn', lang === 'bn' ? 'English' : 'বাংলা', 'Toggle language / ভাষা বদলান', function () {
        lang = lang === 'bn' ? 'en' : 'bn'; store.set('mika-lang', lang); applyLang();
      });
      mk('theme-btn', '', 'Toggle theme', function () {
        theme = theme === 'dark' ? 'light' : 'dark'; store.set('mika-theme', theme); applyTheme();
      });
    }
    var fav = document.getElementById('fav-btn');
    if (fav && !document.getElementById('share-btn')) {
      var share = document.createElement('button');
      share.type = 'button'; share.id = 'share-btn'; share.className = 'btn btn-ghost';
      share.innerHTML = (window.MikaIcon ? MikaIcon('share') : '') + '<span>' + window.MikaI18n.t('share') + '</span>';
      share.addEventListener('click', function () {
        var url = location.href;
        if (navigator.share) { navigator.share({ title: document.title, url: url }).catch(function () {}); return; }
        var done = function () { share.innerHTML = (window.MikaIcon ? MikaIcon('check_circle') : '') + '<span>' + window.MikaI18n.t('copied') + '</span>'; setTimeout(function () { share.innerHTML = (window.MikaIcon ? MikaIcon('share') : '') + '<span>' + window.MikaI18n.t('share') + '</span>'; }, 1600); };
        if (navigator.clipboard) navigator.clipboard.writeText(url).then(done, done); else done();
      });
      fav.parentNode.appendChild(share);
    }
    /* Standalone tool pages (QR / Password): favorites + recent */
    var toolId = document.body && document.body.getAttribute('data-tool-id');
    if (toolId) {
      var recent = store.get('mika-recent', []).filter(function (x) { return x !== toolId; });
      recent.unshift(toolId); store.set('mika-recent', recent.slice(0, 8));
      if (fav) {
        var paintFav = function () {
          var on = store.get('mika-favorites', []).indexOf(toolId) > -1;
          fav.innerHTML = (window.MikaIcon ? MikaIcon(on ? 'star-fill' : 'star') : '') + '<span>' + (on ? window.MikaI18n.t('favOn') : window.MikaI18n.t('favAdd')) + '</span>';
          fav.setAttribute('aria-pressed', String(on));
        };
        fav.addEventListener('click', function () {
          var favs = store.get('mika-favorites', []);
          var i = favs.indexOf(toolId);
          if (i > -1) favs.splice(i, 1); else favs.push(toolId);
          store.set('mika-favorites', favs); paintFav();
        });
        paintFav();
      }
    }
    applyTheme(); applyLang();
  }

  /* Command palette */
  var overlay = null, input = null, list = null, items = [], sel = 0;
  function toolHref(t) {
    var inTools = /\/tools\//.test(location.pathname);
    var href = t.href || ('tools/' + t.slug + '.html');
    return inTools ? '../' + href : href;
  }
  function renderPalette() {
    var q = input.value.trim().toLowerCase();
    items = (window.MIKA_TOOLS || []).filter(function (t) {
      return !q || (t.title + ' ' + (t.bnTitle || '') + ' ' + t.desc + ' ' + t.category).toLowerCase().indexOf(q) > -1;
    }).slice(0, 12);
    sel = Math.min(sel, Math.max(0, items.length - 1));
    list.innerHTML = '';
    items.forEach(function (t, i) {
      var a = document.createElement('a');
      a.className = 'palette-item' + (i === sel ? ' sel' : '');
      a.href = toolHref(t);
      a.innerHTML = (window.MikaIcon ? MikaIcon(t.icon) : '') + '<span></span>'; a.querySelector('span').textContent = window.MikaI18n.title(t) + '  ·  ' + window.MikaI18n.cat(t.category);
      a.addEventListener('mouseenter', function () { sel = i; renderPalette(); });
      list.appendChild(a);
    });
    if (!items.length) {
      var p = document.createElement('p'); p.className = 'palette-empty';
      p.textContent = window.MikaI18n.t('noResults'); list.appendChild(p);
    }
  }
  function openPalette() {
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.className = 'palette-overlay';
      overlay.innerHTML = '<div class="palette" role="dialog" aria-modal="true" aria-label="Search tools">' +
        '<input class="input palette-input" type="search" autocomplete="off">' +
        '<div class="palette-list"></div></div>';
      document.body.appendChild(overlay);
      input = overlay.querySelector('.palette-input');
      list = overlay.querySelector('.palette-list');
      overlay.addEventListener('click', function (e) { if (e.target === overlay) closePalette(); });
      input.addEventListener('input', function () { sel = 0; renderPalette(); });
      input.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(sel + 1, items.length - 1); renderPalette(); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(sel - 1, 0); renderPalette(); }
        else if (e.key === 'Enter' && items[sel]) { location.href = toolHref(items[sel]); }
        else if (e.key === 'Escape') closePalette();
      });
    }
    overlay.style.display = 'flex';
    input.placeholder = window.MikaI18n.t('palette');
    input.value = ''; sel = 0; renderPalette();
    input.focus();
  }
  function closePalette() { if (overlay) overlay.style.display = 'none'; }
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openPalette(); }
    if (e.key === 'Escape') closePalette();
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', injectChrome);
  else injectChrome();
  applyTheme();
})();
