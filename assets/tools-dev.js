/* Mika Tools — Developer Tools.
   No dependencies at load. Minifiers / Markdown lazy-load proper libraries
   from jsDelivr only when the user runs them; if a library cannot load, the
   tool shows an error and produces NO output (no approximate fallbacks).
   Pure (synchronous, DOM-free) helpers are exposed on Mika.pure, plus async
   library wrappers: minifyCssAsync, minifyJsAsync, minifyHtmlAsync,
   markdownToHtmlAsync. */
(function () {
  'use strict';
  var globalRoot = typeof window !== 'undefined' ? window : globalThis;
  var Mika = globalRoot.Mika || (globalRoot.Mika = {});
  Mika.pure = Mika.pure || {};
  Mika.tools = Mika.tools || {};
  if (typeof Mika.register !== 'function') {
    Mika.register = function (id, def) { Mika.tools[id] = def; };
  }
  var CAT = 'Developer Tools';

  /* ---------------- pure helpers ---------------- */

  function byteLength(text) {
    text = String(text == null ? '' : text);
    if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(text).length;
    return unescape(encodeURIComponent(text)).length;
  }

  var NAMED_ENTITIES = {
    amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00A0',
    copy: '\u00A9', reg: '\u00AE', trade: '\u2122', hellip: '\u2026',
    mdash: '\u2014', ndash: '\u2013', lsquo: '\u2018', rsquo: '\u2019',
    ldquo: '\u201C', rdquo: '\u201D', laquo: '\u00AB', raquo: '\u00BB',
    times: '\u00D7', divide: '\u00F7', plusmn: '\u00B1', deg: '\u00B0',
    micro: '\u00B5', para: '\u00B6', sect: '\u00A7', euro: '\u20AC',
    pound: '\u00A3', yen: '\u00A5', cent: '\u00A2', curren: '\u00A4',
    bull: '\u2022', middot: '\u00B7', dagger: '\u2020', Dagger: '\u2021',
    permil: '\u2030', prime: '\u2032', Prime: '\u2033', larr: '\u2190',
    uarr: '\u2191', rarr: '\u2192', darr: '\u2193', harr: '\u2194',
    alpha: '\u03B1', beta: '\u03B2', gamma: '\u03B3', delta: '\u03B4',
    pi: '\u03C0', sigma: '\u03C3', omega: '\u03C9', infin: '\u221E',
    ne: '\u2260', le: '\u2264', ge: '\u2265', approx: '\u2248',
    minus: '\u2212', lowast: '\u2217', radic: '\u221A', prop: '\u221D',
    part: '\u2202', int: '\u222B', sum: '\u2211', prod: '\u220F',
    spades: '\u2660', clubs: '\u2663', hearts: '\u2665', diams: '\u2666',
    check: '\u2713', cross: '\u2717', star: '\u2605', Tab: '\t', NewLine: '\n'
  };
  var CHAR_TO_NAME = {};
  Object.keys(NAMED_ENTITIES).forEach(function (name) {
    var ch = NAMED_ENTITIES[name];
    if (!(ch in CHAR_TO_NAME)) CHAR_TO_NAME[ch] = name;
  });

  /* mode: 'named-numeric' (default: named where known, numeric otherwise),
     'named' (named only, other Unicode left as-is),
     'numeric' (decimal numeric references for everything non-ASCII/special) */
  function htmlEncode(text, mode) {
    mode = mode || 'named-numeric';
    var out = '';
    var str = String(text == null ? '' : text);
    for (var i = 0; i < str.length;) {
      var cp = str.codePointAt(i);
      var ch = String.fromCodePoint(cp);
      i += ch.length;
      if (ch === "'") { out += '&#39;'; continue; }
      if (ch === '&' || ch === '<' || ch === '>' || ch === '"') {
        out += mode === 'numeric' ? '&#' + cp + ';' : '&' + CHAR_TO_NAME[ch] + ';';
        continue;
      }
      if (cp < 128 && cp >= 32 || ch === '\n' || ch === '\r' || ch === '\t') { out += ch; continue; }
      if (mode === 'named') {
        out += CHAR_TO_NAME[ch] ? '&' + CHAR_TO_NAME[ch] + ';' : ch;
      } else if (mode === 'numeric') {
        out += '&#' + cp + ';';
      } else {
        out += CHAR_TO_NAME[ch] ? '&' + CHAR_TO_NAME[ch] + ';' : '&#' + cp + ';';
      }
    }
    return out;
  }

  function htmlDecode(text) {
    return String(text == null ? '' : text).replace(
      /&(#(?:x|X)[0-9a-fA-F]+|#[0-9]+|[A-Za-z][A-Za-z0-9]+);/g,
      function (whole, body) {
        if (body.charAt(0) === '#') {
          var cp = (body.charAt(1) === 'x' || body.charAt(1) === 'X')
            ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
          if (!isFinite(cp) || cp <= 0 || cp > 0x10FFFF || (cp >= 0xD800 && cp <= 0xDFFF)) return '\uFFFD';
          return String.fromCodePoint(cp);
        }
        return Object.prototype.hasOwnProperty.call(NAMED_ENTITIES, body)
          ? NAMED_ENTITIES[body] : whole; /* unknown entity: leave untouched */
      });
  }

  function urlMode(mode) {
    if (!mode || mode === 'component' || mode === 'encodeURIComponent') return 'component';
    if (mode === 'uri' || mode === 'full' || mode === 'encodeURI') return 'uri';
    throw new Error('Unknown URL mode: ' + mode);
  }
  function urlEncode(text, mode) {
    var str = String(text == null ? '' : text);
    return urlMode(mode) === 'uri' ? encodeURI(str) : encodeURIComponent(str);
  }
  function urlDecode(text, mode) {
    var str = String(text == null ? '' : text);
    return urlMode(mode) === 'uri' ? decodeURI(str) : decodeURIComponent(str);
  }

  /* Parse a query string (or full URL) into [[key, value], ...],
     preserving duplicate keys and order. '+' decodes to a space. */
  function parseQueryString(text) {
    var str = String(text == null ? '' : text).trim();
    var hash = str.indexOf('#');
    if (hash > -1 && str.indexOf('?') > -1 && str.indexOf('?') < hash) str = str.slice(0, hash);
    var q = str.indexOf('?');
    if (q > -1) str = str.slice(q + 1);
    if (!str) return [];
    return str.split('&').filter(function (p) { return p !== ''; }).map(function (pair) {
      var eq = pair.indexOf('=');
      var k = eq > -1 ? pair.slice(0, eq) : pair;
      var v = eq > -1 ? pair.slice(eq + 1) : '';
      function dec(s) {
        try { return decodeURIComponent(s.replace(/\+/g, ' ')); }
        catch (e) { return s.replace(/\+/g, ' '); }
      }
      return [dec(k), dec(v)];
    });
  }

  function sortKeysDeep(value) {
    if (Array.isArray(value)) return value.map(sortKeysDeep);
    if (value && typeof value === 'object') {
      var out = {};
      Object.keys(value).sort().forEach(function (k) { out[k] = sortKeysDeep(value[k]); });
      return out;
    }
    return value;
  }

  function parseJson(text) {
    try {
      return JSON.parse(String(text == null ? '' : text));
    } catch (e) {
      var m = /position\s+(\d+)/i.exec(e.message || '');
      if (m) {
        var pos = Number(m[1]);
        var before = String(text).slice(0, pos);
        var line = before.split('\n').length;
        var col = pos - before.lastIndexOf('\n');
        throw new Error('Invalid JSON at line ' + line + ', column ' + col +
          ' (position ' + pos + '): ' + e.message);
      }
      throw new Error('Invalid JSON: ' + e.message);
    }
  }

  /* indent: number of spaces (0 = minified), 'tab', or numeric string. */
  function formatJson(text, indent, sortKeys) {
    var value = parseJson(text);
    if (sortKeys) value = sortKeysDeep(value);
    var ind = indent === undefined || indent === null ? 2 : indent;
    if (ind === 'tab' || ind === '\t') ind = '\t';
    else {
      ind = Number(ind);
      if (!isFinite(ind)) ind = 2;
      ind = Math.max(0, Math.min(10, Math.floor(ind)));
    }
    return JSON.stringify(value, null, ind);
  }

  function jsonStats(text) {
    var value = parseJson(text);
    var keys = 0;
    function depth(v) {
      if (Array.isArray(v)) return 1 + v.reduce(function (a, x) { return Math.max(a, depth(x)); }, 0);
      if (v && typeof v === 'object') {
        keys += Object.keys(v).length;
        return 1 + Object.keys(v).reduce(function (a, k) { return Math.max(a, depth(v[k])); }, 0);
      }
      return 0;
    }
    var type = Array.isArray(value) ? 'array' : value === null ? 'null' : typeof value;
    var maxDepth = depth(value);
    return {
      type: type, keys: keys, depth: maxDepth,
      bytes: byteLength(text), lines: String(text).split('\n').length
    };
  }

  function escAttr(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function escText(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function clean(v) { return v == null ? '' : String(v).trim(); }

  function metaTags(opts) {
    opts = opts || {};
    var title = clean(opts.title);
    var description = clean(opts.description);
    var keywords = clean(opts.keywords);
    var author = clean(opts.author);
    var canonical = clean(opts.canonical || opts.url);
    var ogType = clean(opts.ogType || opts.type);
    var ogImage = clean(opts.ogImage || opts.image);
    var twitterCard = clean(opts.twitterCard);
    var lines = [];
    if (title) lines.push('<title>' + escText(title) + '</title>');
    if (description) lines.push('<meta name="description" content="' + escAttr(description) + '">');
    if (keywords) lines.push('<meta name="keywords" content="' + escAttr(keywords) + '">');
    if (author) lines.push('<meta name="author" content="' + escAttr(author) + '">');
    if (canonical) lines.push('<link rel="canonical" href="' + escAttr(canonical) + '">');
    if (title || description || canonical || ogImage || ogType) {
      lines.push('<meta property="og:type" content="' + escAttr(ogType || 'website') + '">');
      if (title) lines.push('<meta property="og:title" content="' + escAttr(title) + '">');
      if (description) lines.push('<meta property="og:description" content="' + escAttr(description) + '">');
      if (canonical) lines.push('<meta property="og:url" content="' + escAttr(canonical) + '">');
      if (ogImage) lines.push('<meta property="og:image" content="' + escAttr(ogImage) + '">');
    }
    if (title || description || ogImage || twitterCard) {
      lines.push('<meta name="twitter:card" content="' +
        escAttr(twitterCard || (ogImage ? 'summary_large_image' : 'summary')) + '">');
      if (title) lines.push('<meta name="twitter:title" content="' + escAttr(title) + '">');
      if (description) lines.push('<meta name="twitter:description" content="' + escAttr(description) + '">');
      if (ogImage) lines.push('<meta name="twitter:image" content="' + escAttr(ogImage) + '">');
    }
    return lines.join('\n');
  }

  function normalizeRobotsPath(p) {
    p = clean(p);
    if (!p) return '';
    if (/\s/.test(p)) throw new Error('Robots path must not contain spaces: "' + p + '"');
    if (/^[a-z][a-z0-9+.-]*:\/\//i.test(p)) {
      throw new Error('Robots path must be a path, not a full URL: "' + p + '"');
    }
    if (p.charAt(0) !== '/' && p.charAt(0) !== '*') p = '/' + p;
    return p;
  }
  function robotsGroup(group) {
    var agents = group.userAgents || group.userAgent || '*';
    if (!Array.isArray(agents)) agents = [agents];
    agents = agents.map(clean).filter(Boolean);
    if (!agents.length) agents = ['*'];
    var lines = agents.map(function (a) { return 'User-agent: ' + a; });
    (group.allow || []).map(normalizeRobotsPath).filter(Boolean)
      .forEach(function (p) { lines.push('Allow: ' + p); });
    var disallow = (group.disallow || []).map(normalizeRobotsPath).filter(Boolean);
    if (disallow.length) disallow.forEach(function (p) { lines.push('Disallow: ' + p); });
    else if (!(group.allow || []).length) lines.push('Disallow:');
    var delay = group.crawlDelay;
    if (delay !== undefined && delay !== null && delay !== '') {
      delay = Number(delay);
      if (!isFinite(delay) || delay < 0) throw new Error('Crawl-delay must be a number of 0 or more.');
      lines.push('Crawl-delay: ' + delay);
    }
    return lines.join('\n');
  }
  function robotsTxt(opts) {
    opts = opts || {};
    var groups = Array.isArray(opts.groups) && opts.groups.length ? opts.groups : [opts];
    var out = groups.map(robotsGroup).join('\n\n');
    var sitemaps = opts.sitemaps || (opts.sitemap ? [opts.sitemap] : []);
    sitemaps = sitemaps.map(clean).filter(Boolean);
    if (sitemaps.length) {
      out += '\n\n' + sitemaps.map(function (s) { return 'Sitemap: ' + s; }).join('\n');
    }
    return out + '\n';
  }

  /* ---------------- lazy CDN libraries (no fallbacks) ---------------- */

  var CDN = {
    terser: 'https://cdn.jsdelivr.net/npm/terser@5/dist/bundle.min.js',
    csso: 'https://cdn.jsdelivr.net/npm/csso@5.0.5/dist/csso.js',
    htmlMinifier: 'https://cdn.jsdelivr.net/npm/html-minifier-terser@7.2.0/dist/htmlminifier.umd.bundle.min.js',
    marked: 'https://cdn.jsdelivr.net/npm/marked@12.0.2/lib/marked.umd.js',
    dompurify: 'https://cdn.jsdelivr.net/npm/dompurify@3.0.5/dist/purify.min.js'
  };
  var scriptCache = {};
  function loadScript(src, libName) {
    if (scriptCache[src]) return scriptCache[src];
    scriptCache[src] = new Promise(function (resolve, reject) {
      var done = false;
      var timer = setTimeout(function () { fail(new Error('timed out after 25 seconds')); }, 25000);
      function fail(cause) {
        if (done) return;
        done = true;
        clearTimeout(timer);
        delete scriptCache[src]; /* allow retry */
        var err = new Error('Could not load ' + libName + ' from the CDN (' + src + ')' +
          (cause && cause.message ? ' — ' + cause.message : '') +
          '. Check your connection and try again. No output was produced.');
        err.isLoadError = true;
        reject(err);
      }
      var s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.crossOrigin = 'anonymous';
      s.onload = function () {
        if (done) return;
        done = true;
        clearTimeout(timer);
        resolve();
      };
      s.onerror = function () { fail(new Error('network or CDN error')); };
      document.head.appendChild(s);
    });
    return scriptCache[src];
  }
  function missingGlobal(libName, src) {
    var err = new Error(libName + ' loaded from the CDN (' + src +
      ') but did not initialise. No output was produced.');
    err.isLoadError = true;
    return err;
  }

  function minifyCssAsync(text, opts) {
    opts = opts || {};
    return loadScript(CDN.csso, 'CSSO').then(function () {
      if (!window.csso || typeof window.csso.minify !== 'function') throw missingGlobal('CSSO', CDN.csso);
      var result = window.csso.minify(String(text), { restructure: opts.restructure !== false });
      return result.css;
    });
  }

  function minifyJsAsync(text, opts) {
    opts = opts || {};
    return loadScript(CDN.terser, 'Terser').then(function () {
      if (!window.Terser || typeof window.Terser.minify !== 'function') throw missingGlobal('Terser', CDN.terser);
      return window.Terser.minify(String(text), {
        compress: opts.compress !== false,
        mangle: opts.mangle !== false,
        module: !!opts.module,
        format: { comments: false }
      });
    }).then(function (result) {
      if (result.error) throw result.error;
      if (typeof result.code !== 'string') throw new Error('Terser returned no code.');
      return result.code;
    });
  }

  function minifyHtmlAsync(text, opts) {
    opts = opts || {};
    return loadScript(CDN.htmlMinifier, 'html-minifier-terser').then(function () {
      if (!window.HTMLMinifier || typeof window.HTMLMinifier.minify !== 'function') {
        throw missingGlobal('html-minifier-terser', CDN.htmlMinifier);
      }
      return window.HTMLMinifier.minify(String(text), {
        collapseWhitespace: opts.collapseWhitespace !== false,
        removeComments: opts.removeComments !== false,
        collapseBooleanAttributes: true,
        removeRedundantAttributes: true,
        removeScriptTypeAttributes: true,
        removeStyleLinkTypeAttributes: true,
        useShortDoctype: true,
        minifyCSS: opts.minifyCSS !== false,
        minifyJS: opts.minifyJS !== false
      });
    });
  }

  /* Returns sanitized HTML only (marked output passed through DOMPurify). */
  function markdownToHtmlAsync(text) {
    return Promise.all([
      loadScript(CDN.marked, 'marked'),
      loadScript(CDN.dompurify, 'DOMPurify')
    ]).then(function () {
      if (!window.marked || typeof window.marked.parse !== 'function') throw missingGlobal('marked', CDN.marked);
      if (!window.DOMPurify || typeof window.DOMPurify.sanitize !== 'function') {
        throw missingGlobal('DOMPurify', CDN.dompurify);
      }
      return window.marked.parse(String(text), { gfm: true, breaks: false });
    }).then(function (rawHtml) {
      return window.DOMPurify.sanitize(String(rawHtml), { USE_PROFILES: { html: true } });
    });
  }

  Object.assign(Mika.pure, {
    htmlEncode: htmlEncode,
    htmlDecode: htmlDecode,
    urlEncode: urlEncode,
    urlDecode: urlDecode,
    parseQueryString: parseQueryString,
    formatJson: formatJson,
    jsonStats: jsonStats,
    metaTags: metaTags,
    robotsTxt: robotsTxt,
    byteLength: byteLength,
    minifyCssAsync: minifyCssAsync,
    minifyJsAsync: minifyJsAsync,
    minifyHtmlAsync: minifyHtmlAsync,
    markdownToHtmlAsync: markdownToHtmlAsync
  });

  /* ---------------- shared UI helpers ---------------- */

  function note(H, text) { return H.el('p', { class: 'note', text: text }); }
  function toolbar(H, buttons) {
    var bar = H.el('div', { class: 'toolbar row' });
    buttons.forEach(function (b) { bar.appendChild(b); });
    return bar;
  }
  function statsBox(H) {
    var box = H.el('div', { class: 'stat-grid' });
    return {
      el: box,
      set: function (pairs) {
        box.textContent = '';
        (pairs || []).forEach(function (pair) {
          if (H.stat) box.appendChild(H.stat(pair[0], pair[1]));
          else box.appendChild(H.el('div', { class: 'stat' },
            H.el('span', { text: pair[0] }), H.el('strong', { text: String(pair[1]) })));
        });
      },
      clear: function () { box.textContent = ''; }
    };
  }
  function savingsPairs(H, input, output) {
    var before = byteLength(input), after = byteLength(output);
    var saved = before - after;
    var pct = before ? (saved / before * 100) : 0;
    return [
      ['Original', H.fmt(before) + ' bytes'],
      ['Minified', H.fmt(after) + ' bytes'],
      ['Saved', H.fmt(saved) + ' bytes'],
      ['Reduction', pct.toFixed(1) + '%']
    ];
  }
  function setOutputEnabled(out, enabled) {
    out.area.disabled = !enabled;
    var copyBtn = out.el.querySelector ? out.el.querySelector('button') : null;
    if (copyBtn) copyBtn.disabled = !enabled;
  }
  function downloadButton(H, label, getText, filename, mime, status) {
    return H.button(label, function () {
      var text = getText();
      if (!text) { status.set('Nothing to download yet — produce some output first.', 'error'); return; }
      H.downloadText(text, filename, mime || 'text/plain;charset=utf-8');
      status.set('Downloaded ' + filename + '.', 'ok');
    }, 'btn');
  }
  function requireInput(status, value, what) {
    if (String(value).trim()) return true;
    status.set('Please enter ' + what + ' first.', 'error');
    return false;
  }

  /* ---------------- 1. HTML encoder / decoder ---------------- */

  Mika.register('html-encoder', {
    title: 'HTML Encoder / Decoder',
    desc: 'Encode text to HTML entities (named and numeric) or decode entities back to text.',
    category: CAT,
    render: function (root, H) {
      var mode = H.select([['encode', 'Encode'], ['decode', 'Decode']], 'encode');
      var style = H.select([
        ['named-numeric', 'Named where known, numeric otherwise'],
        ['named', 'Named only (keep other Unicode)'],
        ['numeric', 'Numeric references only']
      ], 'named-numeric');
      var input = H.textarea({ rows: 8, placeholder: 'Type or paste text / HTML entities…' });
      var out = H.output('Result');
      var status = H.status();
      var stats = statsBox(H);
      function convert() {
        if (!requireInput(status, input.value, 'some text')) { out.set(''); stats.clear(); return; }
        var result = mode.value === 'decode'
          ? htmlDecode(input.value) : htmlEncode(input.value, style.value);
        out.set(result);
        stats.set([
          ['Input', H.fmt(input.value.length) + ' chars'],
          ['Output', H.fmt(result.length) + ' chars'],
          ['Output size', H.fmt(byteLength(result)) + ' bytes']
        ]);
        status.set(mode.value === 'decode'
          ? 'Decoded. Unknown named entities are left unchanged.'
          : 'Encoded with ' + style.options[style.selectedIndex].text.toLowerCase() + '.', 'ok');
      }
      mode.addEventListener('change', function () {
        style.disabled = mode.value === 'decode';
        if (input.value.trim()) convert();
      });
      root.appendChild(H.el('div', { class: 'grid2' },
        H.field('Mode', mode), H.field('Entity style (encode only)', style)));
      root.appendChild(H.field('Input', input));
      root.appendChild(toolbar(H, [
        H.button('Convert', convert, 'btn btn-primary'),
        H.button('Use result as input', function () {
          if (!out.area.value) { status.set('No result yet.', 'error'); return; }
          input.value = out.area.value;
          mode.value = mode.value === 'encode' ? 'decode' : 'encode';
          style.disabled = mode.value === 'decode';
          convert();
        }, 'btn'),
        downloadButton(H, 'Download .txt', function () { return out.area.value; }, 'html-encoded.txt', null, status)
      ]));
      root.appendChild(status.el);
      root.appendChild(out.el);
      root.appendChild(stats.el);
    }
  });

  /* ---------------- 2. URL encoder / decoder ---------------- */

  Mika.register('url-encoder', {
    title: 'URL Encoder / Decoder',
    desc: 'Percent-encode or decode URLs and components, and inspect query-string parameters.',
    category: CAT,
    render: function (root, H) {
      var mode = H.select([['encode', 'Encode'], ['decode', 'Decode']], 'encode');
      var scope = H.select([
        ['component', 'Component (encodeURIComponent) — encodes / ? & = etc.'],
        ['uri', 'Full URL (encodeURI) — keeps / ? & = # etc.']
      ], 'component');
      var input = H.textarea({ rows: 6, placeholder: 'e.g. https://example.com/search?q=hello world&lang=en' });
      var out = H.output('Result');
      var status = H.status();
      var stats = statsBox(H);
      var queryBox = H.el('div', { class: 'result-box' });
      queryBox.appendChild(note(H, 'Query parameters will appear here when the input contains a query string.'));
      function showQuery(source) {
        queryBox.textContent = '';
        var pairs = [];
        try { pairs = parseQueryString(source); } catch (e) { pairs = []; }
        var looksLikeQuery = /[?=&]/.test(source);
        if (!looksLikeQuery || !pairs.length) {
          queryBox.appendChild(note(H, 'No query parameters found. Paste a URL with ?key=value&… to inspect them.'));
          return;
        }
        queryBox.appendChild(H.el('strong', { text: 'Query parameters (' + pairs.length + ')' }));
        pairs.forEach(function (pair) {
          queryBox.appendChild(H.el('p', { class: 'note' },
            H.el('code', { text: pair[0] }), ' = ', H.el('code', { text: pair[1] })));
        });
      }
      function convert() {
        if (!requireInput(status, input.value, 'a URL or text')) { out.set(''); stats.clear(); return; }
        var result;
        try {
          result = mode.value === 'decode'
            ? urlDecode(input.value.trim(), scope.value)
            : urlEncode(input.value.trim(), scope.value);
        } catch (e) {
          out.set('');
          stats.clear();
          status.set('Could not decode: the input contains invalid percent-encoding ' +
            '(for example a lone % or %ZZ). ' + e.message, 'error');
          return;
        }
        out.set(result);
        stats.set([
          ['Input', H.fmt(input.value.trim().length) + ' chars'],
          ['Output', H.fmt(result.length) + ' chars']
        ]);
        showQuery(mode.value === 'decode' ? result : input.value.trim());
        status.set(mode.value === 'decode' ? 'Decoded.' : 'Encoded.', 'ok');
      }
      root.appendChild(H.el('div', { class: 'grid2' },
        H.field('Mode', mode), H.field('Scope', scope)));
      root.appendChild(H.field('Input', input));
      root.appendChild(toolbar(H, [
        H.button('Convert', convert, 'btn btn-primary'),
        H.button('Use result as input', function () {
          if (!out.area.value) { status.set('No result yet.', 'error'); return; }
          input.value = out.area.value;
          mode.value = mode.value === 'encode' ? 'decode' : 'encode';
          convert();
        }, 'btn'),
        downloadButton(H, 'Download .txt', function () { return out.area.value; }, 'url-encoded.txt', null, status)
      ]));
      root.appendChild(status.el);
      root.appendChild(out.el);
      root.appendChild(stats.el);
      root.appendChild(queryBox);
    }
  });

  /* ---------------- 3. JSON formatter ---------------- */

  Mika.register('json-formatter', {
    title: 'JSON Formatter',
    desc: 'Format, minify, validate and sort JSON, with size and structure statistics.',
    category: CAT,
    render: function (root, H) {
      var indent = H.select([['2', '2 spaces'], ['4', '4 spaces'], ['tab', 'Tabs']], '2');
      var sort = H.checkbox('Sort object keys A–Z', false);
      var input = H.textarea({ rows: 10, placeholder: '{"name":"Mika","tools":["json","css"]}' });
      var out = H.output('Formatted JSON');
      var status = H.status();
      var stats = statsBox(H);
      function showStats(outputText) {
        var s = jsonStats(input.value);
        stats.set([
          ['Top-level type', s.type],
          ['Object keys (total)', H.fmt(s.keys)],
          ['Max depth', H.fmt(s.depth)],
          ['Input', H.fmt(s.bytes) + ' bytes'],
          ['Output', H.fmt(byteLength(outputText)) + ' bytes']
        ]);
      }
      function run(kind) {
        if (!requireInput(status, input.value, 'some JSON')) { out.set(''); stats.clear(); return; }
        try {
          if (kind === 'validate') {
            var s = jsonStats(input.value);
            stats.set([
              ['Top-level type', s.type], ['Object keys (total)', H.fmt(s.keys)],
              ['Max depth', H.fmt(s.depth)], ['Input', H.fmt(s.bytes) + ' bytes'],
              ['Lines', H.fmt(s.lines)]
            ]);
            status.set('Valid JSON ✓', 'ok');
            return;
          }
          var result = formatJson(input.value,
            kind === 'minify' ? 0 : (indent.value === 'tab' ? 'tab' : Number(indent.value)),
            sort.input.checked);
          out.set(result);
          showStats(result);
          status.set(kind === 'minify' ? 'Minified.' : 'Formatted.', 'ok');
        } catch (e) {
          out.set('');
          stats.clear();
          status.set(e.message, 'error');
        }
      }
      root.appendChild(H.field('JSON input', input));
      root.appendChild(H.el('div', { class: 'controls row' },
        H.field('Indent', indent), sort));
      root.appendChild(toolbar(H, [
        H.button('Format', function () { run('format'); }, 'btn btn-primary'),
        H.button('Minify', function () { run('minify'); }, 'btn'),
        H.button('Validate only', function () { run('validate'); }, 'btn'),
        downloadButton(H, 'Download .json', function () { return out.area.value; },
          'data.json', 'application/json;charset=utf-8', status)
      ]));
      root.appendChild(status.el);
      root.appendChild(out.el);
      root.appendChild(stats.el);
      root.appendChild(note(H, 'Note: parsing follows JSON.parse — duplicate keys keep the last value, ' +
        'and integers beyond 2^53 lose precision.'));
    }
  });

  /* ---------------- shared minifier UI ---------------- */

  function minifierTool(cfg) {
    return {
      title: cfg.title,
      desc: cfg.desc,
      category: CAT,
      render: function (root, H) {
        var input = H.textarea({ rows: 12, placeholder: cfg.placeholder });
        var out = H.output(cfg.outputLabel);
        var status = H.status();
        var stats = statsBox(H);
        var extras = cfg.extras ? cfg.extras(H) : { els: [], opts: function () { return {}; } };
        var downloadBtn = downloadButton(H, 'Download ' + cfg.filename,
          function () { return out.area.value; }, cfg.filename, cfg.mime, status);
        downloadBtn.disabled = true;
        setOutputEnabled(out, false);
        var runBtn = H.button(cfg.buttonLabel, function () {
          if (!requireInput(status, input.value, cfg.what)) return;
          runBtn.disabled = true;
          downloadBtn.disabled = true;
          setOutputEnabled(out, false);
          out.set('');
          stats.clear();
          status.set('Loading ' + cfg.engine + ' from CDN and minifying…');
          cfg.run(input.value, extras.opts()).then(function (result) {
            out.set(result);
            setOutputEnabled(out, true);
            downloadBtn.disabled = false;
            stats.set(savingsPairs(H, input.value, result));
            status.set('Minified with ' + cfg.engine + '.', 'ok');
          }).catch(function (e) {
            out.set('');
            setOutputEnabled(out, false);
            downloadBtn.disabled = true;
            stats.clear();
            status.set(e && e.isLoadError ? e.message
              : 'Minification failed — no output was produced. ' + (e && e.message ? e.message : e), 'error');
          }).then(function () { runBtn.disabled = false; });
        }, 'btn btn-primary');
        root.appendChild(note(H, cfg.noteText));
        root.appendChild(H.field(cfg.inputLabel, input));
        if (extras.els.length) {
          var controls = H.el('div', { class: 'controls row' });
          extras.els.forEach(function (e) { controls.appendChild(e); });
          root.appendChild(controls);
        }
        root.appendChild(toolbar(H, [runBtn, downloadBtn]));
        root.appendChild(status.el);
        root.appendChild(out.el);
        root.appendChild(stats.el);
      }
    };
  }

  /* ---------------- 4. CSS minifier (CSSO) ---------------- */

  Mika.register('css-minifier', minifierTool({
    title: 'CSS Minifier',
    desc: 'Minify CSS with CSSO — structural optimisation, loaded from CDN on demand.',
    placeholder: '.example {\n  color: #ff0000;\n  margin: 0px auto;\n}',
    inputLabel: 'CSS input', outputLabel: 'Minified CSS', buttonLabel: 'Minify CSS',
    what: 'some CSS', engine: 'CSSO', filename: 'style.min.css', mime: 'text/css;charset=utf-8',
    noteText: 'Uses the CSSO library, downloaded from jsDelivr the first time you minify. ' +
      'If it cannot load, you get an error instead of an approximate result.',
    extras: function (H) {
      var restructure = H.checkbox('Restructure / merge rules (CSSO structural optimisation)', true);
      return { els: [restructure], opts: function () { return { restructure: restructure.input.checked }; } };
    },
    run: function (text, opts) { return minifyCssAsync(text, opts); }
  }));

  /* ---------------- 5. JS minifier (Terser) ---------------- */

  Mika.register('js-minifier', minifierTool({
    title: 'JS Minifier',
    desc: 'Minify JavaScript with Terser — compress and mangle, loaded from CDN on demand.',
    placeholder: 'function greet(name) {\n  const message = "Hello, " + name;\n  return message;\n}',
    inputLabel: 'JavaScript input', outputLabel: 'Minified JavaScript', buttonLabel: 'Minify JavaScript',
    what: 'some JavaScript', engine: 'Terser', filename: 'script.min.js',
    mime: 'text/javascript;charset=utf-8',
    noteText: 'Uses the Terser library, downloaded from jsDelivr the first time you minify. ' +
      'If it cannot load, you get an error instead of an approximate result. ' +
      'Plain JavaScript only — compile TypeScript/JSX first.',
    extras: function (H) {
      var compress = H.checkbox('Compress', true);
      var mangle = H.checkbox('Mangle local names', true);
      var moduleBox = H.checkbox('ES module (also mangle top-level names)', false);
      return {
        els: [compress, mangle, moduleBox],
        opts: function () {
          return {
            compress: compress.input.checked,
            mangle: mangle.input.checked,
            module: moduleBox.input.checked
          };
        }
      };
    },
    run: function (text, opts) { return minifyJsAsync(text, opts); }
  }));

  /* ---------------- 6. HTML minifier (html-minifier-terser) ---------------- */

  Mika.register('html-minifier', minifierTool({
    title: 'HTML Minifier',
    desc: 'Minify HTML with html-minifier-terser, including inline CSS/JS, loaded from CDN on demand.',
    placeholder: '<!DOCTYPE html>\n<html>\n  <head><title>Hi</title></head>\n  <body>\n    <!-- comment -->\n    <p>Hello   world</p>\n  </body>\n</html>',
    inputLabel: 'HTML input', outputLabel: 'Minified HTML', buttonLabel: 'Minify HTML',
    what: 'some HTML', engine: 'html-minifier-terser', filename: 'index.min.html',
    mime: 'text/html;charset=utf-8',
    noteText: 'Uses the html-minifier-terser library, downloaded from jsDelivr the first time you minify. ' +
      'If it cannot load, you get an error instead of an approximate result. ' +
      'Whitespace-sensitive elements such as <pre> and <textarea> are preserved by the parser.',
    extras: function (H) {
      var collapse = H.checkbox('Collapse whitespace', true);
      var comments = H.checkbox('Remove comments', true);
      var css = H.checkbox('Minify inline CSS', true);
      var js = H.checkbox('Minify inline JavaScript', true);
      return {
        els: [collapse, comments, css, js],
        opts: function () {
          return {
            collapseWhitespace: collapse.input.checked,
            removeComments: comments.input.checked,
            minifyCSS: css.input.checked,
            minifyJS: js.input.checked
          };
        }
      };
    },
    run: function (text, opts) { return minifyHtmlAsync(text, opts); }
  }));

  /* ---------------- 7. Markdown to HTML (marked + DOMPurify) ---------------- */

  Mika.register('markdown-to-html', {
    title: 'Markdown to HTML',
    desc: 'Convert Markdown to sanitized HTML with marked + DOMPurify, with a live preview.',
    category: CAT,
    render: function (root, H) {
      var input = H.textarea({
        rows: 12,
        placeholder: '# Heading\n\nSome **bold** text and a [link](https://example.com).\n\n- item one\n- item two'
      });
      var out = H.output('Sanitized HTML output');
      var status = H.status();
      var stats = statsBox(H);
      var preview = H.el('div', { class: 'preview-box' });
      preview.appendChild(note(H, 'Preview will appear here.'));
      var downloadBtn = downloadButton(H, 'Download .html',
        function () { return out.area.value; }, 'content.html', 'text/html;charset=utf-8', status);
      downloadBtn.disabled = true;
      setOutputEnabled(out, false);
      function fail(message) {
        out.set('');
        setOutputEnabled(out, false);
        downloadBtn.disabled = true;
        stats.clear();
        preview.textContent = '';
        preview.appendChild(note(H, 'No preview — conversion did not run.'));
        status.set(message, 'error');
      }
      var runBtn = H.button('Convert to HTML', function () {
        if (!requireInput(status, input.value, 'some Markdown')) return;
        runBtn.disabled = true;
        status.set('Loading marked + DOMPurify from CDN and converting…');
        markdownToHtmlAsync(input.value).then(function (safeHtml) {
          out.set(safeHtml);
          setOutputEnabled(out, true);
          downloadBtn.disabled = false;
          /* safeHtml is DOMPurify-sanitized; this is the only innerHTML use. */
          preview.innerHTML = safeHtml;
          preview.querySelectorAll('a[href]').forEach(function (a) {
            a.setAttribute('target', '_blank');
            a.setAttribute('rel', 'noopener noreferrer');
          });
          stats.set([
            ['Markdown', H.fmt(byteLength(input.value)) + ' bytes'],
            ['HTML output', H.fmt(byteLength(safeHtml)) + ' bytes'],
            ['Words', H.fmt(input.value.trim().split(/\s+/).filter(Boolean).length)]
          ]);
          status.set('Converted with marked and sanitized with DOMPurify. ' +
            'Raw HTML in the Markdown is sanitized in both the preview and the output.', 'ok');
        }).catch(function (e) {
          fail(e && e.isLoadError ? e.message
            : 'Conversion failed — no output was produced. ' + (e && e.message ? e.message : e));
        }).then(function () { runBtn.disabled = false; });
      }, 'btn btn-primary');
      root.appendChild(note(H, 'Uses marked + DOMPurify, downloaded from jsDelivr the first time you convert. ' +
        'If they cannot load, you get an error instead of an approximate conversion.'));
      root.appendChild(H.field('Markdown input', input));
      root.appendChild(toolbar(H, [runBtn, downloadBtn]));
      root.appendChild(status.el);
      root.appendChild(H.field('Preview (sanitized)', preview));
      root.appendChild(out.el);
      root.appendChild(stats.el);
    }
  });

  /* ---------------- 8. Meta tag generator ---------------- */

  Mika.register('meta-tag-generator', {
    title: 'Meta Tag Generator',
    desc: 'Generate title, description, Open Graph and Twitter Card meta tags with SEO length guidance.',
    category: CAT,
    render: function (root, H) {
      var title = H.input({ placeholder: 'Page title' });
      var description = H.textarea({ rows: 3, placeholder: 'Short summary of the page for search results…' });
      var keywords = H.input({ placeholder: 'keyword one, keyword two' });
      var author = H.input({ placeholder: 'Author name' });
      var canonical = H.input({ placeholder: 'https://example.com/page', type: 'url' });
      var ogType = H.select([
        ['website', 'website'], ['article', 'article'], ['product', 'product'],
        ['profile', 'profile'], ['video.other', 'video.other']
      ], 'website');
      var ogImage = H.input({ placeholder: 'https://example.com/og-image.jpg', type: 'url' });
      var twitterCard = H.select([
        ['summary_large_image', 'summary_large_image'],
        ['summary', 'summary'],
        ['app', 'app'], ['player', 'player']
      ], 'summary_large_image');
      var out = H.output('Generated tags');
      var status = H.status();
      var titleCount = H.el('p', { class: 'hint' });
      var descCount = H.el('p', { class: 'hint' });
      function counts() {
        var t = title.value.trim().length, d = description.value.trim().length;
        titleCount.textContent = t + ' characters — aim for about 50–60 so search engines do not truncate it.';
        descCount.textContent = d + ' characters — aim for about 150–160 for a full search-result snippet.';
      }
      title.addEventListener('input', counts);
      description.addEventListener('input', counts);
      counts();
      function validUrl(value, label) {
        if (!value) return true;
        try {
          var u = new URL(value);
          if (u.protocol === 'http:' || u.protocol === 'https:') return true;
        } catch (e) { /* fall through */ }
        status.set(label + ' must be a full http:// or https:// URL.', 'error');
        return false;
      }
      function generate() {
        if (!title.value.trim()) {
          out.set('');
          status.set('A page title is required.', 'error');
          return;
        }
        if (!validUrl(canonical.value.trim(), 'Canonical URL')) { out.set(''); return; }
        if (!validUrl(ogImage.value.trim(), 'Open Graph image URL')) { out.set(''); return; }
        out.set(metaTags({
          title: title.value, description: description.value, keywords: keywords.value,
          author: author.value, canonical: canonical.value, ogType: ogType.value,
          ogImage: ogImage.value, twitterCard: twitterCard.value
        }));
        var warnings = [];
        if (title.value.trim().length > 60) warnings.push('title is over 60 characters and may be truncated');
        if (!description.value.trim()) warnings.push('no meta description');
        else if (description.value.trim().length > 160) warnings.push('description is over 160 characters and may be truncated');
        else if (description.value.trim().length < 70) warnings.push('description is quite short');
        if (!ogImage.value.trim()) warnings.push('no Open Graph image for social sharing');
        status.set(warnings.length
          ? 'Generated. Check: ' + warnings.join('; ') + '.'
          : 'Generated — lengths look good.', warnings.length ? '' : 'ok');
      }
      root.appendChild(H.field('Title *', title));
      root.appendChild(titleCount);
      root.appendChild(H.field('Meta description', description));
      root.appendChild(descCount);
      root.appendChild(H.el('div', { class: 'grid2' },
        H.field('Keywords', keywords, 'Most search engines ignore this, but it does no harm.'),
        H.field('Author', author)));
      root.appendChild(H.el('div', { class: 'grid2' },
        H.field('Canonical URL', canonical),
        H.field('Open Graph image URL', ogImage, 'Recommended 1200×630 px.')));
      root.appendChild(H.el('div', { class: 'grid2' },
        H.field('Open Graph type', ogType),
        H.field('Twitter card type', twitterCard)));
      root.appendChild(toolbar(H, [
        H.button('Generate tags', generate, 'btn btn-primary'),
        downloadButton(H, 'Download .html', function () { return out.area.value; },
          'meta-tags.html', 'text/html;charset=utf-8', status)
      ]));
      root.appendChild(status.el);
      root.appendChild(out.el);
      root.appendChild(note(H, 'Paste the generated tags inside the <head> of your page.'));
    }
  });

  /* ---------------- 9. Robots.txt generator ---------------- */

  Mika.register('robots-txt-generator', {
    title: 'Robots.txt Generator',
    desc: 'Build a robots.txt with user-agent presets, allow/disallow rules, crawl-delay and sitemap.',
    category: CAT,
    render: function (root, H) {
      var preset = H.select([
        ['*', 'All crawlers (*)'],
        ['Googlebot', 'Googlebot'],
        ['Bingbot', 'Bingbot'],
        ['DuckDuckBot', 'DuckDuckBot'],
        ['Baiduspider', 'Baiduspider'],
        ['Yandex', 'Yandex'],
        ['GPTBot', 'GPTBot (OpenAI)'],
        ['CCBot', 'CCBot (Common Crawl)'],
        ['ClaudeBot', 'ClaudeBot (Anthropic)'],
        ['custom', 'Custom…']
      ], '*');
      var custom = H.input({ placeholder: 'Custom user-agent token, e.g. MyBot' });
      custom.disabled = true;
      preset.addEventListener('change', function () { custom.disabled = preset.value !== 'custom'; });
      var allow = H.textarea({ rows: 4, placeholder: '/public/\n/about' });
      var disallow = H.textarea({ rows: 4, placeholder: '/private/\n/admin/\n/*.pdf$' });
      var crawlDelay = H.input({ type: 'number', min: '0', step: 'any', placeholder: 'e.g. 10' });
      var sitemap = H.input({ placeholder: 'https://example.com/sitemap.xml', type: 'url' });
      var out = H.output('robots.txt');
      var status = H.status();
      function lines(textarea) {
        return textarea.value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
      }
      function generate() {
        var agent = preset.value === 'custom' ? custom.value.trim() : preset.value;
        if (!agent) { out.set(''); status.set('Enter a custom user-agent token.', 'error'); return; }
        if (!/^[A-Za-z0-9_.*-]+$/.test(agent)) {
          out.set('');
          status.set('User-agent must be a single token (letters, digits, -, _, ., or *).', 'error');
          return;
        }
        if (sitemap.value.trim()) {
          var ok = false;
          try {
            var u = new URL(sitemap.value.trim());
            ok = u.protocol === 'http:' || u.protocol === 'https:';
          } catch (e) { ok = false; }
          if (!ok) { out.set(''); status.set('Sitemap must be a full http:// or https:// URL.', 'error'); return; }
        }
        try {
          out.set(robotsTxt({
            userAgent: agent,
            allow: lines(allow),
            disallow: lines(disallow),
            crawlDelay: crawlDelay.value.trim() === '' ? null : crawlDelay.value.trim(),
            sitemap: sitemap.value.trim()
          }));
        } catch (e) {
          out.set('');
          status.set(e.message, 'error');
          return;
        }
        status.set('Generated. Upload it as robots.txt at the root of your domain.', 'ok');
      }
      root.appendChild(H.el('div', { class: 'grid2' },
        H.field('User-agent', preset), H.field('Custom user-agent', custom)));
      root.appendChild(H.el('div', { class: 'grid2' },
        H.field('Allow paths (one per line)', allow, 'Paths only, starting with /. * and $ wildcards are supported by major crawlers.'),
        H.field('Disallow paths (one per line)', disallow, 'Leave empty to allow everything for this crawler.')));
      root.appendChild(H.el('div', { class: 'grid2' },
        H.field('Crawl-delay (seconds, optional)', crawlDelay,
          'Honoured by Bing/Yandex; Google ignores crawl-delay.'),
        H.field('Sitemap URL (optional)', sitemap)));
      root.appendChild(toolbar(H, [
        H.button('Generate robots.txt', generate, 'btn btn-primary'),
        downloadButton(H, 'Download robots.txt', function () { return out.area.value; },
          'robots.txt', 'text/plain;charset=utf-8', status)
      ]));
      root.appendChild(status.el);
      root.appendChild(out.el);
      root.appendChild(note(H, 'robots.txt is advisory — well-behaved crawlers follow it, but it is not a ' +
        'security control and does not remove pages from search indexes.'));
    }
  });
})();
