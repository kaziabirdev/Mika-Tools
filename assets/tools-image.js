/* Mika Tools - Image & Graphics tools.
   Loaded after core.js. Everything runs locally in the browser:
   only user-selected files, pasted images and data URLs are processed.
   No image data is uploaded anywhere. */
(function () {
  'use strict';

  var Mika = window.Mika;
  if (!Mika || typeof Mika.register !== 'function') return;
  Mika.pure = Mika.pure || {};

  var MAX_FILE_BYTES = 25 * 1024 * 1024; /* 25 MB */
  var MAX_CANVAS_DIM = 8000;             /* hard cap for any canvas side */

  /* ============================================================
     Pure helpers (no DOM access; also exposed on Mika.pure)
     ============================================================ */

  function clamp(v, min, max) {
    v = Number(v);
    if (!isFinite(v)) return min;
    return Math.min(max, Math.max(min, v));
  }

  function hexToRgb(hex) {
    if (typeof hex !== 'string') return null;
    var s = hex.trim().replace(/^#/, '');
    if (/^[0-9a-fA-F]{3}$/.test(s)) {
      s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
    }
    if (/^[0-9a-fA-F]{8}$/.test(s)) s = s.slice(0, 6); /* drop alpha */
    if (!/^[0-9a-fA-F]{6}$/.test(s)) return null;
    var n = parseInt(s, 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }

  function rgbToHex(r, g, b) {
    if (r && typeof r === 'object') { b = r.b; g = r.g; r = r.r; }
    function part(v) {
      var s = Math.round(clamp(v, 0, 255)).toString(16);
      return s.length === 1 ? '0' + s : s;
    }
    return '#' + part(r) + part(g) + part(b);
  }

  /* Returns {h:0-360, s:0-100, l:0-100} */
  function rgbToHsl(r, g, b) {
    if (r && typeof r === 'object') { b = r.b; g = r.g; r = r.r; }
    r = clamp(r, 0, 255) / 255; g = clamp(g, 0, 255) / 255; b = clamp(b, 0, 255) / 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b);
    var h = 0, s = 0, l = (max + min) / 2, d = max - min;
    if (d !== 0) {
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
      else if (max === g) h = ((b - r) / d + 2) * 60;
      else h = ((r - g) / d + 4) * 60;
    }
    return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
  }

  /* h:0-360, s/l:0-100 -> {r,g,b} 0-255 */
  function hslToRgb(h, s, l) {
    h = ((Number(h) % 360) + 360) % 360 / 360;
    s = clamp(s, 0, 100) / 100; l = clamp(l, 0, 100) / 100;
    if (s === 0) {
      var v = Math.round(l * 255);
      return { r: v, g: v, b: v };
    }
    var q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    var p = 2 * l - q;
    function hue(t) {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    }
    return {
      r: Math.round(hue(h + 1 / 3) * 255),
      g: Math.round(hue(h) * 255),
      b: Math.round(hue(h - 1 / 3) * 255)
    };
  }

  /* Fit w x h inside maxW x maxH (either may be 0/Infinity for "no limit").
     Keeps aspect ratio unless keepAspect === false. Never returns < 1. */
  function fitDimensions(w, h, maxW, maxH, keepAspect) {
    w = Math.max(1, Math.round(Number(w) || 1));
    h = Math.max(1, Math.round(Number(h) || 1));
    var mw = maxW > 0 ? maxW : Infinity;
    var mh = maxH > 0 ? maxH : Infinity;
    if (keepAspect === false) {
      return {
        width: Math.max(1, Math.round(Math.min(w, mw))),
        height: Math.max(1, Math.round(Math.min(h, mh)))
      };
    }
    var scale = Math.min(1, mw / w, mh / h);
    if (!isFinite(scale) || scale <= 0) scale = 1;
    return {
      width: Math.max(1, Math.round(w * scale)),
      height: Math.max(1, Math.round(h * scale))
    };
  }

  /* Bounding-box size of a w x h image rotated by `degrees`. */
  function rotateDimensions(w, h, degrees) {
    var rad = (Number(degrees) || 0) * Math.PI / 180;
    var cos = Math.abs(Math.cos(rad)), sin = Math.abs(Math.sin(rad));
    return {
      width: Math.max(1, Math.ceil(w * cos + h * sin)),
      height: Math.max(1, Math.ceil(w * sin + h * cos))
    };
  }

  /* Clamp a crop rectangle so it lies fully inside srcW x srcH. */
  function clampCropRect(srcW, srcH, x, y, w, h) {
    w = clamp(Math.round(w) || 1, 1, srcW);
    h = clamp(Math.round(h) || 1, 1, srcH);
    x = clamp(Math.round(x) || 0, 0, Math.max(0, srcW - w));
    y = clamp(Math.round(y) || 0, 0, Math.max(0, srcH - h));
    return { x: x, y: y, width: w, height: h };
  }

  function formatBytes(bytes) {
    bytes = Number(bytes) || 0;
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  }

  /* Validate/normalise user input that should be base64 or a data URL.
     Returns a data URL string, or null when the input is not valid. */
  function normalizeBase64Input(input, defaultMime) {
    if (typeof input !== 'string') return null;
    var s = input.trim();
    if (!s) return null;
    var m = s.match(/^data:([^;,]*)(;base64)?,([\s\S]*)$/i);
    if (m) {
      var mime = (m[1] || defaultMime || 'image/png').toLowerCase();
      if (mime.indexOf('image/') !== 0) return null;
      if (!m[2]) return null; /* only base64 data URLs are accepted */
      var payload = m[3].replace(/\s+/g, '');
      if (!isValidBase64(payload)) return null;
      return 'data:' + mime + ';base64,' + payload;
    }
    var raw = s.replace(/\s+/g, '');
    if (!isValidBase64(raw)) return null;
    return 'data:' + (defaultMime || 'image/png') + ';base64,' + raw;
  }

  function isValidBase64(s) {
    if (!s || s.length % 4 === 1) return false;
    return /^[A-Za-z0-9+/]+={0,2}$/.test(s);
  }

  /* Approximate decoded byte size of a base64 payload / data URL. */
  function base64ByteSize(input) {
    if (typeof input !== 'string') return 0;
    var s = input.replace(/^data:[^,]*,/, '').replace(/\s+/g, '');
    var pad = 0;
    if (s.slice(-2) === '==') pad = 2;
    else if (s.slice(-1) === '=') pad = 1;
    return Math.max(0, Math.floor(s.length * 3 / 4) - pad);
  }

  /* Build a Windows .ico file (PNG-compressed entries) as an ArrayBuffer.
     pngs: array of {data: ArrayBuffer|Uint8Array, width, height};
     width/height may be omitted and are then read from the PNG IHDR. */
  function icoFromPngs(pngs) {
    if (!pngs || !pngs.length) throw new Error('icoFromPngs: no PNG images given');
    var items = pngs.map(function (p) {
      var bytes = p.data instanceof Uint8Array ? p.data : new Uint8Array(p.data);
      var width = p.width, height = p.height;
      if (!width || !height) {
        if (bytes.length < 24 || bytes[0] !== 0x89 || bytes[1] !== 0x50) {
          throw new Error('icoFromPngs: entry is not a PNG and has no size');
        }
        var dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
        width = dv.getUint32(16);
        height = dv.getUint32(20);
      }
      return { bytes: bytes, width: width, height: height };
    });
    var headerSize = 6 + items.length * 16;
    var total = headerSize + items.reduce(function (a, i) { return a + i.bytes.length; }, 0);
    var buffer = new ArrayBuffer(total);
    var view = new DataView(buffer);
    var out = new Uint8Array(buffer);
    view.setUint16(0, 0, true);            /* reserved */
    view.setUint16(2, 1, true);            /* type: icon */
    view.setUint16(4, items.length, true); /* image count */
    var offset = headerSize;
    items.forEach(function (item, i) {
      var e = 6 + i * 16;
      out[e] = item.width >= 256 ? 0 : item.width;   /* 0 means 256 */
      out[e + 1] = item.height >= 256 ? 0 : item.height;
      out[e + 2] = 0;                               /* palette colours */
      out[e + 3] = 0;                               /* reserved */
      view.setUint16(e + 4, 1, true);               /* colour planes */
      view.setUint16(e + 6, 32, true);              /* bits per pixel */
      view.setUint32(e + 8, item.bytes.length, true);
      view.setUint32(e + 12, offset, true);
      out.set(item.bytes, offset);
      offset += item.bytes.length;
    });
    return buffer;
  }

  /* Remove scriptable content from SVG text. The SVG is only ever rendered
     through an <img> blob URL (scripts cannot run there), this is a second
     layer of defence for the downloaded/rasterised result. */
  function sanitizeSvgText(svg) {
    if (typeof svg !== 'string') return '';
    return svg
      .replace(/<script[\s\S]*?<\/script\s*>/gi, '')
      .replace(/<foreignObject[\s\S]*?<\/foreignObject\s*>/gi, '')
      .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
      .replace(/(href|xlink:href)\s*=\s*("javascript:[^"]*"|'javascript:[^']*')/gi, '$1="#"');
  }

  /* Best-effort intrinsic size of an SVG document from width/height/viewBox. */
  function parseSvgSize(svg) {
    if (typeof svg !== 'string') return null;
    var tag = svg.match(/<svg[^>]*>/i);
    if (!tag) return null;
    function attr(name) {
      var m = tag[0].match(new RegExp(name + '\\s*=\\s*["\']([0-9.]+)(px)?["\']', 'i'));
      return m ? parseFloat(m[1]) : null;
    }
    var w = attr('width'), h = attr('height');
    if (w && h) return { width: Math.round(w), height: Math.round(h) };
    var vb = tag[0].match(/viewBox\s*=\s*["']\s*[-\d.]+\s+[-\d.]+\s+([\d.]+)\s+([\d.]+)\s*["']/i);
    if (vb) return { width: Math.round(parseFloat(vb[1])), height: Math.round(parseFloat(vb[2])) };
    if (w || h) return { width: Math.round(w || h), height: Math.round(h || w) };
    return null;
  }


  var CRC_TABLE = null;
  function crc32(bytes) {
    if (!CRC_TABLE) {
      CRC_TABLE = [];
      for (var n = 0; n < 256; n++) {
        var c = n;
        for (var k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
        CRC_TABLE[n] = c >>> 0;
      }
    }
    var crc = 0xFFFFFFFF;
    for (var i = 0; i < bytes.length; i++) {
      crc = CRC_TABLE[(crc ^ bytes[i]) & 0xFF] ^ (crc >>> 8);
    }
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }

  /* Build a ZIP archive (stored / uncompressed entries, which is ideal for
     already-compressed images) as an ArrayBuffer, with no library.
     files: [{name, data: ArrayBuffer|Uint8Array}]. Duplicate names are
     made unique. Throws on empty input or files over 4 GB. */
  function zipStore(files) {
    if (!files || !files.length) throw new Error('zipStore: no files given');
    var encoder = typeof TextEncoder !== 'undefined' ? new TextEncoder() : null;
    function nameBytes(name) {
      if (encoder) return encoder.encode(name);
      var utf8 = unescape(encodeURIComponent(name));
      var out = new Uint8Array(utf8.length);
      for (var i = 0; i < utf8.length; i++) out[i] = utf8.charCodeAt(i);
      return out;
    }
    var now = new Date();
    var dosTime = ((now.getHours() & 31) << 11) | ((now.getMinutes() & 63) << 5) |
      ((Math.floor(now.getSeconds() / 2)) & 31);
    var dosDate = (((Math.max(1980, now.getFullYear()) - 1980) & 127) << 9) |
      (((now.getMonth() + 1) & 15) << 5) | (now.getDate() & 31);
    var seen = {};
    var entries = files.map(function (f) {
      var data = f.data instanceof Uint8Array ? f.data : new Uint8Array(f.data);
      if (data.length > 0xFFFFFFFF) throw new Error('zipStore: file too large');
      var name = String(f.name || 'file').replace(/\\/g, '/');
      if (seen[name]) {
        var dot = name.lastIndexOf('.');
        var stem = dot > 0 ? name.slice(0, dot) : name;
        var ext = dot > 0 ? name.slice(dot) : '';
        var i = 2;
        while (seen[stem + '-' + i + ext]) i++;
        name = stem + '-' + i + ext;
      }
      seen[name] = true;
      return { name: nameBytes(name), data: data, crc: crc32(data), offset: 0 };
    });
    var total = 22;
    entries.forEach(function (e) { total += 30 + e.name.length + e.data.length + 46 + e.name.length; });
    var buffer = new ArrayBuffer(total);
    var view = new DataView(buffer);
    var out = new Uint8Array(buffer);
    var pos = 0;
    entries.forEach(function (e) {
      e.offset = pos;
      view.setUint32(pos, 0x04034b50, true); pos += 4;  /* local header */
      view.setUint16(pos, 20, true); pos += 2;          /* version needed */
      view.setUint16(pos, 0x0800, true); pos += 2;      /* UTF-8 names */
      view.setUint16(pos, 0, true); pos += 2;           /* stored */
      view.setUint16(pos, dosTime, true); pos += 2;
      view.setUint16(pos, dosDate, true); pos += 2;
      view.setUint32(pos, e.crc, true); pos += 4;
      view.setUint32(pos, e.data.length, true); pos += 4;
      view.setUint32(pos, e.data.length, true); pos += 4;
      view.setUint16(pos, e.name.length, true); pos += 2;
      view.setUint16(pos, 0, true); pos += 2;           /* extra length */
      out.set(e.name, pos); pos += e.name.length;
      out.set(e.data, pos); pos += e.data.length;
    });
    var centralStart = pos;
    entries.forEach(function (e) {
      view.setUint32(pos, 0x02014b50, true); pos += 4;  /* central header */
      view.setUint16(pos, 20, true); pos += 2;          /* version made by */
      view.setUint16(pos, 20, true); pos += 2;          /* version needed */
      view.setUint16(pos, 0x0800, true); pos += 2;
      view.setUint16(pos, 0, true); pos += 2;
      view.setUint16(pos, dosTime, true); pos += 2;
      view.setUint16(pos, dosDate, true); pos += 2;
      view.setUint32(pos, e.crc, true); pos += 4;
      view.setUint32(pos, e.data.length, true); pos += 4;
      view.setUint32(pos, e.data.length, true); pos += 4;
      view.setUint16(pos, e.name.length, true); pos += 2;
      view.setUint16(pos, 0, true); pos += 2;           /* extra */
      view.setUint16(pos, 0, true); pos += 2;           /* comment */
      view.setUint16(pos, 0, true); pos += 2;           /* disk start */
      view.setUint16(pos, 0, true); pos += 2;           /* internal attrs */
      view.setUint32(pos, 0, true); pos += 4;           /* external attrs */
      view.setUint32(pos, e.offset, true); pos += 4;
      out.set(e.name, pos); pos += e.name.length;
    });
    var centralSize = pos - centralStart;
    view.setUint32(pos, 0x06054b50, true); pos += 4;    /* end of central dir */
    view.setUint16(pos, 0, true); pos += 2;
    view.setUint16(pos, 0, true); pos += 2;
    view.setUint16(pos, entries.length, true); pos += 2;
    view.setUint16(pos, entries.length, true); pos += 2;
    view.setUint32(pos, centralSize, true); pos += 4;
    view.setUint32(pos, centralStart, true); pos += 4;
    view.setUint16(pos, 0, true); pos += 2;
    return buffer;
  }

  Mika.pure.clamp = clamp;
  Mika.pure.hexToRgb = hexToRgb;
  Mika.pure.rgbToHex = rgbToHex;
  Mika.pure.rgbToHsl = rgbToHsl;
  Mika.pure.hslToRgb = hslToRgb;
  Mika.pure.fitDimensions = fitDimensions;
  Mika.pure.rotateDimensions = rotateDimensions;
  Mika.pure.clampCropRect = clampCropRect;
  Mika.pure.formatBytes = formatBytes;
  Mika.pure.normalizeBase64Input = normalizeBase64Input;
  Mika.pure.isValidBase64 = isValidBase64;
  Mika.pure.base64ByteSize = base64ByteSize;
  Mika.pure.icoFromPngs = icoFromPngs;
  Mika.pure.sanitizeSvgText = sanitizeSvgText;
  Mika.pure.parseSvgSize = parseSvgSize;
  Mika.pure.crc32 = crc32;
  Mika.pure.zipStore = zipStore;

  /* ============================================================
     Small DOM / canvas utilities
     ============================================================ */

  function makeCanvas(w, h) {
    var c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    return c;
  }

  function ctx2d(canvas, willRead) {
    return canvas.getContext('2d', willRead ? { willReadFrequently: true } : undefined);
  }

  function copyCanvas(src) {
    var c = makeCanvas(src.width, src.height);
    ctx2d(c).drawImage(src, 0, 0);
    return c;
  }

  /* Copy of `src` scaled so its longest side is at most maxDim. */
  function cappedCopy(src, maxDim) {
    if (Math.max(src.width, src.height) <= maxDim) return copyCanvas(src);
    var d = fitDimensions(src.width, src.height, maxDim, maxDim, true);
    var c = makeCanvas(d.width, d.height);
    var ctx = ctx2d(c);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(src, 0, 0, d.width, d.height);
    return c;
  }

  function canvasToBlob(canvas, format, quality) {
    return new Promise(function (resolve) {
      var mime = format === 'jpeg' ? 'image/jpeg'
        : format === 'webp' ? 'image/webp' : 'image/png';
      var source = canvas;
      if (format === 'jpeg') {
        /* JPEG has no transparency: composite onto white. */
        source = makeCanvas(canvas.width, canvas.height);
        var ctx = ctx2d(source);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, source.width, source.height);
        ctx.drawImage(canvas, 0, 0);
      }
      try {
        source.toBlob(function (blob) { resolve(blob); }, mime, quality);
      } catch (e) {
        resolve(null);
      }
    });
  }

  function downloadCanvas(H, canvas, filename, format, quality, status) {
    return canvasToBlob(canvas, format, quality).then(function (blob) {
      if (!blob) {
        if (status) status.set('Your browser could not encode that format. Try PNG instead.', 'error');
        return false;
      }
      H.download(blob, filename);
      if (status) status.set('Downloaded ' + filename + ' (' + formatBytes(blob.size) + ').', 'ok');
      return true;
    });
  }

  function roundedRectPath(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + h - r);
    ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    ctx.lineTo(x + r, y + h);
    ctx.arcTo(x, y + h, x, y + h - r, r);
    ctx.lineTo(x, y + r);
    ctx.arcTo(x, y, x + r, y, r);
    ctx.closePath();
  }

  function baseName(name) {
    return String(name || 'image').replace(/\.[a-z0-9]+$/i, '').replace(/[^\w-]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'image';
  }

  /* ---------- control builders (all return {el, input, get, set}) ---------- */

  function numCtl(H, label, value, min, max, step, onChange, hint) {
    var input = H.input({ type: 'number', value: value, min: min, max: max, step: step || 1 });
    input.type = 'number'; input.value = value;
    if (min != null) input.min = min;
    if (max != null) input.max = max;
    input.step = step || 1;
    input.addEventListener('input', function () { if (onChange) onChange(); });
    return {
      el: H.field(label, input, hint), input: input,
      get: function () { var v = parseFloat(input.value); return isFinite(v) ? v : 0; },
      set: function (v) { input.value = v; }
    };
  }

  function rangeCtl(H, label, value, min, max, step, unit, onChange) {
    var input = H.input({ type: 'range', value: value, min: min, max: max, step: step || 1 });
    input.type = 'range'; input.min = min; input.max = max;
    input.step = step || 1; input.value = value;
    var out = H.el('span', { class: 'note', text: value + (unit || '') });
    out.style.minWidth = '3.5em';
    out.style.textAlign = 'right';
    input.addEventListener('input', function () {
      out.textContent = input.value + (unit || '');
      if (onChange) onChange();
    });
    var row = H.el('div', { class: 'row' }, input, out);
    input.style.flex = '1';
    return {
      el: H.field(label, row), input: input,
      get: function () { return parseFloat(input.value); },
      set: function (v) { input.value = v; out.textContent = v + (unit || ''); }
    };
  }

  function textCtl(H, label, value, placeholder, onChange, hint) {
    var input = H.input({ type: 'text', value: value || '', placeholder: placeholder || '' });
    input.type = 'text'; input.value = value || '';
    if (placeholder) input.placeholder = placeholder;
    input.addEventListener('input', function () { if (onChange) onChange(); });
    return {
      el: H.field(label, input, hint), input: input,
      get: function () { return input.value; },
      set: function (v) { input.value = v; }
    };
  }

  function selectCtl(H, label, options, value, onChange, hint) {
    var sel = H.select(options, value);
    sel.value = value;
    sel.addEventListener('change', function () { if (onChange) onChange(); });
    return {
      el: H.field(label, sel, hint), input: sel,
      get: function () { return sel.value; },
      set: function (v) { sel.value = v; }
    };
  }

  function colorCtl(H, label, value, onChange) {
    var input = H.input({ type: 'color', value: value });
    input.type = 'color'; input.value = value;
    var hex = H.el('span', { class: 'note', text: value });
    input.addEventListener('input', function () {
      hex.textContent = input.value;
      if (onChange) onChange();
    });
    var row = H.el('div', { class: 'row' }, input, hex);
    return {
      el: H.field(label, row), input: input,
      get: function () { return input.value; },
      set: function (v) { input.value = v; hex.textContent = v; }
    };
  }

  function checkCtl(H, label, checked, onChange) {
    var wrap = H.checkbox(label, !!checked);
    wrap.input.addEventListener('change', function () { if (onChange) onChange(); });
    return {
      el: wrap, input: wrap.input,
      get: function () { return !!wrap.input.checked; },
      set: function (v) { wrap.input.checked = !!v; }
    };
  }

  function grid(H) {
    var d = H.el('div', { class: 'grid2' });
    for (var i = 1; i < arguments.length; i++) {
      if (arguments[i]) d.appendChild(arguments[i].el || arguments[i]);
    }
    return d;
  }

  function rowOf(H) {
    var d = H.el('div', { class: 'row' });
    d.style.flexWrap = 'wrap';
    for (var i = 1; i < arguments.length; i++) {
      if (arguments[i]) d.appendChild(arguments[i].el || arguments[i]);
    }
    return d;
  }

  function noteEl(H, text) {
    return H.el('p', { class: 'tool-note', text: text });
  }

  /* ============================================================
     Shared image-tool component
     opts: {
       id, accept, note, emptyText, debounce,
       hideDownload, hideFormat, defaultFormat ('png'|'jpeg'|'webp'),
       filename(api, format) -> string,
       getFormat(api), getQuality(api) -> 0..1,
       buildControls(api) -> element,
       extraActions(api) -> element (extra buttons in the toolbar),
       process(api) -> canvas | null | Promise<canvas|null>,
       onLoad(api), onResult(canvas, api),
       onOriginalClick(x, y, api), onResultClick(x, y, api),
       loadFileOverride(file, api) -> Promise (custom file handling),
       compare (before/after slider over the result preview),
       batch + batchSnapshot(api) + batchItem(api, srcCanvas, file, snapshot)
         -> {canvas, format, quality, filename, note?} (multi-file mode),
       skipEstimate (tool reports result size itself)
     }
     api: { H, state, status, elements, process(), processNow(),
            loadFile(file), loadDataUrl(url, name), loadImageUrl(url, name, size),
            setResultInfo(text), downloadCanvas(canvas, name, format, quality) }
     state: { img, sourceCanvas, srcW, srcH, origW, origH,
              fileName, fileSize, resultCanvas, capped }
     ============================================================ */

  function sharedImageTool(root, H, opts) {
    var state = {
      img: null, sourceCanvas: null, srcW: 0, srcH: 0,
      origW: 0, origH: 0, fileName: '', fileSize: 0,
      resultCanvas: null, capped: false, objectUrl: null, extra: {}
    };
    var status = H.status();
    var processTimer = null;
    var processToken = 0;

    /* --- loader UI --- */
    var fileInput = H.el('input', { type: 'file', accept: opts.accept || 'image/*' });
    fileInput.type = 'file';
    fileInput.accept = opts.accept || 'image/*';
    if (opts.batch) fileInput.multiple = true;
    fileInput.style.display = 'none';

    var dropText = H.el('div', {
      text: opts.dropText || 'Click to choose an image, drag & drop it here, or paste (Ctrl+V). Max 25 MB. Processed locally - nothing is uploaded.'
    });
    var dropzone = H.el('div', { class: 'dropzone' }, dropText, fileInput);
    dropzone.tabIndex = 0;
    dropzone.setAttribute('role', 'button');
    dropzone.setAttribute('aria-label', 'Choose an image file');
    dropzone.addEventListener('click', function () { fileInput.click(); });
    dropzone.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInput.click(); }
    });
    fileInput.addEventListener('change', function () {
      if (fileInput.files && fileInput.files.length) {
        api.loadFiles(Array.prototype.slice.call(fileInput.files));
      }
      fileInput.value = '';
    });
    ['dragenter', 'dragover'].forEach(function (ev) {
      dropzone.addEventListener(ev, function (e) {
        e.preventDefault();
        dropzone.style.outline = '2px dashed currentColor';
      });
    });
    ['dragleave', 'drop'].forEach(function (ev) {
      dropzone.addEventListener(ev, function (e) {
        e.preventDefault();
        dropzone.style.outline = '';
      });
    });
    dropzone.addEventListener('drop', function (e) {
      var files = e.dataTransfer && e.dataTransfer.files;
      if (files && files.length) api.loadFiles(Array.prototype.slice.call(files));
    });

    /* --- original preview --- */
    var info = H.el('p', { class: 'note', text: '' });
    var originalImg = H.el('img', { class: 'preview-img', alt: 'Original image' });
    originalImg.style.display = 'none';
    originalImg.style.maxWidth = '100%';
    if (opts.onOriginalClick) originalImg.style.cursor = 'crosshair';
    var originalWrap = H.el('div', {}, originalImg);
    originalWrap.style.position = 'relative';
    originalWrap.style.display = 'inline-block';
    originalWrap.style.maxWidth = '100%';

    /* --- result preview --- */
    var resultCanvas = H.el('canvas', { class: 'preview-canvas' });
    resultCanvas.style.display = 'none';
    resultCanvas.style.maxWidth = '100%';
    resultCanvas.style.height = 'auto';
    resultCanvas.style.background =
      'repeating-conic-gradient(rgba(128,128,128,.25) 0% 25%, transparent 0% 50%) 0 0/16px 16px';
    if (opts.onResultClick) resultCanvas.style.cursor = 'crosshair';
    var resultInfo = H.el('p', { class: 'note', text: opts.emptyText || 'Upload an image to see the preview here.' });
    var resultBox = H.el('div', { class: 'result-box' });
    var beforeCanvas = null, compareSlider = null, compareRow = null, compareLine = null;
    function applyCompare() {
      if (!beforeCanvas || !compareSlider) return;
      var v = parseFloat(compareSlider.value);
      beforeCanvas.style.clipPath = 'inset(0 ' + (100 - v) + '% 0 0)';
      if (compareLine) compareLine.style.left = v + '%';
    }
    if (opts.compare) {
      resultCanvas.style.display = 'block';
      beforeCanvas = H.el('canvas', { class: 'preview-canvas' });
      beforeCanvas.style.position = 'absolute';
      beforeCanvas.style.left = '0';
      beforeCanvas.style.top = '0';
      beforeCanvas.style.width = '100%';
      beforeCanvas.style.height = '100%';
      beforeCanvas.style.display = 'none';
      beforeCanvas.setAttribute('aria-hidden', 'true');
      compareLine = H.el('div', {});
      compareLine.style.position = 'absolute';
      compareLine.style.top = '0';
      compareLine.style.bottom = '0';
      compareLine.style.width = '2px';
      compareLine.style.marginLeft = '-1px';
      compareLine.style.background = '#fff';
      compareLine.style.boxShadow = '0 0 4px rgba(0,0,0,.7)';
      compareLine.style.pointerEvents = 'none';
      compareLine.style.display = 'none';
      var compareWrap = H.el('div', {}, resultCanvas, beforeCanvas, compareLine);
      compareWrap.style.position = 'relative';
      compareWrap.style.display = 'inline-block';
      compareWrap.style.maxWidth = '100%';
      compareWrap.style.lineHeight = '0';
      compareSlider = H.input({ type: 'range', value: 50, min: 0, max: 100, step: 1 });
      compareSlider.type = 'range';
      compareSlider.min = 0; compareSlider.max = 100; compareSlider.step = 1;
      compareSlider.value = 50;
      compareSlider.style.flex = '1';
      compareSlider.setAttribute('aria-label', 'Before and after comparison slider');
      compareSlider.addEventListener('input', applyCompare);
      compareRow = H.el('div', { class: 'row' },
        H.el('span', { class: 'note', text: 'Before' }), compareSlider,
        H.el('span', { class: 'note', text: 'After' }));
      compareRow.style.display = 'none';
      compareRow.style.alignItems = 'center';
      resultBox.appendChild(compareWrap);
      resultBox.appendChild(compareRow);
    } else {
      resultBox.appendChild(resultCanvas);
    }
    resultBox.appendChild(resultInfo);

    /* --- toolbar: format + download --- */
    var formatSel = null;
    var toolbar = H.el('div', { class: 'toolbar' });
    toolbar.style.flexWrap = 'wrap';
    if (!opts.hideFormat && !opts.hideDownload) {
      formatSel = H.select(
        [['png', 'PNG'], ['jpeg', 'JPEG'], ['webp', 'WebP']],
        opts.defaultFormat || 'png'
      );
      formatSel.value = opts.defaultFormat || 'png';
      formatSel.setAttribute('aria-label', 'Download format');
      formatSel.addEventListener('change', function () { api.process(); });
      toolbar.appendChild(H.field('Format', formatSel));
    }
    var downloadBtn = null;
    if (!opts.hideDownload) {
      downloadBtn = H.button(opts.downloadLabel || 'Download result', function () {
        if (!state.resultCanvas) {
          status.set('Upload an image first, then download the result.', 'error');
          return;
        }
        var format = currentFormat();
        var ext = format === 'jpeg' ? 'jpg' : format;
        var name = opts.filename
          ? opts.filename(api, format)
          : baseName(state.fileName) + '-' + (opts.id || 'result') + '.' + ext;
        downloadCanvas(H, state.resultCanvas, name, format, currentQuality(), status);
      }, 'btn btn-primary');
      toolbar.appendChild(downloadBtn);
    }

    function currentFormat() {
      if (opts.getFormat) return opts.getFormat(api);
      return formatSel ? formatSel.value : (opts.defaultFormat || 'png');
    }
    function currentQuality() {
      if (opts.getQuality) return clamp(opts.getQuality(api), 0.01, 1);
      return 0.92;
    }


    /* --- batch processing (opts.batch tools only) --- */
    var batchBox = null, batchList = null, batchZipBtn = null, batchResults = [];
    if (opts.batch) {
      batchList = H.el('div', {});
      batchZipBtn = H.button('Download all as ZIP', function () {
        if (!batchResults.length) return;
        Promise.all(batchResults.map(function (r) {
          return r.blob.arrayBuffer().then(function (buf) {
            return { name: r.name, data: buf };
          });
        })).then(function (files) {
          var zip = zipStore(files);
          H.download(new Blob([zip], { type: 'application/zip' }),
            (opts.id || 'images') + '-batch.zip');
          status.set('Downloaded ZIP with ' + files.length + ' image(s).', 'ok');
        }).catch(function (err) {
          status.set('Could not build the ZIP: ' + (err && err.message ? err.message : err) +
            ' Individual downloads still work.', 'error');
        });
      }, 'btn btn-primary');
      batchZipBtn.style.display = 'none';
      batchBox = H.el('div', { class: 'result-box' },
        H.el('p', { class: 'note', text: 'Batch results (settings are taken as they were when the files were dropped):' }),
        batchList, batchZipBtn);
      batchBox.style.display = 'none';
    }

    function loadFileToCanvas(file) {
      return new Promise(function (resolve, reject) {
        var url = URL.createObjectURL(file);
        var img = new Image();
        img.onload = function () {
          var w = img.naturalWidth || img.width;
          var h = img.naturalHeight || img.height;
          URL.revokeObjectURL(url);
          if (!w || !h) { reject(new Error('no readable dimensions')); return; }
          var fit = fitDimensions(w, h, MAX_CANVAS_DIM, MAX_CANVAS_DIM, true);
          var canvas = makeCanvas(fit.width, fit.height);
          var ctx = ctx2d(canvas, true);
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(img, 0, 0, fit.width, fit.height);
          resolve(canvas);
        };
        img.onerror = function () {
          URL.revokeObjectURL(url);
          reject(new Error('could not be read as an image'));
        };
        img.src = url;
      });
    }

    function batchRow(text, blob, name) {
      var row = H.el('div', { class: 'row' });
      row.style.flexWrap = 'wrap';
      row.style.alignItems = 'center';
      var label = H.el('span', { class: 'note', text: text });
      label.style.flex = '1';
      label.style.minWidth = '200px';
      row.appendChild(label);
      if (blob) {
        row.appendChild(H.button('Download', function () {
          H.download(blob, name);
        }, 'btn btn-ghost'));
      }
      batchList.appendChild(row);
    }

    function runBatch(files, snapshot) {
      if (!opts.batch || !opts.batchItem) return Promise.resolve();
      var MAX_BATCH = 50;
      var list = files.slice(0, MAX_BATCH);
      batchResults = [];
      batchList.innerHTML = '';
      batchBox.style.display = '';
      batchZipBtn.style.display = 'none';
      if (files.length > MAX_BATCH) {
        batchRow('Only the first ' + MAX_BATCH + ' files were processed (batch limit).', null, null);
      }
      var done = 0, failed = 0;
      var chain = Promise.resolve();
      list.forEach(function (file, index) {
        chain = chain.then(function () {
          status.set('Batch: processing ' + (index + 1) + ' of ' + list.length +
            ' (' + (file.name || 'image') + ')...');
          var isImage = (file.type && file.type.indexOf('image/') === 0) ||
            /\.(png|jpe?g|gif|webp|bmp|avif|svg|ico)$/i.test(file.name || '');
          if (!isImage) throw new Error('not an image file');
          if (file.size > MAX_FILE_BYTES) throw new Error('over the 25 MB limit');
          return loadFileToCanvas(file).then(function (srcCanvas) {
            return Promise.resolve(opts.batchItem(api, srcCanvas, file, snapshot));
          }).then(function (item) {
            if (!item || !item.canvas) throw new Error('processing produced no image');
            return canvasToBlob(item.canvas, item.format || 'png',
              item.quality == null ? 0.92 : item.quality).then(function (blob) {
              if (!blob) throw new Error('browser could not encode ' + (item.format || 'png'));
              var name = item.filename || (baseName(file.name) + '-' + (opts.id || 'result') + '.png');
              batchResults.push({ name: name, blob: blob });
              done++;
              batchRow(name + ' - ' + item.canvas.width + ' x ' + item.canvas.height +
                ' px, ' + formatBytes(file.size) + ' -> ' + formatBytes(blob.size) +
                (item.note ? ' (' + item.note + ')' : ''), blob, name);
            });
          });
        }).catch(function (err) {
          failed++;
          batchRow((file.name || 'image') + ' - skipped: ' +
            (err && err.message ? err.message : err), null, null);
        });
      });
      return chain.then(function () {
        if (batchResults.length > 1) batchZipBtn.style.display = '';
        status.set('Batch finished: ' + done + ' processed' +
          (failed ? ', ' + failed + ' skipped (see list)' : '') +
          '. Download individually' + (batchResults.length > 1 ? ' or all as ZIP.' : '.'),
          done ? 'ok' : 'error');
      });
    }

    /* --- api --- */
    var api = {
      H: H, state: state, status: status,
      elements: {
        dropzone: dropzone, originalImg: originalImg, originalWrap: originalWrap,
        resultCanvas: resultCanvas, resultInfo: resultInfo, info: info, toolbar: toolbar
      },
      setResultInfo: function (text) { resultInfo.textContent = text; },
      currentFormat: currentFormat,
      currentQuality: currentQuality,
      loadFiles: function (files) {
        var list = (files || []).filter(Boolean);
        if (!list.length) return;
        if (opts.batch && list.length > 1) {
          var snapshot = opts.batchSnapshot ? opts.batchSnapshot(api) : null;
          api.loadFile(list[0]); /* preview the first file in the main tool */
          runBatch(list, snapshot);
        } else {
          api.loadFile(list[0]);
        }
      },
      downloadCanvas: function (canvas, name, format, quality) {
        return downloadCanvas(H, canvas, name, format || 'png',
          quality == null ? 0.92 : quality, status);
      },
      process: function () {
        if (processTimer) clearTimeout(processTimer);
        processTimer = setTimeout(function () { api.processNow(); },
          opts.debounce == null ? 40 : opts.debounce);
      },
      processNow: function () {
        if (!state.sourceCanvas && !opts.allowNoImage) return Promise.resolve(null);
        var token = ++processToken;
        var out;
        try {
          out = opts.process ? opts.process(api) : copyCanvas(state.sourceCanvas);
        } catch (err) {
          status.set('Processing failed: ' + (err && err.message ? err.message : err), 'error');
          return Promise.resolve(null);
        }
        return Promise.resolve(out).then(function (canvas) {
          if (token !== processToken) return null; /* a newer run superseded us */
          if (!canvas) {
            state.resultCanvas = null;
            resultCanvas.style.display = 'none';
            if (beforeCanvas) beforeCanvas.style.display = 'none';
            if (compareLine) compareLine.style.display = 'none';
            if (compareRow) compareRow.style.display = 'none';
            return null;
          }
          state.resultCanvas = canvas;
          resultCanvas.width = canvas.width;
          resultCanvas.height = canvas.height;
          ctx2d(resultCanvas).drawImage(canvas, 0, 0);
          resultCanvas.style.display = opts.compare ? 'block' : '';
          if (beforeCanvas && state.sourceCanvas) {
            beforeCanvas.width = canvas.width;
            beforeCanvas.height = canvas.height;
            var bctx = ctx2d(beforeCanvas);
            bctx.imageSmoothingEnabled = true;
            bctx.imageSmoothingQuality = 'high';
            bctx.drawImage(state.sourceCanvas, 0, 0, canvas.width, canvas.height);
            beforeCanvas.style.display = '';
            if (compareLine) compareLine.style.display = '';
            if (compareRow) compareRow.style.display = '';
            applyCompare();
          }
          if (!opts.skipEstimate) {
            resultInfo.textContent = 'Result: ' + canvas.width + ' x ' + canvas.height + ' px';
            canvasToBlob(canvas, currentFormat(), currentQuality()).then(function (blob) {
              if (token !== processToken || !blob) return;
              resultInfo.textContent = 'Result: ' + canvas.width + ' x ' + canvas.height +
                ' px, about ' + formatBytes(blob.size) + ' as ' +
                currentFormat().toUpperCase() + '.';
            });
          }
          if (opts.onResult) opts.onResult(canvas, api);
          return canvas;
        }).catch(function (err) {
          if (token === processToken) {
            status.set('Processing failed: ' + (err && err.message ? err.message : err), 'error');
          }
          return null;
        });
      },
      loadFile: function (file) {
        if (!file) return;
        if (file.size > MAX_FILE_BYTES) {
          status.set('That file is ' + formatBytes(file.size) +
            '. The limit is 25 MB - please choose a smaller image.', 'error');
          return;
        }
        if (opts.loadFileOverride) {
          Promise.resolve(opts.loadFileOverride(file, api)).catch(function (err) {
            status.set(err && err.message ? err.message : 'Could not load that file.', 'error');
          });
          return;
        }
        var isImage = (file.type && file.type.indexOf('image/') === 0) ||
          /\.(png|jpe?g|gif|webp|bmp|avif|svg|ico)$/i.test(file.name || '');
        if (!isImage) {
          status.set('That does not look like an image file. Please choose a PNG, JPEG, WebP, GIF or similar image.', 'error');
          return;
        }
        var url = URL.createObjectURL(file);
        api.loadImageUrl(url, file.name, file.size, true);
      },
      loadDataUrl: function (dataUrl, name) {
        api.loadImageUrl(dataUrl, name || 'image.png', base64ByteSize(dataUrl), false);
      },
      /* Load an <img> from a local object URL / data URL and rasterise it
         into state.sourceCanvas, capping the longest side at 8000 px. */
      loadImageUrl: function (url, name, size, isObjectUrl) {
        var img = new Image();
        img.onload = function () {
          var w = img.naturalWidth || img.width;
          var h = img.naturalHeight || img.height;
          if (!w || !h) {
            status.set('That image has no readable dimensions. Try a different file.', 'error');
            if (isObjectUrl) URL.revokeObjectURL(url);
            return;
          }
          if (state.objectUrl) URL.revokeObjectURL(state.objectUrl);
          state.objectUrl = isObjectUrl ? url : null;
          state.img = img;
          state.origW = w; state.origH = h;
          state.fileName = name || 'image';
          state.fileSize = size || 0;
          var fit = fitDimensions(w, h, MAX_CANVAS_DIM, MAX_CANVAS_DIM, true);
          state.capped = fit.width !== w || fit.height !== h;
          state.srcW = fit.width; state.srcH = fit.height;
          var sc = makeCanvas(fit.width, fit.height);
          var sctx = ctx2d(sc, true);
          sctx.imageSmoothingEnabled = true;
          sctx.imageSmoothingQuality = 'high';
          sctx.drawImage(img, 0, 0, fit.width, fit.height);
          state.sourceCanvas = sc;
          originalImg.src = url;
          originalImg.style.display = '';
          info.textContent = (name || 'Image') + ' - ' + w + ' x ' + h + ' px' +
            (size ? ', ' + formatBytes(size) : '') +
            (state.capped
              ? '. Very large image: working copy capped to ' + fit.width + ' x ' + fit.height +
                ' px (8000 px max per side) so the browser stays responsive.'
              : '.');
          status.set('Image loaded. Adjust the controls - the preview updates automatically.', 'ok');
          if (opts.onLoad) opts.onLoad(api);
          api.processNow();
        };
        img.onerror = function () {
          if (isObjectUrl) URL.revokeObjectURL(url);
          status.set('Could not read that image. It may be corrupted or in a format this browser cannot open (for example HEIC).', 'error');
        };
        img.src = url;
      }
    };

    /* Click-to-pick on original / result, mapped to source/result pixels. */
    function clickCoords(e, el, w, h) {
      var rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      return {
        x: clamp(Math.floor((e.clientX - rect.left) / rect.width * w), 0, w - 1),
        y: clamp(Math.floor((e.clientY - rect.top) / rect.height * h), 0, h - 1)
      };
    }
    if (opts.onOriginalClick) {
      originalImg.addEventListener('click', function (e) {
        if (!state.sourceCanvas) return;
        var p = clickCoords(e, originalImg, state.srcW, state.srcH);
        if (p) opts.onOriginalClick(p.x, p.y, api);
      });
    }
    if (opts.onResultClick) {
      resultCanvas.addEventListener('click', function (e) {
        if (!state.resultCanvas) return;
        var p = clickCoords(e, resultCanvas, state.resultCanvas.width, state.resultCanvas.height);
        if (p) opts.onResultClick(p.x, p.y, api);
      });
    }

    /* Paste an image from the clipboard anywhere in the tool. The document
       listener removes itself once this tool is no longer on the page, and
       never hijacks pasting text into inputs/textareas. */
    function onPaste(e) {
      if (!root.isConnected) {
        document.removeEventListener('paste', onPaste);
        return;
      }
      var cd = e.clipboardData;
      if (!cd) return;
      var files = [];
      if (cd.files && cd.files.length) files = Array.prototype.slice.call(cd.files);
      if (!files.length && cd.items) {
        for (var i = 0; i < cd.items.length; i++) {
          if (cd.items[i].type && cd.items[i].type.indexOf('image/') === 0) {
            var f = cd.items[i].getAsFile();
            if (f) files.push(f);
          }
        }
      }
      if (files.length) {
        e.preventDefault();
        api.loadFiles(files);
      }
    }
    document.addEventListener('paste', onPaste);

    /* --- assemble --- */
    var controls = H.el('div', { class: 'controls' });
    if (opts.buildControls) {
      var built = opts.buildControls(api);
      if (built) controls.appendChild(built);
    }
    if (opts.extraActions) {
      var extra = opts.extraActions(api);
      if (extra) toolbar.appendChild(extra);
    }

    root.appendChild(dropzone);
    root.appendChild(info);
    root.appendChild(originalWrap);
    if (opts.note) root.appendChild(noteEl(H, opts.note));
    root.appendChild(controls);
    root.appendChild(status.el);
    root.appendChild(resultBox);
    if (toolbar.childNodes.length) root.appendChild(toolbar);
    if (batchBox) root.appendChild(batchBox);
    return api;
  }

  function registerImageTool(id, title, desc, render) {
    Mika.register(id, {
      title: title, desc: desc, category: 'Image & Graphics',
      render: function (root, H) { render(root, H); }
    });
  }

  /* ============================================================
     1. Image Resizer
     ============================================================ */
  function renderResizer(root, H) {
    var c = {};
    var apiRef = null;
    function syncFromWidth() {
      if (!apiRef || !apiRef.state.srcW) return;
      if (c.keep.get()) c.height.set(Math.max(1, Math.round(c.width.get() * apiRef.state.srcH / apiRef.state.srcW)));
      apiRef.process();
    }
    function syncFromHeight() {
      if (!apiRef || !apiRef.state.srcW) return;
      if (c.keep.get()) c.width.set(Math.max(1, Math.round(c.height.get() * apiRef.state.srcW / apiRef.state.srcH)));
      apiRef.process();
    }
    sharedImageTool(root, H, {
      id: 'resized',
      batch: true,
      dropText: 'Click to choose image(s), drag & drop, or paste (Ctrl+V). Select multiple files for batch resizing. Max 25 MB each. Processed locally - nothing is uploaded.',
      note: 'Tip: keep "Keep aspect ratio" on to avoid stretching. Upscaling beyond the original size cannot add detail and may look soft. Batch: drop multiple files and each is resized with the settings as they are at drop time - with aspect ratio kept, each image is fitted inside the width x height box; without it, each is stretched to exactly that size. Download results individually or all as ZIP.',
      buildControls: function (api) {
        apiRef = api;
        c.width = numCtl(H, 'Width (px)', 800, 1, MAX_CANVAS_DIM, 1, syncFromWidth);
        c.height = numCtl(H, 'Height (px)', 600, 1, MAX_CANVAS_DIM, 1, syncFromHeight);
        c.keep = checkCtl(H, 'Keep aspect ratio', true, function () { syncFromWidth(); });
        c.percent = rangeCtl(H, 'Scale', 100, 1, 400, 1, '%', function () {
          if (!api.state.srcW) return;
          c.width.set(Math.max(1, Math.round(api.state.srcW * c.percent.get() / 100)));
          c.height.set(Math.max(1, Math.round(api.state.srcH * c.percent.get() / 100)));
          api.process();
        });
        c.preset = selectCtl(H, 'Preset', [
          ['', 'Custom'], ['3840', '3840 px wide (4K)'], ['1920', '1920 px wide (Full HD)'],
          ['1280', '1280 px wide'], ['800', '800 px wide'], ['640', '640 px wide'],
          ['320', '320 px wide (thumbnail)']
        ], '', function () {
          var w = parseInt(c.preset.get(), 10);
          if (w) { c.width.set(w); syncFromWidth(); }
        });
        var wrap = H.el('div', {});
        wrap.appendChild(grid(H, c.width, c.height));
        wrap.appendChild(grid(H, c.percent, c.preset));
        wrap.appendChild(c.keep.el);
        return wrap;
      },
      onLoad: function (api) {
        c.width.set(api.state.srcW);
        c.height.set(api.state.srcH);
        c.percent.set(100);
        c.preset.set('');
      },
      process: function (api) {
        var w = clamp(Math.round(c.width.get()) || api.state.srcW, 1, MAX_CANVAS_DIM);
        var h = clamp(Math.round(c.height.get()) || api.state.srcH, 1, MAX_CANVAS_DIM);
        var out = makeCanvas(w, h);
        var ctx = ctx2d(out);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(api.state.sourceCanvas, 0, 0, w, h);
        return out;
      },
      batchSnapshot: function (api) {
        return {
          width: clamp(Math.round(c.width.get()) || 800, 1, MAX_CANVAS_DIM),
          height: clamp(Math.round(c.height.get()) || 600, 1, MAX_CANVAS_DIM),
          keep: c.keep.get(),
          format: api.currentFormat(),
          quality: api.currentQuality()
        };
      },
      batchItem: function (api, src, file, snap) {
        var w = snap.width, h = snap.height;
        if (snap.keep) {
          var scale = Math.min(snap.width / src.width, snap.height / src.height);
          w = Math.max(1, Math.round(src.width * scale));
          h = Math.max(1, Math.round(src.height * scale));
        }
        var out = makeCanvas(w, h);
        var ctx = ctx2d(out);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(src, 0, 0, w, h);
        var ext = snap.format === 'jpeg' ? 'jpg' : snap.format;
        return {
          canvas: out, format: snap.format, quality: snap.quality,
          filename: baseName(file.name) + '-resized.' + ext
        };
      }
    });
  }

  /* ============================================================
     2. Image Compressor
     ============================================================ */
  function renderCompressor(root, H) {
    var c = {};
    var s = { effectiveQuality: 0.8, afterBytes: null, targetMet: null };
    var sizeInfo = H.el('p', { class: 'note', text: 'Before / after sizes will appear here.' });

    function searchQuality(canvas, format, targetBytes) {
      var lo = 0.05, hi = 0.95, best = null, chain = Promise.resolve();
      var step = function () {
        if (hi - lo < 0.01) return Promise.resolve(best);
        var mid = (lo + hi) / 2;
        return canvasToBlob(canvas, format, mid).then(function (blob) {
          if (!blob) return best;
          if (blob.size <= targetBytes) { best = { quality: mid, blob: blob }; lo = mid; }
          else hi = mid;
          return step();
        });
      };
      return chain.then(step).then(function (found) {
        if (found) return found;
        return canvasToBlob(canvas, format, 0.05).then(function (blob) {
          return { quality: 0.05, blob: blob };
        });
      });
    }


    /* Shared by single + batch mode. cfg: {quality 1-100, format, maxWidth, targetKB}.
       Resolves {canvas, quality (0-1 actually used), afterBytes, targetMet}. */
    function compressCanvas(src, cfg) {
      var base = src;
      if (cfg.maxWidth > 0 && src.width > cfg.maxWidth) {
        var d = fitDimensions(src.width, src.height, cfg.maxWidth, 0, true);
        base = makeCanvas(d.width, d.height);
        var bctx = ctx2d(base);
        bctx.imageSmoothingEnabled = true;
        bctx.imageSmoothingQuality = 'high';
        bctx.drawImage(src, 0, 0, d.width, d.height);
      } else {
        base = copyCanvas(src);
      }
      if (!cfg.targetKB || cfg.targetKB <= 0) {
        return Promise.resolve({
          canvas: base, quality: cfg.quality / 100, afterBytes: null, targetMet: null
        });
      }
      var targetBytes = Math.round(cfg.targetKB * 1024);
      var attempt = function (canvas, roundsLeft) {
        var shrink = function () {
          return attempt(
            cappedCopy(canvas, Math.round(Math.max(canvas.width, canvas.height) * 0.85)),
            roundsLeft - 1);
        };
        var canShrink = roundsLeft > 0 && Math.min(canvas.width, canvas.height) > 50;
        if (cfg.format === 'png') {
          return canvasToBlob(canvas, 'png', 1).then(function (blob) {
            if (blob && blob.size > targetBytes && canShrink) return shrink();
            return {
              canvas: canvas, quality: 1,
              afterBytes: blob ? blob.size : null,
              targetMet: !!(blob && blob.size <= targetBytes)
            };
          });
        }
        return searchQuality(canvas, cfg.format, targetBytes).then(function (found) {
          if (found.blob && found.blob.size > targetBytes && canShrink) return shrink();
          return {
            canvas: canvas, quality: found.quality,
            afterBytes: found.blob ? found.blob.size : null,
            targetMet: !!(found.blob && found.blob.size <= targetBytes)
          };
        });
      };
      return attempt(base, 8);
    }
    function currentCfg() {
      return {
        quality: c.quality.get(), format: c.format.get(),
        maxWidth: Math.round(c.maxWidth.get()), targetKB: c.targetKB.get()
      };
    }

    sharedImageTool(root, H, {
      id: 'compressed',
      compare: true,
      batch: true,
      dropText: 'Click to choose image(s), drag & drop, or paste (Ctrl+V). Select multiple files for batch compression. Max 25 MB each. Processed locally - nothing is uploaded.',
      hideFormat: true,
      skipEstimate: true,
      debounce: 150,
      note: 'Exact-KB limit: an exact target file size cannot be guaranteed. With a target set, the tool searches quality (and shrinks dimensions if needed) to get as close as possible at or under the target, and always reports the real resulting size. PNG is lossless, so its size only drops when dimensions shrink. Batch: drop multiple files to compress each with the settings as they are at drop time, then download individually or all as ZIP. Use the Before/After slider under the preview to compare.',
      getFormat: function () { return c.format ? c.format.get() : 'jpeg'; },
      getQuality: function () { return s.effectiveQuality; },
      buildControls: function (api) {
        c.quality = rangeCtl(H, 'Quality', 80, 1, 100, 1, '', function () { api.process(); });
        c.format = selectCtl(H, 'Output format', [
          ['jpeg', 'JPEG (photos, no transparency)'],
          ['webp', 'WebP (smaller, keeps transparency)'],
          ['png', 'PNG (lossless, quality slider has no effect)']
        ], 'jpeg', function () { api.process(); });
        c.maxWidth = numCtl(H, 'Max width (px, 0 = original)', 0, 0, MAX_CANVAS_DIM, 1,
          function () { api.process(); }, 'Shrinking dimensions is the most reliable way to cut file size.');
        c.targetKB = numCtl(H, 'Target size (KB, 0 = off)', 0, 0, 25600, 1,
          function () { api.process(); }, 'Best effort only - see the exact-KB note above.');
        var wrap = H.el('div', {});
        wrap.appendChild(grid(H, c.quality, c.format));
        wrap.appendChild(grid(H, c.maxWidth, c.targetKB));
        wrap.appendChild(sizeInfo);
        return wrap;
      },
      onLoad: function (api) {
        sizeInfo.textContent = 'Before: ' + formatBytes(api.state.fileSize) +
          ' (' + api.state.origW + ' x ' + api.state.origH + ' px). Compressing...';
      },
      process: function (api) {
        s.afterBytes = null;
        s.targetMet = null;
        return compressCanvas(api.state.sourceCanvas, currentCfg()).then(function (r) {
          s.effectiveQuality = r.quality;
          s.afterBytes = r.afterBytes;
          s.targetMet = r.targetMet;
          return r.canvas;
        });
      },
      batchSnapshot: function () { return currentCfg(); },
      batchItem: function (api, src, file, snap) {
        return compressCanvas(src, snap).then(function (r) {
          var ext = snap.format === 'jpeg' ? 'jpg' : snap.format;
          return {
            canvas: r.canvas, format: snap.format, quality: r.quality,
            filename: baseName(file.name) + '-compressed.' + ext,
            note: r.targetMet === false ? 'target size not reachable' : ''
          };
        });
      },
      onResult: function (canvas, api) {
        var format = c.format.get();
        var show = function (bytes) {
          var before = api.state.fileSize;
          var pct = before > 0 ? Math.round((1 - bytes / before) * 100) : 0;
          sizeInfo.textContent = 'Before: ' + formatBytes(before) + ' -> After: ' +
            formatBytes(bytes) + ' (' + canvas.width + ' x ' + canvas.height + ' px, ' +
            format.toUpperCase() + (format === 'png' ? '' : ', quality ' + Math.round(s.effectiveQuality * 100)) + ')' +
            (before > 0 ? ' - ' + (pct >= 0 ? pct + '% smaller.' : Math.abs(pct) + '% larger than the original; try lower quality or a smaller max width.') : '.') +
            (s.targetMet === false ? ' The target could not be reached even at minimum quality/size.' : '');
          api.setResultInfo('Result: ' + canvas.width + ' x ' + canvas.height + ' px, ' +
            formatBytes(bytes) + ' as ' + format.toUpperCase() + '.');
        };
        if (s.afterBytes != null) show(s.afterBytes);
        else canvasToBlob(canvas, format, s.effectiveQuality).then(function (blob) {
          if (blob) show(blob.size);
        });
      }
    });
  }

  /* ============================================================
     3. Image Cropper (numeric + aspect presets + drag selection)
     ============================================================ */
  function renderCropper(root, H) {
    var c = {};
    var apiRef = null;
    var overlay = null;

    function aspect() { return parseFloat(c.aspect.get()) || 0; }
    function updateOverlay() {
      if (!overlay || !apiRef || !apiRef.state.srcW) return;
      var r = clampCropRect(apiRef.state.srcW, apiRef.state.srcH,
        c.x.get(), c.y.get(), c.w.get(), c.h.get());
      overlay.style.display = '';
      overlay.style.left = (r.x / apiRef.state.srcW * 100) + '%';
      overlay.style.top = (r.y / apiRef.state.srcH * 100) + '%';
      overlay.style.width = (r.width / apiRef.state.srcW * 100) + '%';
      overlay.style.height = (r.height / apiRef.state.srcH * 100) + '%';
    }
    function changed(fromWidth) {
      if (!apiRef || !apiRef.state.srcW) return;
      var a = aspect();
      if (a > 0) {
        if (fromWidth) c.h.set(Math.max(1, Math.round(c.w.get() / a)));
        else c.w.set(Math.max(1, Math.round(c.h.get() * a)));
      }
      updateOverlay();
      apiRef.process();
    }
    function fitAspectCentered() {
      if (!apiRef || !apiRef.state.srcW) return;
      var a = aspect();
      var sw = apiRef.state.srcW, sh = apiRef.state.srcH;
      var w = sw, h = sh;
      if (a > 0) {
        if (sw / sh > a) { h = sh; w = Math.round(sh * a); }
        else { w = sw; h = Math.round(sw / a); }
      }
      c.w.set(w); c.h.set(h);
      c.x.set(Math.round((sw - w) / 2));
      c.y.set(Math.round((sh - h) / 2));
      updateOverlay();
      apiRef.process();
    }

    sharedImageTool(root, H, {
      id: 'cropped',
      note: 'Drag on the original image to select the crop area, or type exact pixel values. Values are clamped to the image bounds.',
      buildControls: function (api) {
        apiRef = api;
        c.x = numCtl(H, 'X (left, px)', 0, 0, MAX_CANVAS_DIM, 1, function () { changed(true); });
        c.y = numCtl(H, 'Y (top, px)', 0, 0, MAX_CANVAS_DIM, 1, function () { changed(true); });
        c.w = numCtl(H, 'Width (px)', 100, 1, MAX_CANVAS_DIM, 1, function () { changed(true); });
        c.h = numCtl(H, 'Height (px)', 100, 1, MAX_CANVAS_DIM, 1, function () { changed(false); });
        c.aspect = selectCtl(H, 'Aspect ratio preset', [
          ['0', 'Free'], ['1', '1:1 Square'], ['1.3333', '4:3'], ['1.5', '3:2'],
          ['1.7778', '16:9'], ['0.5625', '9:16 Portrait'], ['0.8', '4:5 Portrait']
        ], '0', fitAspectCentered);
        var centerBtn = H.button('Center crop', function () {
          if (!api.state.srcW) return;
          c.x.set(Math.max(0, Math.round((api.state.srcW - c.w.get()) / 2)));
          c.y.set(Math.max(0, Math.round((api.state.srcH - c.h.get()) / 2)));
          updateOverlay(); api.process();
        }, 'btn btn-ghost');
        var fullBtn = H.button('Reset to full image', function () {
          c.aspect.set('0'); fitAspectCentered();
        }, 'btn btn-ghost');

        /* drag selection overlay on the original preview */
        overlay = H.el('div', {});
        overlay.style.position = 'absolute';
        overlay.style.border = '2px dashed #fff';
        overlay.style.outline = '1px solid rgba(0,0,0,.6)';
        overlay.style.background = 'rgba(255,255,255,.15)';
        overlay.style.pointerEvents = 'none';
        overlay.style.display = 'none';
        overlay.style.boxSizing = 'border-box';
        api.elements.originalWrap.appendChild(overlay);
        api.elements.originalWrap.style.touchAction = 'none';
        api.elements.originalWrap.style.cursor = 'crosshair';

        var dragStart = null;
        function toSource(e) {
          var rect = api.elements.originalImg.getBoundingClientRect();
          if (!rect.width || !api.state.srcW) return null;
          return {
            x: clamp((e.clientX - rect.left) / rect.width * api.state.srcW, 0, api.state.srcW),
            y: clamp((e.clientY - rect.top) / rect.height * api.state.srcH, 0, api.state.srcH)
          };
        }
        api.elements.originalWrap.addEventListener('pointerdown', function (e) {
          if (!api.state.srcW) return;
          dragStart = toSource(e);
          if (api.elements.originalWrap.setPointerCapture) {
            try { api.elements.originalWrap.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
          }
          e.preventDefault();
        });
        api.elements.originalWrap.addEventListener('pointermove', function (e) {
          if (!dragStart) return;
          var p = toSource(e);
          if (!p) return;
          var x = Math.min(dragStart.x, p.x), y = Math.min(dragStart.y, p.y);
          var w = Math.max(1, Math.abs(p.x - dragStart.x));
          var h = Math.max(1, Math.abs(p.y - dragStart.y));
          var a = aspect();
          if (a > 0) h = w / a;
          c.x.set(Math.round(x)); c.y.set(Math.round(y));
          c.w.set(Math.round(w)); c.h.set(Math.round(h));
          updateOverlay();
          api.process();
        });
        ['pointerup', 'pointercancel'].forEach(function (ev) {
          api.elements.originalWrap.addEventListener(ev, function () { dragStart = null; });
        });

        var wrap = H.el('div', {});
        wrap.appendChild(grid(H, c.x, c.y));
        wrap.appendChild(grid(H, c.w, c.h));
        wrap.appendChild(c.aspect.el);
        wrap.appendChild(rowOf(H, centerBtn, fullBtn));
        return wrap;
      },
      onLoad: function () { fitAspectCentered(); },
      process: function (api) {
        var r = clampCropRect(api.state.srcW, api.state.srcH,
          c.x.get(), c.y.get(), c.w.get(), c.h.get());
        var out = makeCanvas(r.width, r.height);
        ctx2d(out).drawImage(api.state.sourceCanvas, r.x, r.y, r.width, r.height, 0, 0, r.width, r.height);
        return out;
      }
    });
  }

  /* ============================================================
     4. Color Picker
     ============================================================ */
  function renderColorPicker(root, H) {
    var s = { current: null, recent: [] };
    var swatch, hexVal, rgbVal, hslVal, palette, apiRef = null;

    function copy(value, label) {
      if (!value) return;
      H.copyText(value).then(function (ok) {
        if (apiRef) apiRef.status.set(ok ? 'Copied ' + label + ': ' + value : 'Copy failed - select and copy manually: ' + value, ok ? 'ok' : 'error');
      });
    }
    function renderPalette() {
      palette.innerHTML = '';
      if (!s.recent.length) {
        palette.appendChild(H.el('span', { class: 'note', text: 'No colors picked yet.' }));
        return;
      }
      s.recent.forEach(function (hex) {
        var b = H.button('', function () {
          var rgb = hexToRgb(hex);
          if (rgb) pick(rgb.r, rgb.g, rgb.b, false);
        }, 'btn btn-ghost');
        b.style.background = hex;
        b.style.width = '34px'; b.style.height = '34px';
        b.style.padding = '0';
        b.title = hex;
        b.setAttribute('aria-label', 'Picked color ' + hex);
        palette.appendChild(b);
      });
    }
    function pick(r, g, b, addToRecent) {
      var hex = rgbToHex(r, g, b);
      var hsl = rgbToHsl(r, g, b);
      s.current = { r: r, g: g, b: b, hex: hex, hsl: hsl };
      swatch.style.background = hex;
      hexVal.textContent = hex.toUpperCase();
      rgbVal.textContent = 'rgb(' + r + ', ' + g + ', ' + b + ')';
      hslVal.textContent = 'hsl(' + hsl.h + ', ' + hsl.s + '%, ' + hsl.l + '%)';
      if (addToRecent !== false) {
        s.recent = [hex].concat(s.recent.filter(function (x) { return x !== hex; })).slice(0, 12);
        renderPalette();
      }
      if (apiRef) apiRef.status.set('Picked ' + hex.toUpperCase() + ' at the clicked pixel.', 'ok');
    }
    function pickAt(x, y, api) {
      var ctx = ctx2d(api.state.sourceCanvas, true);
      var d = ctx.getImageData(x, y, 1, 1).data;
      pick(d[0], d[1], d[2], true);
    }

    sharedImageTool(root, H, {
      id: 'color-picker',
      hideDownload: true,
      note: 'Click any pixel of the original or preview image to pick its exact color.',
      onOriginalClick: pickAt,
      onResultClick: pickAt,
      buildControls: function (api) {
        apiRef = api;
        swatch = H.el('div', {});
        swatch.style.width = '64px'; swatch.style.height = '64px';
        swatch.style.border = '1px solid rgba(128,128,128,.5)';
        swatch.style.borderRadius = '8px';
        swatch.style.background = 'transparent';
        hexVal = H.el('div', { text: '-' });
        rgbVal = H.el('div', { text: '-' });
        hslVal = H.el('div', { text: '-' });
        function stat(label, valueEl) {
          var d = H.el('div', { class: 'stat' });
          d.appendChild(H.el('div', { class: 'note', text: label }));
          d.appendChild(valueEl);
          return d;
        }
        var stats = H.el('div', { class: 'stat-grid' },
          stat('HEX', hexVal), stat('RGB', rgbVal), stat('HSL', hslVal));
        var copyRow = rowOf(H,
          H.button('Copy HEX', function () { if (s.current) copy(s.current.hex.toUpperCase(), 'HEX'); }, 'btn'),
          H.button('Copy RGB', function () { if (s.current) copy(rgbVal.textContent, 'RGB'); }, 'btn'),
          H.button('Copy HSL', function () { if (s.current) copy(hslVal.textContent, 'HSL'); }, 'btn')
        );
        if (typeof window.EyeDropper === 'function') {
          copyRow.appendChild(H.button('Pick anywhere on screen (EyeDropper)', function () {
            var dropper = new window.EyeDropper();
            dropper.open().then(function (res) {
              var rgb = hexToRgb(res.sRGBHex);
              if (rgb) pick(rgb.r, rgb.g, rgb.b, true);
            }).catch(function () { /* user cancelled */ });
          }, 'btn btn-ghost'));
        }
        palette = H.el('div', { class: 'row' });
        palette.style.flexWrap = 'wrap';
        renderPalette();
        var wrap = H.el('div', {});
        wrap.appendChild(rowOf(H, swatch, stats));
        wrap.appendChild(copyRow);
        wrap.appendChild(H.el('p', { class: 'note', text: 'Recent picks (click to reuse):' }));
        wrap.appendChild(palette);
        return wrap;
      },
      process: function (api) { return copyCanvas(api.state.sourceCanvas); }
    });
  }

  /* ============================================================
     5. Blur Image
     ============================================================ */
  function makeBlurred(src, radius) {
    var out = makeCanvas(src.width, src.height);
    var ctx = ctx2d(out);
    if (radius <= 0) { ctx.drawImage(src, 0, 0); return out; }
    if ('filter' in ctx) {
      ctx.filter = 'blur(' + radius + 'px)';
      /* draw slightly enlarged so blurred edges do not fade to transparent */
      var m = radius * 2;
      ctx.drawImage(src, -m, -m, src.width + m * 2, src.height + m * 2);
      ctx.filter = 'none';
    } else {
      /* fallback: downscale then upscale with smoothing */
      var factor = clamp(1 / (radius / 2), 0.01, 1);
      var small = makeCanvas(Math.max(1, src.width * factor), Math.max(1, src.height * factor));
      ctx2d(small).drawImage(src, 0, 0, small.width, small.height);
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(small, 0, 0, src.width, src.height);
    }
    return out;
  }

  function renderBlur(root, H) {
    var c = {};
    sharedImageTool(root, H, {
      id: 'blurred',
      compare: true,
      defaultFormat: 'png',
      note: 'Region mode blurs a rectangle (position/size in % of the image) - useful for hiding a face, plate or text. Check the preview before sharing: blur is not reversible from the downloaded file, but weak blur can sometimes still be guessed.',
      buildControls: function (api) {
        var go = function () { api.process(); };
        c.radius = rangeCtl(H, 'Blur radius', 12, 0, 80, 1, 'px', go);
        c.mode = selectCtl(H, 'Mode', [
          ['whole', 'Whole image'], ['region', 'Rectangle region only']
        ], 'whole', go);
        c.rx = rangeCtl(H, 'Region X', 25, 0, 95, 1, '%', go);
        c.ry = rangeCtl(H, 'Region Y', 25, 0, 95, 1, '%', go);
        c.rw = rangeCtl(H, 'Region width', 50, 1, 100, 1, '%', go);
        c.rh = rangeCtl(H, 'Region height', 50, 1, 100, 1, '%', go);
        var wrap = H.el('div', {});
        wrap.appendChild(grid(H, c.radius, c.mode));
        wrap.appendChild(grid(H, c.rx, c.ry));
        wrap.appendChild(grid(H, c.rw, c.rh));
        return wrap;
      },
      process: function (api) {
        var src = api.state.sourceCanvas;
        var blurred = makeBlurred(src, c.radius.get());
        if (c.mode.get() !== 'region') return blurred;
        var out = copyCanvas(src);
        var ctx = ctx2d(out);
        var x = src.width * c.rx.get() / 100;
        var y = src.height * c.ry.get() / 100;
        var w = src.width * c.rw.get() / 100;
        var h = src.height * c.rh.get() / 100;
        ctx.save();
        ctx.beginPath();
        ctx.rect(x, y, w, h);
        ctx.clip();
        ctx.drawImage(blurred, 0, 0);
        ctx.restore();
        return out;
      }
    });
  }

  /* ============================================================
     6. Image Filters
     ============================================================ */
  function renderFilters(root, H) {
    var c = {};
    var DEFAULTS = {
      brightness: 100, contrast: 100, saturation: 100,
      grayscale: 0, sepia: 0, hue: 0, invert: 0
    };
    var PRESETS = {
      Normal: {},
      Vivid: { brightness: 105, contrast: 115, saturation: 160 },
      Mono: { grayscale: 100, contrast: 110 },
      Sepia: { sepia: 80, contrast: 95, brightness: 105 },
      Vintage: { sepia: 45, contrast: 90, brightness: 108, saturation: 80 },
      Cool: { hue: -15, saturation: 115, brightness: 102 },
      Warm: { sepia: 30, saturation: 125, brightness: 104 },
      Invert: { invert: 100 }
    };
    function applyPreset(name, api) {
      var p = PRESETS[name] || {};
      Object.keys(DEFAULTS).forEach(function (k) {
        c[k].set(p[k] != null ? p[k] : DEFAULTS[k]);
      });
      api.process();
    }
    sharedImageTool(root, H, {
      id: 'filtered',
      compare: true,
      note: 'Filters are applied exactly as shown in the preview. Very old browsers without canvas filter support will show the unfiltered image.',
      buildControls: function (api) {
        var go = function () { api.process(); };
        c.brightness = rangeCtl(H, 'Brightness', 100, 0, 200, 1, '%', go);
        c.contrast = rangeCtl(H, 'Contrast', 100, 0, 200, 1, '%', go);
        c.saturation = rangeCtl(H, 'Saturation', 100, 0, 300, 1, '%', go);
        c.grayscale = rangeCtl(H, 'Grayscale', 0, 0, 100, 1, '%', go);
        c.sepia = rangeCtl(H, 'Sepia', 0, 0, 100, 1, '%', go);
        c.hue = rangeCtl(H, 'Hue rotate', 0, -180, 180, 1, 'deg', go);
        c.invert = rangeCtl(H, 'Invert', 0, 0, 100, 1, '%', go);
        var presetRow = H.el('div', { class: 'row' });
        presetRow.style.flexWrap = 'wrap';
        Object.keys(PRESETS).forEach(function (name) {
          presetRow.appendChild(H.button(name, function () { applyPreset(name, api); }, 'btn btn-ghost'));
        });
        var wrap = H.el('div', {});
        wrap.appendChild(H.el('p', { class: 'note', text: 'Presets:' }));
        wrap.appendChild(presetRow);
        wrap.appendChild(grid(H, c.brightness, c.contrast));
        wrap.appendChild(grid(H, c.saturation, c.grayscale));
        wrap.appendChild(grid(H, c.sepia, c.hue));
        wrap.appendChild(c.invert.el);
        return wrap;
      },
      process: function (api) {
        var src = api.state.sourceCanvas;
        var out = makeCanvas(src.width, src.height);
        var ctx = ctx2d(out);
        if ('filter' in ctx) {
          ctx.filter =
            'brightness(' + c.brightness.get() + '%) ' +
            'contrast(' + c.contrast.get() + '%) ' +
            'saturate(' + c.saturation.get() + '%) ' +
            'grayscale(' + c.grayscale.get() + '%) ' +
            'sepia(' + c.sepia.get() + '%) ' +
            'hue-rotate(' + c.hue.get() + 'deg) ' +
            'invert(' + c.invert.get() + '%)';
        }
        ctx.drawImage(src, 0, 0);
        return out;
      }
    });
  }

  /* ============================================================
     7. Meme Generator
     ============================================================ */
  function renderMeme(root, H) {
    var c = {};
    function wrapLines(ctx, text, maxWidth) {
      var words = text.split(/\s+/).filter(Boolean);
      var lines = [], line = '';
      words.forEach(function (word) {
        var test = line ? line + ' ' + word : word;
        if (ctx.measureText(test).width > maxWidth && line) {
          lines.push(line);
          line = word;
        } else {
          line = test;
        }
      });
      if (line) lines.push(line);
      return lines;
    }
    sharedImageTool(root, H, {
      id: 'meme',
      note: 'Text is drawn exactly as previewed. Long text wraps automatically; reduce the font size if it covers too much of the image.',
      buildControls: function (api) {
        var go = function () { api.process(); };
        c.top = textCtl(H, 'Top text', '', 'TOP TEXT', go);
        c.bottom = textCtl(H, 'Bottom text', '', 'BOTTOM TEXT', go);
        c.size = rangeCtl(H, 'Font size', 8, 2, 20, 0.5, '% of width', go);
        c.stroke = rangeCtl(H, 'Outline width', 4, 0, 20, 1, 'px', go);
        c.color = colorCtl(H, 'Text color', '#ffffff', go);
        c.strokeColor = colorCtl(H, 'Outline color', '#000000', go);
        c.upper = checkCtl(H, 'UPPERCASE text', true, go);
        var wrap = H.el('div', {});
        wrap.appendChild(grid(H, c.top, c.bottom));
        wrap.appendChild(grid(H, c.size, c.stroke));
        wrap.appendChild(grid(H, c.color, c.strokeColor));
        wrap.appendChild(c.upper.el);
        return wrap;
      },
      process: function (api) {
        var src = api.state.sourceCanvas;
        var out = copyCanvas(src);
        var ctx = ctx2d(out);
        var fontPx = Math.max(10, src.width * c.size.get() / 100);
        ctx.font = 'bold ' + fontPx + 'px Impact, "Arial Black", Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.lineJoin = 'round';
        ctx.fillStyle = c.color.get();
        ctx.strokeStyle = c.strokeColor.get();
        ctx.lineWidth = c.stroke.get();
        var pad = fontPx * 0.25;
        function drawBlock(raw, isTop) {
          var text = (raw || '').trim();
          if (!text) return;
          if (c.upper.get()) text = text.toUpperCase();
          var lines = wrapLines(ctx, text, src.width - pad * 2);
          var lineH = fontPx * 1.08;
          var startY = isTop ? pad : src.height - pad - lines.length * lineH;
          lines.forEach(function (line, i) {
            var y = startY + i * lineH;
            if (ctx.lineWidth > 0) ctx.strokeText(line, src.width / 2, y);
            ctx.fillText(line, src.width / 2, y);
          });
        }
        drawBlock(c.top.get(), true);
        drawBlock(c.bottom.get(), false);
        return out;
      }
    });
  }

  /* ============================================================
     8. Flip Image
     ============================================================ */
  function renderFlip(root, H) {
    var c = {};
    sharedImageTool(root, H, {
      id: 'flipped',
      buildControls: function (api) {
        c.mode = selectCtl(H, 'Flip direction', [
          ['horizontal', 'Horizontal (mirror left-right)'],
          ['vertical', 'Vertical (mirror top-bottom)'],
          ['both', 'Both (180 degree rotation equivalent)']
        ], 'horizontal', function () { api.process(); });
        return c.mode.el;
      },
      process: function (api) {
        var src = api.state.sourceCanvas;
        var out = makeCanvas(src.width, src.height);
        var ctx = ctx2d(out);
        var mode = c.mode.get();
        ctx.translate(mode !== 'vertical' ? src.width : 0, mode !== 'horizontal' ? src.height : 0);
        ctx.scale(mode !== 'vertical' ? -1 : 1, mode !== 'horizontal' ? -1 : 1);
        ctx.drawImage(src, 0, 0);
        return out;
      }
    });
  }

  /* ============================================================
     9. Rotate Image
     ============================================================ */
  function renderRotate(root, H) {
    var c = {};
    sharedImageTool(root, H, {
      id: 'rotated',
      note: 'Custom angles enlarge the canvas so nothing is cropped; the new corners are transparent (PNG/WebP) or filled with the background color.',
      buildControls: function (api) {
        c.angle = rangeCtl(H, 'Angle', 90, -180, 180, 1, 'deg', function () {
          c.angleNum.set(c.angle.get());
          api.process();
        });
        c.angleNum = numCtl(H, 'Angle (exact, degrees)', 90, -360, 360, 1, function () {
          c.angle.set(clamp(c.angleNum.get(), -180, 180));
          api.process();
        });
        c.bg = selectCtl(H, 'Background', [
          ['transparent', 'Transparent'], ['white', 'White'],
          ['black', 'Black'], ['custom', 'Custom color']
        ], 'transparent', function () { api.process(); });
        c.bgColor = colorCtl(H, 'Custom background', '#ffffff', function () { api.process(); });
        var presetRow = H.el('div', { class: 'row' });
        presetRow.style.flexWrap = 'wrap';
        [0, 90, 180, 270, -90].forEach(function (deg) {
          presetRow.appendChild(H.button(deg + ' deg', function () {
            c.angle.set(deg > 180 ? deg - 360 : deg);
            c.angleNum.set(deg);
            api.process();
          }, 'btn btn-ghost'));
        });
        var wrap = H.el('div', {});
        wrap.appendChild(presetRow);
        wrap.appendChild(grid(H, c.angle, c.angleNum));
        wrap.appendChild(grid(H, c.bg, c.bgColor));
        return wrap;
      },
      process: function (api) {
        var src = api.state.sourceCanvas;
        var deg = c.angleNum.get();
        var dims = rotateDimensions(src.width, src.height, deg);
        var scale = Math.min(1, MAX_CANVAS_DIM / dims.width, MAX_CANVAS_DIM / dims.height);
        var out = makeCanvas(dims.width * scale, dims.height * scale);
        var ctx = ctx2d(out);
        if (c.bg.get() !== 'transparent') {
          ctx.fillStyle = c.bg.get() === 'custom' ? c.bgColor.get() : c.bg.get();
          ctx.fillRect(0, 0, out.width, out.height);
        }
        ctx.translate(out.width / 2, out.height / 2);
        ctx.rotate(deg * Math.PI / 180);
        ctx.scale(scale, scale);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(src, -src.width / 2, -src.height / 2);
        return out;
      }
    });
  }

  /* ============================================================
     10. Round Corners
     ============================================================ */
  function renderRoundCorners(root, H) {
    var c = {};
    sharedImageTool(root, H, {
      id: 'rounded',
      defaultFormat: 'png',
      note: 'Download as PNG or WebP to keep the transparent corners. JPEG cannot store transparency, so corners become white.',
      buildControls: function (api) {
        c.radius = rangeCtl(H, 'Corner radius', 10, 0, 50, 1, '% of shorter side',
          function () { api.process(); });
        return c.radius.el;
      },
      process: function (api) {
        var src = api.state.sourceCanvas;
        var out = makeCanvas(src.width, src.height);
        var ctx = ctx2d(out);
        var r = Math.min(src.width, src.height) * c.radius.get() / 100;
        roundedRectPath(ctx, 0, 0, src.width, src.height, r);
        ctx.clip();
        ctx.drawImage(src, 0, 0);
        return out;
      }
    });
  }

  /* ============================================================
     11. Base64 to Image
     ============================================================ */
  function renderBase64ToImage(root, H) {
    var area = null;
    sharedImageTool(root, H, {
      id: 'from-base64',
      emptyText: 'Paste base64 text below and press "Load image", or upload/paste an image file.',
      note: 'Accepts a full data URL (data:image/png;base64,...) or raw base64 text (treated as PNG). Invalid text is rejected with an error instead of producing a broken image.',
      buildControls: function (api) {
        area = H.textarea({ placeholder: 'Paste base64 or a data URL here...', rows: 6 });
        area.rows = 6;
        area.placeholder = 'Paste base64 or a data URL here...';
        area.style.width = '100%';
        area.style.boxSizing = 'border-box';
        var loadBtn = H.button('Load image from text', function () {
          var raw = area.value || '';
          if (!raw.trim()) {
            api.status.set('Paste some base64 text first.', 'error');
            return;
          }
          if (raw.length > MAX_FILE_BYTES * 1.4) {
            api.status.set('That text is too large (over about 25 MB decoded).', 'error');
            return;
          }
          var dataUrl = normalizeBase64Input(raw, 'image/png');
          if (!dataUrl) {
            api.status.set('That is not valid base64 image data. Check for missing characters, or paste a full data:image/...;base64,... URL.', 'error');
            return;
          }
          var mime = dataUrl.slice(5, dataUrl.indexOf(';'));
          var ext = mime === 'image/jpeg' ? 'jpg' : mime.split('/')[1] || 'png';
          api.loadDataUrl(dataUrl, 'base64-image.' + ext);
        }, 'btn btn-primary');
        var clearBtn = H.button('Clear text', function () { area.value = ''; }, 'btn btn-ghost');
        var wrap = H.el('div', {});
        wrap.appendChild(H.field('Base64 / data URL text', area));
        wrap.appendChild(rowOf(H, loadBtn, clearBtn));
        return wrap;
      },
      process: function (api) { return copyCanvas(api.state.sourceCanvas); }
    });
  }

  /* ============================================================
     12. Image to Base64
     ============================================================ */
  function renderImageToBase64(root, H) {
    var c = {};
    var output = null;
    var sizeInfo = H.el('p', { class: 'note', text: '' });
    var token = 0;
    sharedImageTool(root, H, {
      id: 'to-base64',
      hideDownload: true,
      skipEstimate: true,
      note: 'The text below is the exact encoded image. Base64 is about 33% larger than the binary file; very large images produce very long text that some apps cannot paste.',
      buildControls: function (api) {
        var go = function () { api.process(); };
        c.format = selectCtl(H, 'Encode as', [
          ['png', 'PNG'], ['jpeg', 'JPEG'], ['webp', 'WebP']
        ], 'png', go);
        c.quality = rangeCtl(H, 'Quality (JPEG/WebP)', 92, 1, 100, 1, '', go);
        c.prefix = checkCtl(H, 'Include data URL prefix (data:image/...;base64,)', true, go);
        output = H.output('Base64 output');
        var wrap = H.el('div', {});
        wrap.appendChild(grid(H, c.format, c.quality));
        wrap.appendChild(c.prefix.el);
        wrap.appendChild(sizeInfo);
        wrap.appendChild(output.el);
        return wrap;
      },
      process: function (api) { return copyCanvas(api.state.sourceCanvas); },
      onResult: function (canvas, api) {
        var my = ++token;
        canvasToBlob(canvas, c.format.get(), c.quality.get() / 100).then(function (blob) {
          if (!blob || my !== token) return;
          var reader = new FileReader();
          reader.onload = function () {
            if (my !== token) return;
            var dataUrl = String(reader.result || '');
            var text = c.prefix.get() ? dataUrl : dataUrl.replace(/^data:[^,]*,/, '');
            output.set(text);
            sizeInfo.textContent = 'Encoded size: ' + formatBytes(blob.size) + ' binary, ' +
              H.fmt(text.length) + ' characters of text.';
            api.setResultInfo('Result: ' + canvas.width + ' x ' + canvas.height + ' px.');
          };
          reader.readAsDataURL(blob);
        });
      }
    });
  }

  /* ============================================================
     13. SVG to PNG
     ============================================================ */
  function renderSvgToPng(root, H) {
    var c = {};
    var s = { svgText: '', baseW: 0, baseH: 0 };
    var area = null;

    function loadSvgText(api, text, name, size) {
      if (!text || text.indexOf('<svg') === -1) {
        api.status.set('That does not contain an <svg> element. Paste valid SVG markup or choose an .svg file.', 'error');
        return;
      }
      s.svgText = sanitizeSvgText(text);
      var blob = new Blob([s.svgText], { type: 'image/svg+xml;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      api.loadImageUrl(url, name || 'image.svg', size || text.length, true);
    }

    sharedImageTool(root, H, {
      id: 'svg-png',
      accept: '.svg,image/svg+xml',
      hideFormat: true,
      defaultFormat: 'png',
      downloadLabel: 'Download PNG',
      dropText: 'Click to choose an SVG file, drag & drop it here, or paste SVG markup below. Max 25 MB. Processed locally.',
      note: 'Scripts and event handlers are stripped from the SVG before rendering, and it is rendered only through an image element. External images/fonts referenced by URL inside the SVG cannot load in that context, so they may be missing or fall back to a default font in the PNG.',
      loadFileOverride: function (file, api) {
        var isSvg = file.type === 'image/svg+xml' || /\.svg$/i.test(file.name || '');
        if (!isSvg) {
          api.status.set('Please choose an .svg file for this tool.', 'error');
          return;
        }
        var read = file.text ? file.text() : new Promise(function (resolve, reject) {
          var r = new FileReader();
          r.onload = function () { resolve(String(r.result || '')); };
          r.onerror = reject;
          r.readAsText(file);
        });
        return read.then(function (text) { loadSvgText(api, text, file.name, file.size); });
      },
      buildControls: function (api) {
        var go = function () { api.process(); };
        c.width = numCtl(H, 'Output width (px)', 512, 1, MAX_CANVAS_DIM, 1, go,
          'Height follows the SVG aspect ratio. Larger widths stay sharp because SVG is vector.');
        c.bg = selectCtl(H, 'Background', [
          ['transparent', 'Transparent'], ['white', 'White'],
          ['black', 'Black'], ['custom', 'Custom color']
        ], 'transparent', go);
        c.bgColor = colorCtl(H, 'Custom background', '#ffffff', go);
        var scaleRow = H.el('div', { class: 'row' });
        scaleRow.style.flexWrap = 'wrap';
        [1, 2, 4, 8].forEach(function (mult) {
          scaleRow.appendChild(H.button(mult + 'x size', function () {
            if (s.baseW) { c.width.set(Math.min(MAX_CANVAS_DIM, s.baseW * mult)); api.process(); }
          }, 'btn btn-ghost'));
        });
        area = H.textarea({ placeholder: 'Or paste SVG markup here...', rows: 5 });
        area.rows = 5;
        area.placeholder = 'Or paste SVG markup here...';
        area.style.width = '100%';
        area.style.boxSizing = 'border-box';
        var loadBtn = H.button('Load SVG from text', function () {
          loadSvgText(api, area.value || '', 'pasted.svg', (area.value || '').length);
        }, 'btn btn-primary');
        var wrap = H.el('div', {});
        wrap.appendChild(grid(H, c.width, c.bg));
        wrap.appendChild(c.bgColor.el);
        wrap.appendChild(scaleRow);
        wrap.appendChild(H.field('SVG markup', area));
        wrap.appendChild(loadBtn);
        return wrap;
      },
      onLoad: function (api) {
        var size = parseSvgSize(s.svgText);
        s.baseW = size ? size.width : api.state.srcW;
        s.baseH = size ? size.height : api.state.srcH;
        if (!s.baseW || !s.baseH) { s.baseW = 512; s.baseH = 512; }
        c.width.set(Math.min(MAX_CANVAS_DIM, s.baseW));
      },
      process: function (api) {
        var baseW = s.baseW || api.state.srcW;
        var baseH = s.baseH || api.state.srcH;
        var w = clamp(Math.round(c.width.get()) || baseW, 1, MAX_CANVAS_DIM);
        var h = Math.max(1, Math.round(w * baseH / baseW));
        if (h > MAX_CANVAS_DIM) {
          h = MAX_CANVAS_DIM;
          w = Math.max(1, Math.round(h * baseW / baseH));
        }
        var out = makeCanvas(w, h);
        var ctx = ctx2d(out);
        if (c.bg.get() !== 'transparent') {
          ctx.fillStyle = c.bg.get() === 'custom' ? c.bgColor.get() : c.bg.get();
          ctx.fillRect(0, 0, w, h);
        }
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        /* draw the vector image itself so scaling up stays sharp */
        ctx.drawImage(api.state.img, 0, 0, w, h);
        return out;
      }
    });
  }

  /* ============================================================
     14. Favicon Maker (ICO/PNG)
     ============================================================ */
  function renderFavicon(root, H) {
    var c = {};
    var SIZES = [16, 32, 48];

    function makeIcon(api, size) {
      var out = makeCanvas(size, size);
      var ctx = ctx2d(out);
      var pad = size * c.padding.get() / 100;
      ctx.save();
      if (c.shape.get() === 'circle') {
        ctx.beginPath();
        ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
        ctx.clip();
      } else if (c.shape.get() === 'rounded') {
        roundedRectPath(ctx, 0, 0, size, size, size * 0.2);
        ctx.clip();
      }
      if (c.bg.get() !== 'transparent') {
        ctx.fillStyle = c.bg.get() === 'custom' ? c.bgColor.get() : c.bg.get();
        ctx.fillRect(0, 0, size, size);
      }
      var src = api.state.sourceCanvas;
      var avail = size - pad * 2;
      var scale = Math.min(avail / src.width, avail / src.height);
      var w = src.width * scale, h = src.height * scale;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(src, (size - w) / 2, (size - h) / 2, w, h);
      ctx.restore();
      return out;
    }

    sharedImageTool(root, H, {
      id: 'favicon',
      hideDownload: true,
      skipEstimate: true,
      note: 'The preview is enlarged for visibility; downloads are exact 16, 32 and 48 px images. The .ico file contains those three PNG-compressed sizes, which modern browsers and Windows support. A square, simple, high-contrast image works best at 16 px.',
      buildControls: function (api) {
        var go = function () { api.process(); };
        c.padding = rangeCtl(H, 'Padding', 0, 0, 40, 1, '%', go);
        c.shape = selectCtl(H, 'Shape', [
          ['square', 'Square'], ['rounded', 'Rounded corners'], ['circle', 'Circle']
        ], 'square', go);
        c.bg = selectCtl(H, 'Background', [
          ['transparent', 'Transparent'], ['white', 'White'],
          ['black', 'Black'], ['custom', 'Custom color']
        ], 'transparent', go);
        c.bgColor = colorCtl(H, 'Custom background', '#ffffff', go);
        var wrap = H.el('div', {});
        wrap.appendChild(grid(H, c.padding, c.shape));
        wrap.appendChild(grid(H, c.bg, c.bgColor));
        return wrap;
      },
      extraActions: function (api) {
        var row = H.el('div', { class: 'row' });
        row.style.flexWrap = 'wrap';
        row.appendChild(H.button('Download favicon.ico (16/32/48)', function () {
          if (!api.state.sourceCanvas) {
            api.status.set('Upload an image first.', 'error');
            return;
          }
          Promise.all(SIZES.map(function (size) {
            return canvasToBlob(makeIcon(api, size), 'png', 1).then(function (blob) {
              return blob.arrayBuffer().then(function (buf) {
                return { data: buf, width: size, height: size };
              });
            });
          })).then(function (pngs) {
            var ico = icoFromPngs(pngs);
            H.download(new Blob([ico], { type: 'image/x-icon' }), 'favicon.ico');
            api.status.set('Downloaded favicon.ico with 16, 32 and 48 px images.', 'ok');
          }).catch(function (err) {
            api.status.set('Could not build the ICO file: ' + (err && err.message ? err.message : err), 'error');
          });
        }, 'btn btn-primary'));
        SIZES.forEach(function (size) {
          row.appendChild(H.button('PNG ' + size + 'x' + size, function () {
            if (!api.state.sourceCanvas) {
              api.status.set('Upload an image first.', 'error');
              return;
            }
            api.downloadCanvas(makeIcon(api, size), 'favicon-' + size + 'x' + size + '.png', 'png', 1);
          }, 'btn'));
        });
        return row;
      },
      process: function (api) { return makeIcon(api, 128); },
      onResult: function (canvas, api) {
        api.setResultInfo('Preview enlarged to 128 px. Downloads are exact 16, 32 and 48 px.');
      }
    });
  }

  /* ============================================================
     15. Watermark Maker
     ============================================================ */
  function renderWatermark(root, H) {
    var c = {};
    sharedImageTool(root, H, {
      id: 'watermarked',
      note: 'The watermark is burned into the downloaded image exactly as previewed. Keep the original file safe - a burned-in watermark cannot be removed cleanly.',
      buildControls: function (api) {
        var go = function () { api.process(); };
        c.text = textCtl(H, 'Watermark text', '© Your Name', '© Your Name', go);
        c.position = selectCtl(H, 'Position', [
          ['bottom-right', 'Bottom right'], ['bottom-left', 'Bottom left'],
          ['bottom-center', 'Bottom center'], ['top-right', 'Top right'],
          ['top-left', 'Top left'], ['top-center', 'Top center'],
          ['center', 'Center'], ['middle-left', 'Middle left'], ['middle-right', 'Middle right']
        ], 'bottom-right', go);
        c.opacity = rangeCtl(H, 'Opacity', 60, 5, 100, 1, '%', go);
        c.size = rangeCtl(H, 'Text size', 5, 1, 25, 0.5, '% of width', go);
        c.rotation = rangeCtl(H, 'Rotation', 0, -90, 90, 1, 'deg', go);
        c.color = colorCtl(H, 'Text color', '#ffffff', go);
        c.tile = checkCtl(H, 'Tile across the whole image', false, go);
        var wrap = H.el('div', {});
        wrap.appendChild(grid(H, c.text, c.position));
        wrap.appendChild(grid(H, c.opacity, c.size));
        wrap.appendChild(grid(H, c.rotation, c.color));
        wrap.appendChild(c.tile.el);
        return wrap;
      },
      process: function (api) {
        var src = api.state.sourceCanvas;
        var out = copyCanvas(src);
        var text = c.text.get().trim();
        if (!text) return out;
        var ctx = ctx2d(out);
        var fontPx = Math.max(10, src.width * c.size.get() / 100);
        ctx.font = 'bold ' + fontPx + 'px Arial, sans-serif';
        ctx.fillStyle = c.color.get();
        ctx.globalAlpha = c.opacity.get() / 100;
        ctx.shadowColor = 'rgba(0,0,0,.45)';
        ctx.shadowBlur = Math.max(1, fontPx * 0.08);
        ctx.shadowOffsetY = Math.max(1, fontPx * 0.04);
        var rad = c.rotation.get() * Math.PI / 180;
        var textW = ctx.measureText(text).width;

        function drawAt(x, y, align, baseline) {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(rad);
          ctx.textAlign = align;
          ctx.textBaseline = baseline;
          ctx.fillText(text, 0, 0);
          ctx.restore();
        }

        if (c.tile.get()) {
          var stepX = textW + fontPx * 3;
          var stepY = fontPx * 4;
          for (var y = stepY / 2; y < src.height + stepY; y += stepY) {
            for (var x = stepX / 2; x < src.width + stepX; x += stepX) {
              drawAt(x, y, 'center', 'middle');
            }
          }
        } else {
          var margin = fontPx * 0.6;
          var pos = c.position.get();
          var x = pos.indexOf('left') !== -1 ? margin
            : pos.indexOf('right') !== -1 ? src.width - margin : src.width / 2;
          var align = pos.indexOf('left') !== -1 ? 'left'
            : pos.indexOf('right') !== -1 ? 'right' : 'center';
          var y = pos.indexOf('top') === 0 ? margin
            : pos.indexOf('bottom') === 0 ? src.height - margin : src.height / 2;
          var baseline = pos.indexOf('top') === 0 ? 'top'
            : pos.indexOf('bottom') === 0 ? 'bottom' : 'middle';
          drawAt(x, y, align, baseline);
        }
        ctx.globalAlpha = 1;
        return out;
      }
    });
  }

  /* ============================================================
     Registrations (15 image tools)
     ============================================================ */
  registerImageTool('image-resizer', 'Image Resizer',
    'Resize an image to exact pixel dimensions or a percentage, with aspect-ratio lock and presets. Batch mode resizes many images at once with individual or ZIP downloads. Processed locally in your browser.',
    renderResizer);
  registerImageTool('image-compressor', 'Image Compressor',
    'Reduce image file size with quality, format and max-width controls, with before/after sizes. An exact target KB cannot be guaranteed; the tool gets as close as possible at or under a target and reports the real size. Includes a before/after slider and batch compression with ZIP download.',
    renderCompressor);
  registerImageTool('image-cropper', 'Image Cropper',
    'Crop by dragging a selection on the image or typing exact X/Y/width/height pixels, with aspect-ratio presets.',
    renderCropper);
  registerImageTool('color-picker', 'Color Picker',
    'Click any pixel of an image to get its exact HEX, RGB and HSL values, with copy buttons and a palette of recent picks.',
    renderColorPicker);
  registerImageTool('blur-image', 'Blur Image',
    'Blur a whole image or just a rectangle region, for example to hide a face, number plate or private text before sharing, with a before/after comparison slider.',
    renderBlur);
  registerImageTool('image-filters', 'Image Filters',
    'Adjust brightness, contrast, saturation, grayscale, sepia, hue and invert with live preview, one-click presets and a before/after comparison slider.',
    renderFilters);
  registerImageTool('meme-generator', 'Meme Generator',
    'Add outlined top and bottom text to an image and download the finished meme.',
    renderMeme);
  registerImageTool('flip-image', 'Flip Image',
    'Mirror an image horizontally, vertically or both, and download the result.',
    renderFlip);
  registerImageTool('rotate-image', 'Rotate Image',
    'Rotate by 90, 180 or 270 degrees or any custom angle, with transparent or colored corners.',
    renderRotate);
  registerImageTool('round-corners', 'Round Corners',
    'Round the corners of an image with transparent corners, downloaded as PNG or WebP.',
    renderRoundCorners);
  registerImageTool('base64-to-image', 'Base64 to Image',
    'Turn base64 text or a data URL back into an image you can preview and download, with validation of the input.',
    renderBase64ToImage);
  registerImageTool('image-to-base64', 'Image to Base64',
    'Encode an image as base64 text or a data URL for use in HTML, CSS or code, with copy button and size info.',
    renderImageToBase64);
  registerImageTool('svg-to-png', 'SVG to PNG',
    'Convert an SVG file or pasted SVG markup to a PNG at any width, with transparent or colored background.',
    renderSvgToPng);
  registerImageTool('favicon-maker', 'Favicon Maker (ICO/PNG)',
    'Create a favicon.ico containing 16, 32 and 48 px images, plus individual PNG favicons, from any image.',
    renderFavicon);
  registerImageTool('watermark-maker', 'Watermark Maker',
    'Add a text watermark at any position, opacity, size and rotation, or tiled across the whole image.',
    renderWatermark);
})();
