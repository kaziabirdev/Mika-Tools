/* Mika Tools homepage: renders cards from window.MIKA_TOOLS, search, filters, favorites, recent. */
(function () {
  'use strict';
  var tools = window.MIKA_TOOLS || [];
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  var categories = [];
  tools.forEach(function (t) { if (categories.indexOf(t.category) < 0) categories.push(t.category); });
  var state = { query: '', filter: 'All' };

  var filtersEl = document.getElementById('filters');
  var libraryEl = document.getElementById('library');
  var noResults = document.getElementById('no-results');
  var countEl = document.getElementById('result-count');
  var searchEl = document.getElementById('search');

  function href(t) { return t.href || ('tools/' + t.slug + '.html'); }
  function favorites() { return store.get('mika-favorites', []); }

  function chip(label) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'chip'; b.textContent = label;
    b.setAttribute('aria-pressed', state.filter === label ? 'true' : 'false');
    b.addEventListener('click', function () { state.filter = label; render(); });
    return b;
  }
  function renderFilters() {
    filtersEl.innerHTML = '';
    [window.MikaI18n ? MikaI18n.t('all') : 'All', window.MikaI18n ? MikaI18n.t('favorites') : 'Favorites', window.MikaI18n ? MikaI18n.t('recent') : 'Recent'].concat(categories.map(function(c){return window.MikaI18n?MikaI18n.cat(c):c;})).forEach(function (c) { filtersEl.appendChild(chip(c)); });
  }
  function card(t) {
    var a = document.createElement('a');
    a.className = 'card'; a.href = href(t);
    var favs = favorites();
    var star = document.createElement('button');
    star.type = 'button';
    star.className = 'fav-star' + (favs.indexOf(t.slug) > -1 ? ' on' : '');
    star.innerHTML = window.MikaIcon ? MikaIcon(favs.indexOf(t.slug) > -1 ? 'star-fill' : 'star') : '';
    star.setAttribute('aria-label', (favs.indexOf(t.slug) > -1 ? 'Remove ' : 'Add ') + t.title + ' from favorites');
    star.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      var f = favorites(), i = f.indexOf(t.slug);
      if (i > -1) f.splice(i, 1); else f.unshift(t.slug);
      store.set('mika-favorites', f);
      render();
    });
    var icon = document.createElement('div'); icon.className = 'icon'; icon.setAttribute('aria-hidden', 'true'); icon.dataset.cat = t.category; icon.innerHTML = window.MikaIcon ? MikaIcon(t.icon) : '';
    var h = document.createElement('h3'); h.textContent = window.MikaI18n ? MikaI18n.title(t) : t.title;
    var p = document.createElement('p'); p.textContent = window.MikaI18n ? MikaI18n.desc(t) : t.desc;
    a.appendChild(star); a.appendChild(icon); a.appendChild(h); a.appendChild(p);
    return a;
  }
  function visible() {
    var q = state.query.trim().toLowerCase();
    var favs = favorites(), recent = store.get('mika-recent', []);
    var list = tools.filter(function (t) {
      if ((state.filter === 'Favorites' || state.filter === (window.MikaI18n&&MikaI18n.t('favorites'))) && favs.indexOf(t.slug) < 0) return false;
      if ((state.filter === 'Recent' || state.filter === (window.MikaI18n&&MikaI18n.t('recent'))) && recent.indexOf(t.slug) < 0) return false;
      var catFilter = categories.filter(function(c){return c===state.filter || (window.MikaI18n && MikaI18n.cat(c)===state.filter);})[0];
      if (catFilter && t.category !== catFilter) return false;
      if (q && (t.title + ' ' + t.desc + ' ' + t.category).toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
    if (state.filter === 'Recent' || (window.MikaI18n&&state.filter===MikaI18n.t('recent'))) list.sort(function (a, b) { return recent.indexOf(a.slug) - recent.indexOf(b.slug); });
    if (state.filter === 'Favorites' || (window.MikaI18n&&state.filter===MikaI18n.t('favorites'))) list.sort(function (a, b) { return favs.indexOf(a.slug) - favs.indexOf(b.slug); });
    return list;
  }
  function render() {
    renderFilters();
    var list = visible();
    libraryEl.innerHTML = '';
    countEl.textContent = list.length + (list.length === 1 ? ' tool' : ' tools') + (!state.query ? ' — every one works in your browser' : ' found');
    noResults.style.display = list.length ? 'none' : 'block';
    var groups = {};
    list.forEach(function (t) { (groups[t.category] = groups[t.category] || []).push(t); });
    var order = (state.filter === 'Recent' || state.filter === 'Favorites' || (window.MikaI18n && (state.filter===MikaI18n.t('recent')||state.filter===MikaI18n.t('favorites')))) ? [null] : categories;
    if (order[0] === null) {
      var grid = document.createElement('div'); grid.className = 'grid';
      list.forEach(function (t) { grid.appendChild(card(t)); });
      libraryEl.appendChild(grid);
      return;
    }
    order.forEach(function (cat) {
      if (!groups[cat] || !groups[cat].length) return;
      var h = document.createElement('h3'); h.className = 'category-header'; h.textContent = window.MikaI18n ? MikaI18n.cat(cat) : cat;
      var grid = document.createElement('div'); grid.className = 'grid';
      groups[cat].forEach(function (t) { grid.appendChild(card(t)); });
      libraryEl.appendChild(h); libraryEl.appendChild(grid);
    });
  }
  document.addEventListener('mika-lang', function(){ state.filter = window.MikaI18n ? MikaI18n.t('all') : 'All'; searchEl.placeholder = MikaI18n.t('search'); render(); renderFeatured(); renderCategories(); });
  searchEl.addEventListener('input', function () { state.query = searchEl.value; render(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === '/' && document.activeElement !== searchEl && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) {
      e.preventDefault(); searchEl.focus();
    }
  });
  function renderFeatured() {
    var el = document.getElementById('featured-grid');
    if (!el) return;
    el.innerHTML = '';
    ['qr-generator','password-generator','image-compressor','word-counter','bmi-calculator','json-formatter']
      .forEach(function (slug) {
        var t = tools.filter(function (x) { return x.slug === slug; })[0];
        if (t) el.appendChild(card(t));
      });
  }
  var catMeta = {
    'Trending Now': ['local_fire_department', 'The tools people reach for most.'],
    'Image & Graphics': ['photo_library', 'Resize, compress, crop, convert and polish images.'],
    'Text Tools': ['text_fields', 'Count, convert, clean and transform text.'],
    'Calculators': ['calculate', 'Everyday maths, money, health and dates.'],
    'Developer Tools': ['terminal', 'Format, encode, minify and generate for the web.']
  };
  function renderCategories() {
    var el = document.getElementById('category-grid');
    if (!el) return;
    el.innerHTML = '';
    categories.forEach(function (cat) {
      var count = tools.filter(function (t) { return t.category === cat; }).length;
      var a = document.createElement('a');
      a.className = 'card category-card'; a.href = '#tools';
      var meta = catMeta[cat] || ['bolt', ''];
      a.innerHTML = '';
      var icon = document.createElement('div'); icon.className = 'icon-tile'; icon.setAttribute('aria-hidden','true'); icon.innerHTML = window.MikaIcon ? MikaIcon(meta[0]) : '';
      var h = document.createElement('h3'); h.textContent = window.MikaI18n ? MikaI18n.cat(cat) : cat;
      var p = document.createElement('p'); p.textContent = meta[1];
      var n = document.createElement('p'); n.className = 'cat-count'; n.textContent = count + ' tools →';
      a.appendChild(icon); a.appendChild(h); a.appendChild(p); a.appendChild(n);
      a.addEventListener('click', function () {
        state.filter = window.MikaI18n && MikaI18n.lang === 'bn' ? MikaI18n.cat(cat) : cat;
        render();
      });
      el.appendChild(a);
    });
  }
  render();
  renderFeatured();
  renderCategories();

  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    navigator.serviceWorker.register('sw.js').catch(function () {});
  }
})();
