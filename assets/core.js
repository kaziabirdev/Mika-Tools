/* Mika Tools core: registry + UI helpers. No dependencies. */
(function () {
  'use strict';
  var Mika = window.Mika = window.Mika || {};
  Mika.tools = Mika.tools || {};
  Mika.pure = Mika.pure || {};
  Mika.register = function (id, def) { Mika.tools[id] = def; };

  function el(tag, attrs) {
    var node = document.createElement(tag);
    attrs = attrs || {};
    Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (k === 'class') node.className = v;
      else if (k === 'text') node.textContent = v;
      else if (k === 'html') node.innerHTML = v;
      else if (k.indexOf('on') === 0 && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
      else if (k === 'value') node.value = v;
      else if (k === 'checked') node.checked = !!v;
      else node.setAttribute(k, v === true ? '' : v);
    });
    for (var i = 2; i < arguments.length; i++) {
      var c = arguments[i];
      if (c === null || c === undefined || c === false) continue;
      node.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
    }
    return node;
  }
  var uid = 0;
  function field(label, control, hint) {
    if (control && !control.id) control.id = 'f' + (++uid);
    var lab = el('label', { 'for': control ? control.id : '', text: label });
    var wrap = el('div', { class: 'field' }, lab, control);
    if (hint) wrap.appendChild(el('p', { class: 'hint', text: hint }));
    return wrap;
  }
  function input(opts) {
    opts = opts || {};
    return el('input', Object.assign({ class: 'input', type: 'text' }, opts));
  }
  function textarea(opts) {
    opts = opts || {};
    var t = el('textarea', Object.assign({ class: 'textarea', rows: 6 }, opts));
    if (opts.value) t.value = opts.value;
    return t;
  }
  function select(options, value) {
    var s = el('select', { class: 'select' });
    (options || []).forEach(function (o) {
      var v = Array.isArray(o) ? o[0] : o, l = Array.isArray(o) ? o[1] : o;
      s.appendChild(el('option', { value: v, text: l }));
    });
    if (value !== undefined) s.value = value;
    return s;
  }
  function checkbox(label, checked) {
    var box = el('input', { type: 'checkbox', checked: !!checked });
    var lab = el('label', { class: 'checkline' }, box, el('span', { text: label }));
    lab.input = box;
    return lab;
  }
  function button(text, onClick, className) {
    var b = el('button', { type: 'button', class: className || 'btn', onClick: onClick });
    var icon = /^download/i.test(text) ? 'download' : (/^copy/i.test(text) ? 'content_copy' : null);
    if (icon && window.MikaIcon) b.innerHTML = MikaIcon(icon) + '<span></span>', b.querySelector('span').textContent = text;
    else b.textContent = text;
    return b;
  }
  function status() {
    var node = el('p', { class: 'status', role: 'status', 'aria-live': 'polite' });
    return { el: node, set: function (msg, type) { node.textContent = msg || ''; node.className = 'status' + (type ? ' ' + type : ''); } };
  }
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return fallback(); });
    }
    return Promise.resolve(fallback());
    function fallback() {
      var ta = el('textarea', { value: text });
      ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      ta.remove();
      return ok;
    }
  }
  function download(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = el('a', { href: url, download: filename });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  }
  function downloadText(text, filename, mime) {
    download(new Blob([text], { type: mime || 'text/plain;charset=utf-8' }), filename);
  }
  function output(label) {
    var area = textarea({ readonly: true, rows: 7, 'aria-label': label || 'Output' });
    var copyBtn = button('Copy', function () {
      copyText(area.value).then(function (ok) {
        copyBtn.innerHTML = (window.MikaIcon ? MikaIcon(ok ? 'check_circle' : 'close') : '') + '<span>' + (ok ? 'Copied' : 'Copy failed') + '</span>';
        setTimeout(function () { copyBtn.innerHTML = (window.MikaIcon ? MikaIcon('content_copy') : '') + '<span>Copy</span>'; }, 1600);
      });
    }, 'btn btn-ghost');
    var wrap = el('div', { class: 'field output' },
      el('div', { class: 'row row-between' }, el('label', { text: label || 'Output' }), copyBtn), area);
    return { el: wrap, area: area, set: function (t) { area.value = t; } };
  }
  function fmt(n) {
    if (typeof n !== 'number' || !isFinite(n)) return String(n);
    return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
  }
  function stat(label, value) {
    return el('div', { class: 'stat' }, el('span', { class: 'stat-label', text: label }), el('strong', { class: 'stat-value', text: String(value) }));
  }

  var H = { el: el, field: field, input: input, textarea: textarea, select: select, checkbox: checkbox,
    button: button, status: status, copyText: copyText, download: download, downloadText: downloadText,
    output: output, fmt: fmt, stat: stat };
  Mika.H = H;

  /* Favorites + recent (localStorage) */
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  Mika.store = store;
  Mika.recordUse = function (id) {
    var recent = store.get('mika-recent', []).filter(function (x) { return x !== id; });
    recent.unshift(id);
    store.set('mika-recent', recent.slice(0, 8));
  };

  /* Tool page boot: <main id="app" data-tool="slug"> */
  Mika.boot = function () {
    var app = document.getElementById('app');
    if (!app) return;
    var id = app.getAttribute('data-tool');
    var def = Mika.tools[id];
    if (!def) {
      app.appendChild(el('p', { class: 'status error', text: 'This tool could not be loaded. Please go back to the tool library and try again.' }));
      return;
    }
    Mika.recordUse(id);
    var favBtn = document.getElementById('fav-btn');
    if (favBtn) {
      var favs = store.get('mika-favorites', []);
      var paint = function () {
        var on = favs.indexOf(id) > -1;
        favBtn.innerHTML = (window.MikaIcon ? MikaIcon(on ? 'star-fill' : 'star') : '') + '<span>' + (on ? 'Favorited' : 'Add to favorites') + '</span>';
        favBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      };
      paint();
      favBtn.addEventListener('click', function () {
        favs = store.get('mika-favorites', []);
        var i = favs.indexOf(id);
        if (i > -1) favs.splice(i, 1); else favs.unshift(id);
        store.set('mika-favorites', favs);
        paint();
      });
    }
    try { def.render(app, H); }
    catch (e) {
      app.appendChild(el('p', { class: 'status error', text: 'Something went wrong loading this tool: ' + e.message }));
    }
  };
  /* Defer boot until module scripts (loaded after core) have registered. */
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', Mika.boot);
  else setTimeout(Mika.boot, 0);

  /* Service worker (offline basics) — registered relative to site root marker */
  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    var swPath = document.body && document.body.getAttribute('data-sw');
    if (swPath) navigator.serviceWorker.register(swPath).catch(function () {});
  }
})();
