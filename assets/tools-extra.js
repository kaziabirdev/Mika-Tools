/* Mika Tools - extra tools: image conversion, palette extraction, unit
   conversion, hashing, UUIDs, Base64 text, text diff, slugs and CSS
   gradients. Loaded after core.js. Everything runs locally in the browser;
   no file or text is uploaded anywhere. Pure helpers are exposed on
   Mika.pure and do not touch the DOM (hashText/uuid use Web Crypto). */
(function () {
  'use strict';

  var Mika = (typeof window !== 'undefined' && window.Mika) ||
    (typeof globalThis !== 'undefined' && globalThis.Mika) || null;
  if (!Mika || typeof Mika.register !== 'function') return;
  Mika.pure = Mika.pure || {};

  var MAX_IMAGE_BYTES = 25 * 1024 * 1024;   /* 25 MB */
  var MAX_IMAGE_PIXELS = 80000000;          /* 80 megapixels */
  var MAX_HASH_FILE_BYTES = 100 * 1024 * 1024;

  /* ============================================================
     Pure helpers
     ============================================================ */

  function clamp(v, min, max) {
    v = Number(v);
    if (!isFinite(v)) return min;
    return Math.min(max, Math.max(min, v));
  }

  function fmtBytes(n) {
    n = Number(n);
    if (!isFinite(n) || n < 0) return '—';
    if (n < 1024) return n + ' B';
    var units = ['KB', 'MB', 'GB'];
    var v = n / 1024, i = 0;
    while (v >= 1024 && i < units.length - 1) { v /= 1024; i++; }
    return (Math.round(v * 100) / 100) + ' ' + units[i];
  }

  /* Readable number: up to 12 significant digits, exponent when extreme. */
  function fmtNum(n) {
    if (typeof n !== 'number' || !isFinite(n)) return String(n);
    if (n === 0) return '0';
    var a = Math.abs(n);
    if (a >= 1e15 || a < 1e-9) {
      return n.toExponential(6).replace(/\.?0+e/, 'e');
    }
    var s = n.toPrecision(12);
    if (s.indexOf('e') > -1) s = String(Math.round(n * 1e10) / 1e10);
    if (s.indexOf('.') > -1) s = s.replace(/0+$/, '').replace(/\.$/, '');
    return s;
  }

  function rgbToHex(r, g, b) {
    function part(v) {
      var s = Math.round(clamp(v, 0, 255)).toString(16);
      return s.length === 1 ? '0' + s : s;
    }
    return '#' + part(r) + part(g) + part(b);
  }

  /* ---------- Unit conversion ---------- */
  /* Factors are exact definitions where they exist (inch = 25.4 mm,
     pound = 0.45359237 kg, US gallon = 3.785411784 L, etc.).
     Base units: metre, kilogram, square metre, litre, metre/second,
     byte, second. Temperature is affine and handled separately. */
  var UNITS = {
    length: {
      label: 'Length',
      units: [
        ['mm', 'Millimetre (mm)', 0.001], ['cm', 'Centimetre (cm)', 0.01],
        ['m', 'Metre (m)', 1], ['km', 'Kilometre (km)', 1000],
        ['in', 'Inch (in)', 0.0254], ['ft', 'Foot (ft)', 0.3048],
        ['yd', 'Yard (yd)', 0.9144], ['mi', 'Mile (mi)', 1609.344],
        ['nmi', 'Nautical mile (nmi)', 1852]
      ]
    },
    weight: {
      label: 'Weight',
      units: [
        ['mg', 'Milligram (mg)', 0.000001], ['g', 'Gram (g)', 0.001],
        ['kg', 'Kilogram (kg)', 1], ['t', 'Tonne (t)', 1000],
        ['oz', 'Ounce (oz)', 0.028349523125], ['lb', 'Pound (lb)', 0.45359237],
        ['st', 'Stone (st)', 6.35029318]
      ]
    },
    temperature: {
      label: 'Temperature',
      units: [
        ['c', 'Celsius (°C)', null], ['f', 'Fahrenheit (°F)', null],
        ['k', 'Kelvin (K)', null], ['r', 'Rankine (°R)', null]
      ]
    },
    area: {
      label: 'Area',
      units: [
        ['mm2', 'Square millimetre (mm²)', 0.000001],
        ['cm2', 'Square centimetre (cm²)', 0.0001],
        ['m2', 'Square metre (m²)', 1], ['ha', 'Hectare (ha)', 10000],
        ['km2', 'Square kilometre (km²)', 1000000],
        ['in2', 'Square inch (in²)', 0.00064516],
        ['ft2', 'Square foot (ft²)', 0.09290304],
        ['yd2', 'Square yard (yd²)', 0.83612736],
        ['acre', 'Acre', 4046.8564224],
        ['mi2', 'Square mile (mi²)', 2589988.110336]
      ]
    },
    volume: {
      label: 'Volume',
      units: [
        ['ml', 'Millilitre (ml)', 0.001], ['l', 'Litre (L)', 1],
        ['m3', 'Cubic metre (m³)', 1000],
        ['tsp', 'Teaspoon, US (tsp)', 0.00492892159375],
        ['tbsp', 'Tablespoon, US (tbsp)', 0.01478676478125],
        ['floz', 'Fluid ounce, US (fl oz)', 0.0295735295625],
        ['cup', 'Cup, US (cup)', 0.2365882365],
        ['pt', 'Pint, US (pt)', 0.473176473],
        ['qt', 'Quart, US (qt)', 0.946352946],
        ['gal', 'Gallon, US (gal)', 3.785411784],
        ['in3', 'Cubic inch (in³)', 0.016387064],
        ['ft3', 'Cubic foot (ft³)', 28.316846592]
      ]
    },
    speed: {
      label: 'Speed',
      units: [
        ['mps', 'Metres per second (m/s)', 1],
        ['kmh', 'Kilometres per hour (km/h)', 1000 / 3600],
        ['mph', 'Miles per hour (mph)', 0.44704],
        ['fps', 'Feet per second (ft/s)', 0.3048],
        ['knot', 'Knot (kn)', 1852 / 3600]
      ]
    },
    data: {
      label: 'Data',
      units: [
        ['bit', 'Bit', 0.125], ['byte', 'Byte (B)', 1],
        ['kb', 'Kilobyte (KB, 1000 B)', 1000],
        ['mb', 'Megabyte (MB, 1000 KB)', 1000000],
        ['gb', 'Gigabyte (GB, 1000 MB)', 1000000000],
        ['tb', 'Terabyte (TB, 1000 GB)', 1000000000000],
        ['pb', 'Petabyte (PB, 1000 TB)', 1000000000000000],
        ['kib', 'Kibibyte (KiB, 1024 B)', 1024],
        ['mib', 'Mebibyte (MiB, 1024 KiB)', 1048576],
        ['gib', 'Gibibyte (GiB, 1024 MiB)', 1073741824],
        ['tib', 'Tebibyte (TiB, 1024 GiB)', 1099511627776],
        ['pib', 'Pebibyte (PiB, 1024 TiB)', 1125899906842624]
      ]
    },
    time: {
      label: 'Time',
      units: [
        ['ms', 'Millisecond (ms)', 0.001], ['s', 'Second (s)', 1],
        ['min', 'Minute (min)', 60], ['h', 'Hour (h)', 3600],
        ['day', 'Day', 86400], ['week', 'Week', 604800],
        ['year', 'Year (365.25 days)', 31557600]
      ]
    }
  };

  var UNIT_ALIASES = {
    lengths: 'length', weights: 'weight', mass: 'weight',
    temperatures: 'temperature', temp: 'temperature',
    areas: 'area', volumes: 'volume', speeds: 'speed',
    storage: 'data', times: 'time', duration: 'time',
    metre: 'm', meter: 'm', metres: 'm', meters: 'm',
    kilometre: 'km', kilometer: 'km', centimetre: 'cm', centimeter: 'cm',
    millimetre: 'mm', millimeter: 'mm', inch: 'in', inches: 'in',
    foot: 'ft', feet: 'ft', yard: 'yd', yards: 'yd', mile: 'mi', miles: 'mi',
    gram: 'g', grams: 'g', kilogram: 'kg', kilograms: 'kg',
    milligram: 'mg', tonne: 't', tonnes: 't', 'metric-ton': 't',
    ounce: 'oz', ounces: 'oz', pound: 'lb', pounds: 'lb', lbs: 'lb', stone: 'st',
    celsius: 'c', '°c': 'c', fahrenheit: 'f', '°f': 'f', kelvin: 'k',
    rankine: 'r', '°r': 'r',
    'm²': 'm2', 'km²': 'km2', 'cm²': 'cm2', 'mm²': 'mm2', 'ft²': 'ft2',
    'in²': 'in2', 'yd²': 'yd2', 'mi²': 'mi2', hectare: 'ha', hectares: 'ha',
    acres: 'acre', sqm: 'm2', sqft: 'ft2',
    litre: 'l', liter: 'l', litres: 'l', liters: 'l',
    millilitre: 'ml', milliliter: 'ml', gallon: 'gal', gallons: 'gal',
    'fl-oz': 'floz', cups: 'cup', teaspoon: 'tsp', tablespoon: 'tbsp',
    pint: 'pt', quart: 'qt', 'm³': 'm3', 'ft³': 'ft3', 'in³': 'in3',
    'm/s': 'mps', 'km/h': 'kmh', kmh2: 'kmh', 'ft/s': 'fps', knots: 'knot', kn: 'knot',
    bits: 'bit', bytes: 'byte', b: 'byte',
    second: 's', seconds: 's', sec: 's', minute: 'min', minutes: 'min',
    hour: 'h', hours: 'h', hr: 'h', days: 'day', weeks: 'week',
    years: 'year', millisecond: 'ms', milliseconds: 'ms'
  };

  function normKey(s) {
    return String(s == null ? '' : s).trim().toLowerCase().replace(/[\s_]+/g, '-');
  }

  function findUnit(category, key) {
    var cat = UNITS[category];
    var k = normKey(key);
    if (UNIT_ALIASES[k] && UNITS[category]) k = UNIT_ALIASES[k];
    for (var i = 0; i < cat.units.length; i++) {
      if (cat.units[i][0] === k) return cat.units[i];
    }
    return null;
  }

  function tempToCelsius(v, from) {
    if (from === 'c') return v;
    if (from === 'f') return (v - 32) * 5 / 9;
    if (from === 'k') return v - 273.15;
    if (from === 'r') return v * 5 / 9 - 273.15;
    throw new Error('Unknown temperature unit: ' + from);
  }
  function celsiusToTemp(c, to) {
    if (to === 'c') return c;
    if (to === 'f') return c * 9 / 5 + 32;
    if (to === 'k') return c + 273.15;
    if (to === 'r') return (c + 273.15) * 9 / 5;
    throw new Error('Unknown temperature unit: ' + to);
  }

  function convertUnit(category, value, from, to) {
    var catKey = normKey(category);
    if (UNIT_ALIASES[catKey] && UNITS[UNIT_ALIASES[catKey]]) catKey = UNIT_ALIASES[catKey];
    if (!UNITS[catKey]) throw new Error('Unknown category: ' + category);
    var v = Number(value);
    if (!isFinite(v)) throw new Error('Value must be a number.');
    var f = findUnit(catKey, from), t = findUnit(catKey, to);
    if (!f) throw new Error('Unknown ' + catKey + ' unit: ' + from);
    if (!t) throw new Error('Unknown ' + catKey + ' unit: ' + to);
    if (f[0] === t[0]) return v;
    if (catKey === 'temperature') return celsiusToTemp(tempToCelsius(v, f[0]), t[0]);
    return v * f[2] / t[2];
  }

  /* ---------- Base64 (UTF-8 safe) ---------- */
  var B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

  function bytesToBase64(bytes) {
    if (typeof btoa === 'function') {
      var bin = '', CHUNK = 0x8000;
      for (var i = 0; i < bytes.length; i += CHUNK) {
        bin += String.fromCharCode.apply(null, bytes.subarray(i, i + CHUNK));
      }
      return btoa(bin);
    }
    var out = '';
    for (var j = 0; j < bytes.length; j += 3) {
      var a = bytes[j], hasB = j + 1 < bytes.length, hasC = j + 2 < bytes.length;
      var b = hasB ? bytes[j + 1] : 0, c = hasC ? bytes[j + 2] : 0;
      out += B64[a >> 2] + B64[((a & 3) << 4) | (b >> 4)] +
        (hasB ? B64[((b & 15) << 2) | (c >> 6)] : '=') +
        (hasC ? B64[c & 63] : '=');
    }
    return out;
  }

  function base64ToBytes(s) {
    if (typeof atob === 'function') {
      var bin = atob(s), bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return bytes;
    }
    var clean = s.replace(/=+$/, '');
    var out = [], acc = 0, bits = 0;
    for (var j = 0; j < clean.length; j++) {
      var idx = B64.indexOf(clean[j]);
      if (idx < 0) throw new Error('Invalid Base64 character: ' + clean[j]);
      acc = (acc << 6) | idx; bits += 6;
      if (bits >= 8) { bits -= 8; out.push((acc >> bits) & 255); }
    }
    return new Uint8Array(out);
  }

  function base64EncodeText(text) {
    return bytesToBase64(new TextEncoder().encode(String(text == null ? '' : text)));
  }

  function base64DecodeText(b64) {
    var s = String(b64 == null ? '' : b64).replace(/\s+/g, '');
    if (s === '') return '';
    if (!/^[A-Za-z0-9+/]+={0,2}$/.test(s)) {
      throw new Error('Invalid Base64: only A–Z, a–z, 0–9, + and / are allowed, with = padding at the end.');
    }
    var pad = (s.match(/=+$/) || [''])[0].length;
    if (pad > 0 && s.length % 4 !== 0) throw new Error('Invalid Base64 length or padding.');
    if (s.length % 4 === 1) throw new Error('Invalid Base64 length.');
    while (s.length % 4 !== 0) s += '=';
    var bytes;
    try { bytes = base64ToBytes(s); }
    catch (e) { throw new Error('Invalid Base64 input.'); }
    try {
      return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    } catch (e) {
      throw new Error('Decoded bytes are not valid UTF-8 text. This Base64 may contain binary data, not text.');
    }
  }

  /* ---------- Line diff (LCS) ---------- */
  function splitLines(x) {
    if (Array.isArray(x)) return x.map(function (l) { return String(l); });
    var s = String(x == null ? '' : x);
    if (s === '') return [];
    return s.replace(/\r\n?/g, '\n').split('\n');
  }

  function diffLines(a, b, opts) {
    opts = opts || {};
    var ignoreWs = !!(opts.ignoreWhitespace || opts.ignore_whitespace);
    var ignoreCase = !!(opts.ignoreCase || opts.ignore_case);
    var A = splitLines(a), B = splitLines(b);
    if (A.length * B.length > 4000000) {
      throw new Error('Text is too large to diff line by line (limit about 2,000 lines per side).');
    }
    function key(line) {
      var s = line;
      if (ignoreWs) s = s.trim().replace(/\s+/g, ' ');
      if (ignoreCase) s = s.toLowerCase();
      return s;
    }
    var ka = A.map(key), kb = B.map(key);
    var n = A.length, m = B.length, i, j;
    /* dp[i][j] = LCS length of A[i..] and B[j..] */
    var dp = [];
    for (i = 0; i <= n; i++) { dp.push(new Int32Array(m + 1)); }
    for (i = n - 1; i >= 0; i--) {
      for (j = m - 1; j >= 0; j--) {
        dp[i][j] = ka[i] === kb[j] ? dp[i + 1][j + 1] + 1
          : Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
    var out = [];
    i = 0; j = 0;
    while (i < n && j < m) {
      if (ka[i] === kb[j]) { out.push({ type: 'same', text: A[i] }); i++; j++; }
      else if (dp[i + 1][j] >= dp[i][j + 1]) { out.push({ type: 'remove', text: A[i] }); i++; }
      else { out.push({ type: 'add', text: B[j] }); j++; }
    }
    while (i < n) { out.push({ type: 'remove', text: A[i] }); i++; }
    while (j < m) { out.push({ type: 'add', text: B[j] }); j++; }
    return out;
  }

  /* ---------- Slug ---------- */
  var TRANSLIT = {
    'ß': 'ss', 'æ': 'ae', 'Æ': 'ae', 'œ': 'oe', 'Œ': 'oe', 'ø': 'o', 'Ø': 'o',
    'đ': 'd', 'Đ': 'd', 'ð': 'd', 'Ð': 'd', 'ł': 'l', 'Ł': 'l', 'þ': 'th',
    'Þ': 'th', 'ı': 'i', 'ŋ': 'n', 'Ŋ': 'n', 'ƒ': 'f', 'ħ': 'h', 'Ħ': 'h',
    'ŧ': 't', 'Ŧ': 't', 'ȼ': 'c', 'Ȼ': 'c', 'ɍ': 'r', 'Ɍ': 'r', '₫': 'd'
  };

  function slugify(text, opts) {
    opts = opts || {};
    var sep = opts.separator || opts.sep || '-';
    if (sep !== '-' && sep !== '_') sep = '-';
    var keepUnicode = !!(opts.keepUnicode || opts.keep_unicode || opts.unicode || opts.keepBengali);
    var lower = opts.lowercase !== false && opts.lower !== false;
    var maxLength = Number(opts.maxLength != null ? opts.maxLength : opts.max_length);
    if (!isFinite(maxLength) || maxLength < 0) maxLength = 0;

    var s = String(text == null ? '' : text);
    s = s.replace(/[ßæÆœŒøØđĐðÐłŁþÞıŋŊƒħĦŧŦȼȻɍɌ₫]/g, function (ch) { return TRANSLIT[ch] || ch; });
    /* Strip accents: é -> e, ñ -> n, ü -> u (NFD then drop combining marks,
       but keep Bengali vowel signs when keeping Unicode: those are marks
       too, so only strip the Latin combining range U+0300–U+036F). */
    if (typeof s.normalize === 'function') {
      s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      if (keepUnicode && typeof s.normalize === 'function') s = s.normalize('NFC');
    }
    s = s.replace(/['’`]/g, ''); /* don't -> dont */
    if (lower) s = s.toLowerCase();
    if (keepUnicode) {
      /* Keep letters, numbers and marks (Bengali vowel signs are marks). */
      s = s.replace(/[^\p{L}\p{N}\p{M}]+/gu, sep);
    } else {
      s = s.replace(/[^a-zA-Z0-9]+/g, sep);
    }
    var esc = sep === '-' ? '\\-' : '_';
    s = s.replace(new RegExp('^' + esc + '+|' + esc + '+$', 'g'), '');
    if (maxLength > 0 && s.length > maxLength) {
      var cut = s.slice(0, maxLength);
      var lastSep = cut.lastIndexOf(sep);
      /* Prefer ending on a whole word, unless that would lose most of it. */
      if (lastSep >= Math.floor(maxLength / 2)) cut = cut.slice(0, lastSep);
      s = cut.replace(new RegExp(esc + '+$'), '');
    }
    return s;
  }

  /* ---------- CSS gradient ---------- */
  function validColor(c) {
    c = String(c == null ? '' : c).trim();
    if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(c)) return c.toLowerCase();
    if (/^(rgb|rgba|hsl|hsla)\([\d\s.,%/]+\)$/i.test(c)) return c;
    if (/^[a-zA-Z]+$/.test(c)) return c.toLowerCase(); /* named colour / transparent */
    return null;
  }

  function normaliseStops(opts) {
    var raw = (opts && (opts.stops || opts.colors || opts.colours)) || [];
    var stops = raw.map(function (st, idx) {
      var color, pos;
      if (typeof st === 'string') { color = st; pos = raw.length > 1 ? idx * 100 / (raw.length - 1) : 0; }
      else {
        color = st.color || st.colour || st.hex || st.value;
        pos = st.position != null ? st.position : (st.pos != null ? st.pos :
          (st.offset != null ? st.offset : (raw.length > 1 ? idx * 100 / (raw.length - 1) : 0)));
      }
      var c = validColor(color);
      if (!c) throw new Error('Invalid colour: ' + color);
      pos = Number(pos);
      if (!isFinite(pos)) throw new Error('Invalid stop position: ' + pos);
      /* Accept 0–1 fractions as well as 0–100 percentages. */
      if (pos > 0 && pos <= 1 && raw.some(function (x) {
        return x && typeof x === 'object' && Number(x.position != null ? x.position : x.pos) <= 1;
      }) && opts && opts.fractions) pos = pos * 100;
      return { color: c, position: clamp(pos, 0, 100) };
    });
    if (stops.length < 2) throw new Error('A gradient needs at least 2 colour stops.');
    stops.sort(function (a, b) { return a.position - b.position; });
    return stops;
  }

  function gradientCss(opts) {
    opts = opts || {};
    var type = String(opts.type || 'linear').toLowerCase();
    if (type !== 'linear' && type !== 'radial') throw new Error('Gradient type must be "linear" or "radial".');
    var stops = normaliseStops(opts);
    var parts = stops.map(function (st) {
      return st.color + ' ' + fmtNum(Math.round(st.position * 100) / 100) + '%';
    }).join(', ');
    if (type === 'radial') {
      var shape = String(opts.shape || 'circle').toLowerCase();
      if (shape !== 'circle' && shape !== 'ellipse') shape = 'circle';
      return 'radial-gradient(' + shape + ', ' + parts + ')';
    }
    var angle = Number(opts.angle != null ? opts.angle : 90);
    if (!isFinite(angle)) throw new Error('Angle must be a number.');
    angle = ((angle % 360) + 360) % 360;
    return 'linear-gradient(' + fmtNum(angle) + 'deg, ' + parts + ')';
  }

  /* ---------- Palette extraction (median cut) ---------- */
  function extractPalette(pixels, width, height, count) {
    if (!pixels || typeof pixels.length !== 'number') {
      throw new Error('Pixels must be an RGBA array-like.');
    }
    var wanted = Math.round(clamp(count == null ? 6 : count, 1, 32));
    var total = Math.floor(pixels.length / 4);
    if (width > 0 && height > 0) total = Math.min(total, Math.floor(width) * Math.floor(height));
    if (total <= 0) return [];
    /* Sample at most ~20,000 pixels, evenly strided. */
    var stride = Math.max(1, Math.floor(total / 20000));
    var samples = [];
    for (var p = 0; p < total; p += stride) {
      var o = p * 4;
      var a = pixels[o + 3];
      if (a != null && a < 128) continue; /* skip (mostly) transparent */
      samples.push([pixels[o] & 255, pixels[o + 1] & 255, pixels[o + 2] & 255]);
    }
    if (!samples.length) return [];

    function entry(r, g, b, n) {
      return {
        r: r, g: g, b: b, hex: rgbToHex(r, g, b),
        rgb: 'rgb(' + r + ', ' + g + ', ' + b + ')',
        count: n,
        percentage: Math.round(n / samples.length * 10000) / 100,
        proportion: n / samples.length
      };
    }

    /* Exact result when there are few distinct colours. */
    var seen = {}, distinct = 0, i, key;
    for (i = 0; i < samples.length; i++) {
      key = (samples[i][0] << 16) | (samples[i][1] << 8) | samples[i][2];
      if (seen[key]) seen[key].count++;
      else { seen[key] = { r: samples[i][0], g: samples[i][1], b: samples[i][2], count: 1 }; distinct++; }
      if (distinct > wanted) break;
    }
    if (distinct <= wanted) {
      return Object.keys(seen).map(function (k) {
        var c = seen[k]; return entry(c.r, c.g, c.b, c.count);
      }).sort(function (x, y) { return y.count - x.count; });
    }

    /* Median cut: repeatedly split the box with the widest channel range
       (weighted by population) at its median along that channel. */
    function boxStats(box) {
      var min = [255, 255, 255], max = [0, 0, 0];
      for (var i2 = 0; i2 < box.length; i2++) {
        for (var ch = 0; ch < 3; ch++) {
          if (box[i2][ch] < min[ch]) min[ch] = box[i2][ch];
          if (box[i2][ch] > max[ch]) max[ch] = box[i2][ch];
        }
      }
      var range = [max[0] - min[0], max[1] - min[1], max[2] - min[2]];
      var chMax = range[0] >= range[1] && range[0] >= range[2] ? 0 : (range[1] >= range[2] ? 1 : 2);
      return { range: range[chMax], channel: chMax, score: range[chMax] * box.length };
    }
    var boxes = [samples];
    while (boxes.length < wanted) {
      var bestIdx = -1, best = null;
      for (i = 0; i < boxes.length; i++) {
        if (boxes[i].length < 2) continue;
        var st = boxStats(boxes[i]);
        if (st.range === 0) continue;
        if (!best || st.score > best.score) { best = st; bestIdx = i; }
      }
      if (bestIdx < 0) break;
      var box = boxes.splice(bestIdx, 1)[0];
      var ch = best.channel;
      box.sort(function (x, y) { return x[ch] - y[ch]; });
      var mid = Math.floor(box.length / 2);
      boxes.push(box.slice(0, mid), box.slice(mid));
    }
    return boxes.filter(function (b) { return b.length; }).map(function (b) {
      var sr = 0, sg = 0, sb = 0;
      for (var i3 = 0; i3 < b.length; i3++) { sr += b[i3][0]; sg += b[i3][1]; sb += b[i3][2]; }
      return entry(Math.round(sr / b.length), Math.round(sg / b.length),
        Math.round(sb / b.length), b.length);
    }).sort(function (x, y) { return y.count - x.count; });
  }

  /* ---------- Hashing & UUID (Web Crypto) ---------- */
  function webCrypto() {
    if (typeof crypto !== 'undefined' && crypto) return crypto;
    if (typeof window !== 'undefined' && window.crypto) return window.crypto;
    return null;
  }

  function normaliseAlgo(algo) {
    var s = String(algo == null ? 'SHA-256' : algo).toUpperCase().replace(/[\s_-]/g, '');
    if (s === 'SHA1' || s === '1') return 'SHA-1';
    if (s === 'SHA256' || s === '256') return 'SHA-256';
    if (s === 'SHA384' || s === '384') return 'SHA-384';
    if (s === 'SHA512' || s === '512') return 'SHA-512';
    throw new Error('Unsupported algorithm: ' + algo + ' (use SHA-1, SHA-256, SHA-384 or SHA-512).');
  }

  function hashBytes(bytes, algo) {
    var c = webCrypto();
    if (!c || !c.subtle || !c.subtle.digest) {
      return Promise.reject(new Error('Web Crypto is unavailable. Hashing needs a secure context (HTTPS or localhost).'));
    }
    var name;
    try { name = normaliseAlgo(algo); } catch (e) { return Promise.reject(e); }
    return c.subtle.digest(name, bytes).then(function (buf) {
      var view = new Uint8Array(buf), hex = '';
      for (var i = 0; i < view.length; i++) {
        hex += (view[i] < 16 ? '0' : '') + view[i].toString(16);
      }
      return hex;
    });
  }

  function hashText(text, algo) {
    return hashBytes(new TextEncoder().encode(String(text == null ? '' : text)), algo);
  }

  function uuid() {
    var c = webCrypto();
    if (!c) throw new Error('Web Crypto is unavailable in this browser/context.');
    if (typeof c.randomUUID === 'function') return c.randomUUID();
    if (typeof c.getRandomValues !== 'function') {
      throw new Error('Secure random generation is unavailable in this browser/context.');
    }
    var bytes = new Uint8Array(16);
    c.getRandomValues(bytes);
    bytes[6] = (bytes[6] & 0x0f) | 0x40; /* version 4 */
    bytes[8] = (bytes[8] & 0x3f) | 0x80; /* variant 10xx */
    var hex = '';
    for (var i = 0; i < 16; i++) hex += (bytes[i] < 16 ? '0' : '') + bytes[i].toString(16);
    return hex.slice(0, 8) + '-' + hex.slice(8, 12) + '-' + hex.slice(12, 16) +
      '-' + hex.slice(16, 20) + '-' + hex.slice(20);
  }

  Mika.pure.convertUnit = convertUnit;
  Mika.pure.base64EncodeText = base64EncodeText;
  Mika.pure.base64DecodeText = base64DecodeText;
  Mika.pure.diffLines = diffLines;
  Mika.pure.slugify = slugify;
  Mika.pure.gradientCss = gradientCss;
  Mika.pure.extractPalette = extractPalette;
  Mika.pure.hashText = hashText;
  Mika.pure.uuid = uuid;

  /* ============================================================
     Shared UI helpers
     ============================================================ */

  function note(H, text) { return H.el('p', { class: 'tool-note', text: text }); }

  function baseName(name) {
    var s = String(name || 'image').replace(/\.[^.]*$/, '').trim();
    return s || 'image';
  }

  /* Click / drag-and-drop / paste image picker. onFile(file) is called
     with a validated image File. Returns the dropzone element. */
  function imagePicker(H, root, status, onFile, label) {
    var fileInput = H.el('input', {
      type: 'file', accept: 'image/*', 'aria-label': label || 'Choose an image',
      style: 'display:none'
    });
    var zone = H.el('div', {
      class: 'dropzone', tabindex: '0', role: 'button',
      'aria-label': (label || 'Choose an image') + '. Activate to browse, or drop or paste an image here.'
    },
      H.el('strong', { text: label || 'Choose an image' }),
      H.el('div', { text: 'Tap to browse, drag & drop, or paste (Ctrl+V) an image. Max 25 MB. Nothing is uploaded.' }),
      fileInput);

    function accept(file) {
      if (!file) return;
      if (file.type && file.type.indexOf('image/') !== 0) {
        status.set('That file is not an image (' + (file.type || 'unknown type') + '). Please choose an image file.', 'error');
        return;
      }
      if (file.size > MAX_IMAGE_BYTES) {
        status.set('That image is ' + fmtBytes(file.size) + ' — larger than the 25 MB limit.', 'error');
        return;
      }
      onFile(file);
    }
    zone.addEventListener('click', function (e) {
      if (e.target !== fileInput) fileInput.click();
    });
    zone.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInput.click(); }
    });
    fileInput.addEventListener('change', function () {
      accept(fileInput.files && fileInput.files[0]);
      fileInput.value = '';
    });
    ['dragenter', 'dragover'].forEach(function (ev) {
      zone.addEventListener(ev, function (e) { e.preventDefault(); zone.classList.add('drag'); });
    });
    ['dragleave', 'drop'].forEach(function (ev) {
      zone.addEventListener(ev, function (e) { e.preventDefault(); zone.classList.remove('drag'); });
    });
    zone.addEventListener('drop', function (e) {
      var files = e.dataTransfer && e.dataTransfer.files;
      accept(files && files[0]);
    });
    document.addEventListener('paste', function (e) {
      if (!root.isConnected) return;
      var items = e.clipboardData && e.clipboardData.items;
      if (!items) return;
      for (var i = 0; i < items.length; i++) {
        if (items[i].type && items[i].type.indexOf('image/') === 0) {
          var file = items[i].getAsFile();
          if (file) { e.preventDefault(); accept(file); }
          return;
        }
      }
    });
    return zone;
  }

  /* Load a File into an <img>; resolves {img, url, width, height}. */
  function loadImage(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        var w = img.naturalWidth, h = img.naturalHeight;
        if (!w || !h) { /* some SVGs report no intrinsic size */
          w = w || 1024; h = h || Math.round(1024 * (img.naturalHeight || 1) / (img.naturalWidth || 1)) || 1024;
        }
        if (w * h > MAX_IMAGE_PIXELS) {
          URL.revokeObjectURL(url);
          reject(new Error('That image is ' + w + ' × ' + h + ' px — too large to process safely in the browser (80 megapixel limit).'));
          return;
        }
        resolve({ img: img, url: url, width: w, height: h });
      };
      img.onerror = function () {
        URL.revokeObjectURL(url);
        reject(new Error('Could not read that image. It may be corrupt or in a format this browser cannot decode (for example HEIC in some browsers).'));
      };
      img.src = url;
    });
  }

  function canvasBlob(canvas, type, quality) {
    return new Promise(function (resolve) {
      if (canvas.toBlob) canvas.toBlob(resolve, type, quality);
      else {
        try {
          var data = canvas.toDataURL(type, quality);
          var bin = atob(data.split(',')[1]), bytes = new Uint8Array(bin.length);
          for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
          resolve(new Blob([bytes], { type: type }));
        } catch (e) { resolve(null); }
      }
    });
  }

  /* ============================================================
     1. Image Format Converter
     ============================================================ */
  Mika.register('image-format-converter', {
    title: 'Image Format Converter',
    desc: 'Convert images between PNG, JPG and WebP in your browser, with quality and background controls.',
    category: 'Image & Graphics',
    render: function (root, H) {
      var status = H.status();
      var state = { file: null, loaded: null, blob: null, outUrl: null };

      var formatSel = H.select([
        ['image/png', 'PNG (lossless, keeps transparency)'],
        ['image/jpeg', 'JPG (smaller photos, no transparency)'],
        ['image/webp', 'WebP (small, keeps transparency)']
      ], 'image/png');
      var quality = H.input({ type: 'range', min: '1', max: '100', step: '1', value: '92', 'aria-label': 'Quality' });
      var qualityVal = H.el('strong', { text: '92%' });
      var bg = H.input({ type: 'color', value: '#ffffff', 'aria-label': 'Background colour for JPG' });
      var preview = H.el('img', { class: 'preview-img', alt: 'Converted image preview', style: 'display:none' });
      var previewBox = H.el('div', { class: 'preview-box' }, preview);
      var stats = H.el('div', { class: 'stat-grid', style: 'display:none' });
      var downloadBtn = H.button('Download converted image', function () {
        if (!state.blob) return;
        var ext = formatSel.value === 'image/jpeg' ? 'jpg' : formatSel.value.split('/')[1];
        H.download(state.blob, baseName(state.file && state.file.name) + '.' + ext);
        status.set('Download started.', 'ok');
      }, 'btn btn-primary');
      downloadBtn.disabled = true;

      function syncControls() {
        var isPng = formatSel.value === 'image/png';
        var isJpg = formatSel.value === 'image/jpeg';
        quality.disabled = isPng;
        bg.disabled = !isJpg;
        qualityVal.textContent = quality.value + '%';
      }

      function convert() {
        if (!state.loaded) return;
        var type = formatSel.value;
        var canvas = document.createElement('canvas');
        canvas.width = state.loaded.width;
        canvas.height = state.loaded.height;
        var ctx = canvas.getContext('2d');
        if (type === 'image/jpeg') { /* JPG has no alpha: fill background first */
          ctx.fillStyle = bg.value || '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx.drawImage(state.loaded.img, 0, 0, canvas.width, canvas.height);
        var q = type === 'image/png' ? undefined : Number(quality.value) / 100;
        canvasBlob(canvas, type, q).then(function (blob) {
          if (!blob) {
            status.set('Conversion failed — your browser could not encode that format.', 'error');
            return;
          }
          if (blob.type && blob.type !== type) {
            status.set('Your browser cannot encode ' + type.split('/')[1].toUpperCase() +
              ' (it produced ' + blob.type + ' instead). Try PNG or JPG.', 'error');
            return;
          }
          state.blob = blob;
          if (state.outUrl) URL.revokeObjectURL(state.outUrl);
          state.outUrl = URL.createObjectURL(blob);
          preview.src = state.outUrl;
          preview.style.display = '';
          downloadBtn.disabled = false;
          var before = state.file.size, after = blob.size;
          var diff = before ? Math.round((after - before) / before * 100) : 0;
          stats.style.display = '';
          stats.textContent = '';
          stats.appendChild(H.stat('Original', fmtBytes(before)));
          stats.appendChild(H.stat('Converted', fmtBytes(after)));
          stats.appendChild(H.stat('Size change', (diff > 0 ? '+' : '') + diff + '%'));
          stats.appendChild(H.stat('Dimensions', state.loaded.width + ' × ' + state.loaded.height + ' px'));
          status.set('Converted to ' + type.split('/')[1].toUpperCase() + '. Preview below — download when ready.', 'ok');
        });
      }

      var zone = imagePicker(H, root, status, function (file) {
        state.file = file;
        status.set('Loading ' + (file.name || 'image') + '…');
        loadImage(file).then(function (loaded) {
          if (state.loaded) URL.revokeObjectURL(state.loaded.url);
          state.loaded = loaded;
          convert();
          if (file.type === 'image/gif') {
            status.set('Note: animated GIFs convert using the first frame only.', 'ok');
          }
        }).catch(function (e) { status.set(e.message, 'error'); });
      }, 'Choose an image to convert');

      [formatSel, bg].forEach(function (c) { c.addEventListener('change', function () { syncControls(); convert(); }); });
      quality.addEventListener('input', function () { syncControls(); });
      quality.addEventListener('change', convert);
      syncControls();

      root.appendChild(zone);
      root.appendChild(H.el('div', { class: 'grid2' },
        H.field('Convert to', formatSel),
        H.field('Background for JPG transparency', bg, 'Transparent areas become this colour in JPG.')));
      var qField = H.field('Quality (JPG / WebP)', quality, 'Higher quality means a larger file. PNG is always lossless.');
      qField.querySelector('label').appendChild(document.createTextNode(' — '));
      qField.querySelector('label').appendChild(qualityVal);
      root.appendChild(qField);
      root.appendChild(H.el('div', { class: 'toolbar' },
        H.button('Convert', convert, 'btn'),
        downloadBtn));
      root.appendChild(status.el);
      root.appendChild(stats);
      root.appendChild(previewBox);
      root.appendChild(note(H, 'Everything happens on your device — the image is never uploaded. ' +
        'Converting a JPG to PNG will not restore quality that was already lost.'));
    }
  });

  /* ============================================================
     2. Colour Palette Extractor
     ============================================================ */
  Mika.register('color-palette-extractor', {
    title: 'Color Palette Extractor',
    desc: 'Extract the dominant colours from any image as hex and RGB swatches you can copy or download.',
    category: 'Image & Graphics',
    render: function (root, H) {
      var status = H.status();
      var state = { loaded: null, palette: [] };

      var countSel = H.select([['3', '3 colours'], ['4', '4 colours'], ['5', '5 colours'],
        ['6', '6 colours'], ['8', '8 colours'], ['10', '10 colours'], ['12', '12 colours']], '6');
      var preview = H.el('img', { class: 'preview-img', alt: 'Image the palette was extracted from', style: 'display:none;max-height:320px' });
      var swatches = H.el('div', {
        style: 'display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:.8rem;margin:1rem 0'
      });
      var stats = H.el('div', { class: 'stat-grid', style: 'display:none' });

      function paletteText() {
        return state.palette.map(function (c, i) {
          return (i + 1) + '. ' + c.hex.toUpperCase() + '  ' + c.rgb + '  (' + c.percentage + '%)';
        }).join('\n') + '\n';
      }
      function paletteCss() {
        return ':root {\n' + state.palette.map(function (c, i) {
          return '  --color-' + (i + 1) + ': ' + c.hex + ';';
        }).join('\n') + '\n}\n';
      }

      function extract() {
        if (!state.loaded) return;
        var w = state.loaded.width, h = state.loaded.height;
        var scale = Math.min(1, 200 / Math.max(w, h));
        var cw = Math.max(1, Math.round(w * scale)), ch = Math.max(1, Math.round(h * scale));
        var canvas = document.createElement('canvas');
        canvas.width = cw; canvas.height = ch;
        var ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(state.loaded.img, 0, 0, cw, ch);
        var data;
        try { data = ctx.getImageData(0, 0, cw, ch).data; }
        catch (e) { status.set('Could not read pixels from that image in this browser.', 'error'); return; }
        state.palette = extractPalette(data, cw, ch, Number(countSel.value));
        swatches.textContent = '';
        if (!state.palette.length) {
          status.set('No opaque colours found — the image may be fully transparent.', 'error');
          return;
        }
        state.palette.forEach(function (c) {
          var card = H.el('button', {
            type: 'button',
            'aria-label': 'Copy colour ' + c.hex,
            title: 'Click to copy ' + c.hex.toUpperCase(),
            style: 'text-align:left;border:1px solid rgba(255,255,255,.18);border-radius:14px;' +
              'padding:0;overflow:hidden;cursor:pointer;background:rgba(0,0,0,.35);color:#fff;font:inherit'
          },
            H.el('span', { style: 'display:block;height:72px;background:' + c.hex }),
            H.el('span', { style: 'display:block;padding:.6rem .75rem' },
              H.el('strong', { text: c.hex.toUpperCase(), style: 'display:block' }),
              H.el('span', { text: c.rgb, style: 'display:block;font-size:.85rem;opacity:.8' }),
              H.el('span', { text: c.percentage + '% of image', style: 'display:block;font-size:.85rem;opacity:.8' })));
          card.addEventListener('click', function () {
            H.copyText(c.hex.toUpperCase()).then(function (ok) {
              status.set(ok ? 'Copied ' + c.hex.toUpperCase() + ' to the clipboard.' : 'Copy failed — the hex is ' + c.hex.toUpperCase(), ok ? 'ok' : 'error');
            });
          });
          swatches.appendChild(card);
        });
        stats.style.display = '';
        stats.textContent = '';
        stats.appendChild(H.stat('Image', w + ' × ' + h + ' px'));
        stats.appendChild(H.stat('Colours', String(state.palette.length)));
        status.set('Palette extracted. Click any swatch to copy its hex code.', 'ok');
      }

      var zone = imagePicker(H, root, status, function (file) {
        status.set('Loading ' + (file.name || 'image') + '…');
        loadImage(file).then(function (loaded) {
          if (state.loaded) URL.revokeObjectURL(state.loaded.url);
          state.loaded = loaded;
          preview.src = loaded.url;
          preview.style.display = '';
          extract();
        }).catch(function (e) { status.set(e.message, 'error'); });
      }, 'Choose an image');
      countSel.addEventListener('change', extract);

      root.appendChild(zone);
      root.appendChild(H.field('Number of colours', countSel,
        'Dominant colours are found by median-cut quantization of sampled pixels. Transparent pixels are ignored.'));
      root.appendChild(status.el);
      root.appendChild(H.el('div', { class: 'preview-box' }, preview));
      root.appendChild(stats);
      root.appendChild(swatches);
      root.appendChild(H.el('div', { class: 'toolbar' },
        H.button('Copy palette', function () {
          if (!state.palette.length) { status.set('Extract a palette first.', 'error'); return; }
          H.copyText(paletteText()).then(function (ok) {
            status.set(ok ? 'Palette copied.' : 'Copy failed.', ok ? 'ok' : 'error');
          });
        }, 'btn'),
        H.button('Download .txt', function () {
          if (!state.palette.length) { status.set('Extract a palette first.', 'error'); return; }
          H.downloadText(paletteText(), 'palette.txt');
        }, 'btn'),
        H.button('Download CSS variables', function () {
          if (!state.palette.length) { status.set('Extract a palette first.', 'error'); return; }
          H.downloadText(paletteCss(), 'palette.css', 'text/css;charset=utf-8');
        }, 'btn')));
      root.appendChild(note(H, 'Your image stays on your device. Percentages are shares of the sampled opaque pixels.'));
    }
  });

  /* ============================================================
     3. Unit Converter
     ============================================================ */
  Mika.register('unit-converter', {
    title: 'Unit Converter',
    desc: 'Convert length, weight, temperature, area, volume, speed, data and time with exact factors.',
    category: 'Calculators',
    render: function (root, H) {
      var status = H.status();
      var catSel = H.select(Object.keys(UNITS).map(function (k) {
        return [k, UNITS[k].label];
      }), 'length');
      var valueIn = H.input({ type: 'number', step: 'any', value: '1', inputmode: 'decimal', 'aria-label': 'Value to convert' });
      var fromSel = H.select([], 'm');
      var toSel = H.select([], 'ft');
      var resultBox = H.el('div', { class: 'result-box', 'aria-live': 'polite' });
      var lastResult = '';

      function unitOptions(cat) {
        return UNITS[cat].units.map(function (u) { return [u[0], u[1]]; });
      }
      function fillUnits(cat, fromVal, toVal) {
        [fromSel, toSel].forEach(function (sel) {
          sel.textContent = '';
          unitOptions(cat).forEach(function (o) {
            sel.appendChild(H.el('option', { value: o[0], text: o[1] }));
          });
        });
        var keys = UNITS[cat].units.map(function (u) { return u[0]; });
        fromSel.value = keys.indexOf(fromVal) > -1 ? fromVal : keys[0];
        toSel.value = keys.indexOf(toVal) > -1 ? toVal : (keys[1] || keys[0]);
      }
      function label(cat, key) {
        var u = findUnit(cat, key);
        return u ? u[1] : key;
      }
      function update() {
        var cat = catSel.value;
        var raw = valueIn.value.trim();
        if (raw === '') {
          resultBox.textContent = 'Enter a value to convert.';
          status.set('');
          lastResult = '';
          return;
        }
        var v = Number(raw);
        if (!isFinite(v)) {
          resultBox.textContent = '—';
          status.set('Please enter a valid number.', 'error');
          lastResult = '';
          return;
        }
        try {
          var out = convertUnit(cat, v, fromSel.value, toSel.value);
          var back = convertUnit(cat, out, toSel.value, fromSel.value);
          lastResult = fmtNum(v) + ' ' + fromSel.value + ' = ' + fmtNum(out) + ' ' + toSel.value;
          resultBox.textContent = '';
          resultBox.appendChild(H.el('div', {
            text: fmtNum(v) + ' ' + label(cat, fromSel.value) + '  =  ' + fmtNum(out) + ' ' + label(cat, toSel.value),
            style: 'font-size:1.25rem;font-weight:700;word-break:break-word'
          }));
          var detail;
          if (cat === 'temperature') {
            detail = 'Temperature uses the exact Celsius/Fahrenheit/Kelvin relations (not a simple multiplier).';
          } else {
            var one = convertUnit(cat, 1, fromSel.value, toSel.value);
            detail = '1 ' + fromSel.value + ' = ' + fmtNum(one) + ' ' + toSel.value +
              '  ·  check: ' + fmtNum(out) + ' ' + toSel.value + ' = ' + fmtNum(back) + ' ' + fromSel.value;
          }
          resultBox.appendChild(H.el('p', { class: 'hint', text: detail }));
          status.set('');
        } catch (e) {
          resultBox.textContent = '—';
          status.set(e.message, 'error');
          lastResult = '';
        }
      }

      catSel.addEventListener('change', function () {
        var defaults = {
          length: ['m', 'ft'], weight: ['kg', 'lb'], temperature: ['c', 'f'],
          area: ['m2', 'ft2'], volume: ['l', 'gal'], speed: ['kmh', 'mph'],
          data: ['mb', 'mib'], time: ['h', 'min']
        }[catSel.value] || [];
        fillUnits(catSel.value, defaults[0], defaults[1]);
        update();
      });
      [valueIn, fromSel, toSel].forEach(function (c) {
        c.addEventListener('input', update);
        c.addEventListener('change', update);
      });

      fillUnits('length', 'm', 'ft');
      root.appendChild(H.el('div', { class: 'grid2' },
        H.field('Category', catSel),
        H.field('Value', valueIn)));
      root.appendChild(H.el('div', { class: 'grid2' },
        H.field('From', fromSel),
        H.field('To', toSel)));
      root.appendChild(H.el('div', { class: 'toolbar' },
        H.button('⇄ Swap units', function () {
          var a = fromSel.value; fromSel.value = toSel.value; toSel.value = a; update();
        }, 'btn'),
        H.button('Copy result', function () {
          if (!lastResult) { status.set('Nothing to copy yet.', 'error'); return; }
          H.copyText(lastResult).then(function (ok) {
            status.set(ok ? 'Result copied.' : 'Copy failed.', ok ? 'ok' : 'error');
          });
        }, 'btn btn-ghost')));
      root.appendChild(status.el);
      root.appendChild(resultBox);
      root.appendChild(note(H, 'Data units: KB/MB/GB use 1000-based steps, KiB/MiB/GiB use 1024-based steps — both are listed so you can pick the right one. ' +
        'A year is taken as 365.25 days.'));
      update();
    }
  });

  /* ============================================================
     4. Hash Generator
     ============================================================ */
  Mika.register('hash-generator', {
    title: 'Hash Generator',
    desc: 'SHA-1, SHA-256, SHA-384 and SHA-512 hashes of text or a file, computed locally with Web Crypto.',
    category: 'Developer Tools',
    render: function (root, H) {
      var status = H.status();
      var ALGOS = ['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512'];
      var textIn = H.textarea({ rows: 5, placeholder: 'Type or paste text to hash…', 'aria-label': 'Text to hash' });
      var fileIn = H.input({ type: 'file', 'aria-label': 'File to hash' });
      var rows = {};
      var list = H.el('div', { class: 'controls' });
      ALGOS.forEach(function (algo) {
        var val = H.el('code', { text: '—', style: 'word-break:break-all;font-size:.9rem' });
        var copyBtn = H.button('Copy', function () {
          var t = val.textContent;
          if (!t || t === '—') { status.set('Nothing to copy yet.', 'error'); return; }
          H.copyText(t).then(function (ok) {
            copyBtn.textContent = ok ? 'Copied ✓' : 'Copy failed';
            setTimeout(function () { copyBtn.textContent = 'Copy'; }, 1600);
          });
        }, 'btn btn-ghost');
        var row = H.el('div', { class: 'result-box' },
          H.el('div', { class: 'row row-between' }, H.el('strong', { text: algo }), copyBtn), val);
        rows[algo] = val;
        list.appendChild(row);
      });
      var seq = 0;

      function show(bytes, sourceLabel) {
        var my = ++seq;
        status.set('Hashing ' + sourceLabel + '…');
        Promise.all(ALGOS.map(function (algo) { return hashBytes(bytes, algo); }))
          .then(function (hexes) {
            if (my !== seq) return;
            ALGOS.forEach(function (algo, i) { rows[algo].textContent = hexes[i]; });
            status.set('Hashes for ' + sourceLabel + ' (' + fmtBytes(bytes.length) + ').', 'ok');
          })
          .catch(function (e) {
            if (my !== seq) return;
            status.set(e.message, 'error');
          });
      }
      function hashCurrentText() {
        show(new TextEncoder().encode(textIn.value), 'the text above');
      }
      var debounce = null;
      textIn.addEventListener('input', function () {
        clearTimeout(debounce);
        debounce = setTimeout(hashCurrentText, 250);
      });
      fileIn.addEventListener('change', function () {
        var file = fileIn.files && fileIn.files[0];
        if (!file) return;
        if (file.size > MAX_HASH_FILE_BYTES) {
          status.set('That file is ' + fmtBytes(file.size) + ' — larger than the 100 MB limit for in-browser hashing.', 'error');
          return;
        }
        status.set('Reading ' + file.name + '…');
        file.arrayBuffer().then(function (buf) {
          show(new Uint8Array(buf), file.name);
        }).catch(function () {
          status.set('Could not read that file.', 'error');
        });
      });

      root.appendChild(H.field('Text to hash (UTF-8)', textIn,
        'Hashes update as you type. Empty text has a valid, well-known hash too.'));
      root.appendChild(H.field('…or hash a file', fileIn,
        'The file is read on your device only — it is never uploaded. Max 100 MB.'));
      root.appendChild(H.el('div', { class: 'toolbar' },
        H.button('Hash text now', hashCurrentText, 'btn btn-primary'),
        H.button('Clear file', function () {
          fileIn.value = '';
          hashCurrentText();
        }, 'btn btn-ghost')));
      root.appendChild(status.el);
      root.appendChild(list);
      root.appendChild(note(H, '⚠ SHA-1 is broken for security purposes — use it only for legacy checksums. ' +
        'For integrity checks prefer SHA-256 or stronger. Hashing requires a secure context (HTTPS or localhost).'));
      hashCurrentText();
    }
  });

  /* ============================================================
     5. UUID Generator
     ============================================================ */
  Mika.register('uuid-generator', {
    title: 'UUID Generator',
    desc: 'Generate random version-4 UUIDs with the Web Crypto API — copy or download them in bulk.',
    category: 'Developer Tools',
    render: function (root, H) {
      var status = H.status();
      var countIn = H.input({ type: 'number', min: '1', max: '100', step: '1', value: '10', inputmode: 'numeric', 'aria-label': 'How many UUIDs' });
      var upper = H.checkbox('Uppercase', false);
      var out = H.output('UUIDs (one per line)');
      out.area.rows = 12;
      out.area.style.fontFamily = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

      function generate() {
        var n = Number(countIn.value);
        if (!isFinite(n) || Math.floor(n) !== n || n < 1 || n > 100) {
          status.set('Enter a whole number between 1 and 100.', 'error');
          return;
        }
        try {
          var list = [];
          for (var i = 0; i < n; i++) {
            var u = uuid();
            list.push(upper.input.checked ? u.toUpperCase() : u);
          }
          out.set(list.join('\n'));
          status.set('Generated ' + n + ' UUID' + (n === 1 ? '' : 's') + '.', 'ok');
        } catch (e) {
          status.set(e.message, 'error');
        }
      }
      upper.input.addEventListener('change', function () {
        if (!out.area.value) return;
        out.set(upper.input.checked ? out.area.value.toUpperCase() : out.area.value.toLowerCase());
      });

      root.appendChild(H.el('div', { class: 'grid2' },
        H.field('How many? (1–100)', countIn),
        H.el('div', { class: 'field' }, H.el('label', { text: 'Options' }), upper)));
      root.appendChild(H.el('div', { class: 'toolbar' },
        H.button('Generate UUIDs', generate, 'btn btn-primary'),
        H.button('Copy all', function () {
          if (!out.area.value) { status.set('Generate some UUIDs first.', 'error'); return; }
          H.copyText(out.area.value).then(function (ok) {
            status.set(ok ? 'All UUIDs copied.' : 'Copy failed.', ok ? 'ok' : 'error');
          });
        }, 'btn'),
        H.button('Download .txt', function () {
          if (!out.area.value) { status.set('Generate some UUIDs first.', 'error'); return; }
          H.downloadText(out.area.value + '\n', 'uuids.txt');
        }, 'btn')));
      root.appendChild(status.el);
      root.appendChild(out.el);
      root.appendChild(note(H, 'These are random version-4 UUIDs (the “4” and the 8/9/a/b variant digit are fixed by the standard). ' +
        'Randomness comes from crypto.randomUUID / crypto.getRandomValues — never Math.random.'));
      generate();
    }
  });

  /* ============================================================
     6. Base64 Text Encoder / Decoder
     ============================================================ */
  Mika.register('base64-text', {
    title: 'Base64 Text Encoder / Decoder',
    desc: 'Encode text to Base64 or decode Base64 back to text, fully UTF-8 safe (Bengali, emoji and accents included).',
    category: 'Developer Tools',
    render: function (root, H) {
      var status = H.status();
      var modeSel = H.select([
        ['encode', 'Encode: text → Base64'],
        ['decode', 'Decode: Base64 → text']
      ], 'encode');
      var wrap = H.checkbox('Wrap encoded output at 76 characters per line', false);
      var input = H.textarea({ rows: 7, placeholder: 'Type or paste here…', 'aria-label': 'Input' });
      var out = H.output('Output');
      out.area.rows = 7;
      var stats = H.el('div', { class: 'stat-grid', style: 'display:none' });

      function run() {
        var text = input.value;
        try {
          var result;
          if (modeSel.value === 'encode') {
            result = base64EncodeText(text);
            if (wrap.input.checked && result.length > 76) {
              result = result.replace(/(.{76})/g, '$1\n').replace(/\n$/, '');
            }
          } else {
            result = base64DecodeText(text);
          }
          out.set(result);
          stats.style.display = '';
          stats.textContent = '';
          stats.appendChild(H.stat('Input characters', String(text.length)));
          stats.appendChild(H.stat('Output characters', String(result.length)));
          if (modeSel.value === 'encode') {
            stats.appendChild(H.stat('UTF-8 bytes', String(new TextEncoder().encode(text).length)));
          }
          status.set(text === '' ? 'Type or paste something to begin.' : 'Done.', text === '' ? '' : 'ok');
        } catch (e) {
          out.set('');
          stats.style.display = 'none';
          status.set(e.message, 'error');
        }
      }
      [input, modeSel].forEach(function (c) {
        c.addEventListener('input', run);
        c.addEventListener('change', run);
      });
      wrap.input.addEventListener('change', run);

      root.appendChild(H.el('div', { class: 'grid2' },
        H.field('Mode', modeSel),
        H.el('div', { class: 'field' }, H.el('label', { text: 'Options' }), wrap)));
      root.appendChild(H.field('Input', input));
      var runBtn = H.button('Encode', run, 'btn btn-primary');
      modeSel.addEventListener('change', function () {
        runBtn.textContent = modeSel.value === 'encode' ? 'Encode' : 'Decode';
      });
      root.appendChild(H.el('div', { class: 'toolbar' },
        runBtn,
        H.button('⇄ Swap (output → input)', function () {
          input.value = out.area.value;
          modeSel.value = modeSel.value === 'encode' ? 'decode' : 'encode';
          run();
        }, 'btn'),
        H.button('Download output .txt', function () {
          if (!out.area.value) { status.set('Nothing to download yet.', 'error'); return; }
          H.downloadText(out.area.value, modeSel.value === 'encode' ? 'base64.txt' : 'decoded.txt');
        }, 'btn'),
        H.button('Clear', function () { input.value = ''; run(); input.focus(); }, 'btn btn-ghost')));
      root.appendChild(status.el);
      root.appendChild(stats);
      root.appendChild(out.el);
      root.appendChild(note(H, 'Encoding is UTF-8 safe: বাংলা, emoji 😀 and accented text round-trip exactly. ' +
        'Decoding ignores whitespace and reports an error if the bytes are not valid UTF-8 text. ' +
        'Base64 is an encoding, not encryption — anyone can decode it.'));
      run();
    }
  });

  /* ============================================================
     7. Text Diff Checker
     ============================================================ */
  Mika.register('text-diff-checker', {
    title: 'Text Diff Checker',
    desc: 'Compare two texts line by line and see exactly which lines were added, removed or left unchanged.',
    category: 'Developer Tools',
    render: function (root, H) {
      var status = H.status();
      var aIn = H.textarea({ rows: 10, placeholder: 'Original text…', 'aria-label': 'Original text' });
      var bIn = H.textarea({ rows: 10, placeholder: 'Changed text…', 'aria-label': 'Changed text' });
      var ignoreWs = H.checkbox('Ignore whitespace differences', false);
      var ignoreCase = H.checkbox('Ignore case differences', false);
      var stats = H.el('div', { class: 'stat-grid', style: 'display:none' });
      var result = H.el('div', { class: 'result-box', style: 'display:none;padding:0;overflow:auto' });
      var lastDiff = null;

      function diffText() {
        if (!lastDiff) return '';
        return lastDiff.map(function (d) {
          return (d.type === 'add' ? '+ ' : d.type === 'remove' ? '- ' : '  ') + d.text;
        }).join('\n');
      }

      function run() {
        if (aIn.value === '' && bIn.value === '') {
          result.style.display = 'none';
          stats.style.display = 'none';
          lastDiff = null;
          status.set('Paste the original text on the left and the changed text on the right.');
          return;
        }
        var diff;
        try {
          diff = diffLines(aIn.value, bIn.value, {
            ignoreWhitespace: ignoreWs.input.checked,
            ignoreCase: ignoreCase.input.checked
          });
        } catch (e) {
          status.set(e.message, 'error');
          return;
        }
        lastDiff = diff;
        var added = 0, removed = 0, same = 0;
        result.textContent = '';
        var pre = H.el('div', {
          style: 'font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;' +
            'font-size:.9rem;line-height:1.5;min-width:min-content'
        });
        diff.forEach(function (d) {
          if (d.type === 'add') added++;
          else if (d.type === 'remove') removed++;
          else same++;
          var bg = d.type === 'add' ? 'rgba(46,204,113,.16)'
            : d.type === 'remove' ? 'rgba(231,76,60,.16)' : 'transparent';
          var sign = d.type === 'add' ? '+ ' : d.type === 'remove' ? '- ' : '  ';
          /* textContent only — user text is never parsed as HTML. */
          var line = H.el('div', { style: 'background:' + bg + ';padding:.1rem .8rem;white-space:pre-wrap;word-break:break-word' });
          line.textContent = sign + (d.text === '' ? ' ' : d.text);
          pre.appendChild(line);
        });
        result.appendChild(pre);
        result.style.display = '';
        stats.style.display = '';
        stats.textContent = '';
        stats.appendChild(H.stat('Added lines', String(added)));
        stats.appendChild(H.stat('Removed lines', String(removed)));
        stats.appendChild(H.stat('Unchanged lines', String(same)));
        status.set(added === 0 && removed === 0
          ? 'The two texts are identical' + (ignoreWs.input.checked || ignoreCase.input.checked ? ' (with the selected options).' : '.')
          : 'Differences highlighted below: green = added, red = removed.',
          added === 0 && removed === 0 ? 'ok' : '');
      }
      var debounce = null;
      [aIn, bIn].forEach(function (c) {
        c.addEventListener('input', function () {
          clearTimeout(debounce);
          debounce = setTimeout(run, 300);
        });
      });
      [ignoreWs, ignoreCase].forEach(function (c) { c.input.addEventListener('change', run); });

      root.appendChild(H.el('div', { class: 'grid2' },
        H.field('Original text', aIn),
        H.field('Changed text', bIn)));
      root.appendChild(H.el('div', { class: 'row' }, ignoreWs, ignoreCase));
      root.appendChild(H.el('div', { class: 'toolbar' },
        H.button('Compare', run, 'btn btn-primary'),
        H.button('Copy diff', function () {
          if (!lastDiff) { status.set('Compare two texts first.', 'error'); return; }
          H.copyText(diffText()).then(function (ok) {
            status.set(ok ? 'Diff copied (+ added, − removed).' : 'Copy failed.', ok ? 'ok' : 'error');
          });
        }, 'btn'),
        H.button('Download diff .txt', function () {
          if (!lastDiff) { status.set('Compare two texts first.', 'error'); return; }
          H.downloadText(diffText() + '\n', 'diff.txt');
        }, 'btn'),
        H.button('Swap sides', function () {
          var t = aIn.value; aIn.value = bIn.value; bIn.value = t; run();
        }, 'btn btn-ghost')));
      root.appendChild(status.el);
      root.appendChild(stats);
      root.appendChild(result);
      root.appendChild(note(H, 'Comparison is line-based (longest common subsequence). ' +
        'Nothing you paste leaves your device.'));
      run();
    }
  });

  /* ============================================================
     8. Slug Generator
     ============================================================ */
  Mika.register('slug-generator', {
    title: 'Slug Generator',
    desc: 'Turn titles into clean URL slugs, with accent transliteration and an option to keep Bengali/Unicode text.',
    category: 'Developer Tools',
    render: function (root, H) {
      var status = H.status();
      var singleIn = H.input({ type: 'text', placeholder: 'e.g. My New Blog Post! (2026)', 'aria-label': 'Title' });
      var batchIn = H.textarea({ rows: 7, placeholder: 'One title per line…', 'aria-label': 'Titles, one per line', style: 'display:none' });
      var batch = H.checkbox('Batch mode (one title per line)', false);
      var sepSel = H.select([['-', 'Hyphen  -  (recommended for URLs)'], ['_', 'Underscore  _']], '-');
      var maxIn = H.input({ type: 'number', min: '0', max: '500', step: '1', value: '0', inputmode: 'numeric', 'aria-label': 'Maximum slug length' });
      var keepUnicode = H.checkbox('Keep Unicode / Bengali text (বাংলা)', false);
      var out = H.output('Slug');
      out.area.rows = 4;

      function opts() {
        var max = Number(maxIn.value);
        return {
          separator: sepSel.value,
          keepUnicode: keepUnicode.input.checked,
          maxLength: isFinite(max) && max > 0 ? Math.floor(max) : 0
        };
      }
      function run() {
        var o = opts();
        if (batch.input.checked) {
          var lines = batchIn.value.split('\n');
          var slugs = lines.map(function (line) {
            return line.trim() === '' ? '' : slugify(line, o);
          });
          out.set(slugs.join('\n'));
          var made = slugs.filter(function (s) { return s !== ''; }).length;
          status.set(batchIn.value.trim() === '' ? 'Enter one title per line.'
            : 'Made ' + made + ' slug' + (made === 1 ? '' : 's') + '.',
            batchIn.value.trim() === '' ? '' : 'ok');
        } else {
          var slug = slugify(singleIn.value, o);
          out.set(slug);
          if (singleIn.value.trim() === '') status.set('Type a title to see its slug.');
          else if (slug === '') {
            status.set('That title has no characters that can go in a plain slug. ' +
              'Turn on “Keep Unicode / Bengali text” to keep বাংলা and other scripts.', 'error');
          } else {
            status.set('Slug is ' + slug.length + ' characters.', 'ok');
          }
        }
      }
      [singleIn, batchIn, maxIn].forEach(function (c) { c.addEventListener('input', run); });
      sepSel.addEventListener('change', run);
      keepUnicode.input.addEventListener('change', run);
      batch.input.addEventListener('change', function () {
        singleIn.style.display = batch.input.checked ? 'none' : '';
        batchIn.style.display = batch.input.checked ? '' : 'none';
        out.area.rows = batch.input.checked ? 8 : 4;
        run();
      });

      root.appendChild(H.field('Title', singleIn));
      root.appendChild(batchIn);
      root.appendChild(H.el('div', { class: 'row' }, batch, keepUnicode));
      root.appendChild(H.el('div', { class: 'grid2' },
        H.field('Separator', sepSel),
        H.field('Maximum length (0 = no limit)', maxIn,
          'Long slugs are cut at a word boundary where possible.')));
      root.appendChild(H.el('div', { class: 'toolbar' },
        H.button('Copy slug', function () {
          if (!out.area.value) { status.set('Nothing to copy yet.', 'error'); return; }
          H.copyText(out.area.value).then(function (ok) {
            status.set(ok ? 'Copied.' : 'Copy failed.', ok ? 'ok' : 'error');
          });
        }, 'btn btn-primary'),
        H.button('Download .txt', function () {
          if (!out.area.value) { status.set('Nothing to download yet.', 'error'); return; }
          H.downloadText(out.area.value + '\n', 'slugs.txt');
        }, 'btn')));
      root.appendChild(status.el);
      root.appendChild(out.el);
      root.appendChild(note(H, 'Accents are transliterated (café → cafe, Straße → strasse). ' +
        'By default Bengali and other non-Latin scripts are stripped for maximum URL compatibility; ' +
        'enable “Keep Unicode” to keep them (বাংলা-শিরোনাম). Unicode slugs should be percent-encoded when used in a raw URL.'));
      run();
    }
  });

  /* ============================================================
     9. CSS Gradient Generator
     ============================================================ */
  Mika.register('css-gradient-generator', {
    title: 'CSS Gradient Generator',
    desc: 'Build linear and radial CSS gradients with up to 5 colour stops, copy the CSS or download a PNG.',
    category: 'Developer Tools',
    render: function (root, H) {
      var status = H.status();
      var typeSel = H.select([['linear', 'Linear'], ['radial', 'Radial']], 'linear');
      var shapeSel = H.select([['circle', 'Circle'], ['ellipse', 'Ellipse']], 'circle');
      var angle = H.input({ type: 'range', min: '0', max: '360', step: '1', value: '90', 'aria-label': 'Angle in degrees' });
      var angleNum = H.input({ type: 'number', min: '0', max: '360', step: '1', value: '90', inputmode: 'numeric', 'aria-label': 'Angle value' });
      var sizeSel = H.select([
        ['1920x1080', 'PNG 1920 × 1080'], ['1080x1080', 'PNG 1080 × 1080'],
        ['800x600', 'PNG 800 × 600'], ['1200x630', 'PNG 1200 × 630 (social card)']
      ], '1920x1080');
      var preview = H.el('div', {
        'aria-label': 'Gradient preview',
        style: 'height:220px;border-radius:16px;border:1px solid rgba(255,255,255,.18);margin:1rem 0'
      });
      var out = H.output('CSS');
      out.area.rows = 3;
      var stopsWrap = H.el('div', { class: 'controls' });
      var stops = [
        { color: '#7b2ff7', position: 0 },
        { color: '#f107a3', position: 100 }
      ];

      function currentOpts() {
        return {
          type: typeSel.value,
          shape: shapeSel.value,
          angle: Number(angle.value),
          stops: stops.map(function (s) { return { color: s.color, position: s.position }; })
        };
      }
      function update() {
        var isLinear = typeSel.value === 'linear';
        angle.disabled = !isLinear;
        angleNum.disabled = !isLinear;
        shapeSel.disabled = isLinear;
        if (document.activeElement !== angleNum) angleNum.value = angle.value;
        try {
          var css = gradientCss(currentOpts());
          preview.style.background = css;
          out.set('background: ' + css + ';');
          status.set('');
        } catch (e) {
          status.set(e.message, 'error');
        }
      }

      function renderStops() {
        stopsWrap.textContent = '';
        stops.forEach(function (stop, idx) {
          var colorIn = H.input({ type: 'color', value: stop.color, 'aria-label': 'Stop ' + (idx + 1) + ' colour' });
          var hexIn = H.input({ type: 'text', value: stop.color, 'aria-label': 'Stop ' + (idx + 1) + ' hex', style: 'max-width:130px' });
          var posIn = H.input({ type: 'range', min: '0', max: '100', step: '1', value: String(stop.position), 'aria-label': 'Stop ' + (idx + 1) + ' position' });
          var posNum = H.el('span', { text: stop.position + '%', style: 'min-width:3.2em;text-align:right' });
          var removeBtn = H.button('Remove', function () {
            if (stops.length <= 2) { status.set('A gradient needs at least 2 stops.', 'error'); return; }
            stops.splice(idx, 1);
            renderStops();
            update();
          }, 'btn btn-ghost');
          removeBtn.disabled = stops.length <= 2;
          colorIn.addEventListener('input', function () {
            stop.color = colorIn.value; hexIn.value = colorIn.value; update();
          });
          hexIn.addEventListener('change', function () {
            var v = hexIn.value.trim();
            if (v && v[0] !== '#') v = '#' + v;
            if (/^#[0-9a-fA-F]{6}$/.test(v)) {
              stop.color = v.toLowerCase(); colorIn.value = stop.color; hexIn.value = stop.color; update();
            } else if (/^#[0-9a-fA-F]{3}$/.test(v)) {
              stop.color = ('#' + v[1] + v[1] + v[2] + v[2] + v[3] + v[3]).toLowerCase();
              colorIn.value = stop.color; hexIn.value = stop.color; update();
            } else {
              status.set('Enter a hex colour like #7b2ff7.', 'error');
              hexIn.value = stop.color;
            }
          });
          posIn.addEventListener('input', function () {
            stop.position = Number(posIn.value);
            posNum.textContent = stop.position + '%';
            update();
          });
          stopsWrap.appendChild(H.el('div', { class: 'row', style: 'margin-bottom:.6rem' },
            H.el('strong', { text: 'Stop ' + (idx + 1), style: 'min-width:4.5em' }),
            colorIn, hexIn,
            H.el('span', { style: 'flex:1;min-width:120px' }, posIn),
            posNum, removeBtn));
        });
      }

      function downloadPng() {
        var parts = sizeSel.value.split('x');
        var w = Number(parts[0]), h = Number(parts[1]);
        var canvas = document.createElement('canvas');
        canvas.width = w; canvas.height = h;
        var ctx = canvas.getContext('2d');
        var grad;
        var sorted = stops.slice().sort(function (a, b) { return a.position - b.position; });
        if (typeSel.value === 'radial') {
          var r = shapeSel.value === 'ellipse'
            ? Math.max(w, h) / 2
            : Math.sqrt((w / 2) * (w / 2) + (h / 2) * (h / 2));
          grad = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, r);
        } else {
          /* CSS angle: 0deg points up, 90deg points right. */
          var rad = Number(angle.value) * Math.PI / 180;
          var dx = Math.sin(rad), dy = -Math.cos(rad);
          var len = Math.abs(w * dx) + Math.abs(h * dy);
          grad = ctx.createLinearGradient(
            w / 2 - dx * len / 2, h / 2 - dy * len / 2,
            w / 2 + dx * len / 2, h / 2 + dy * len / 2);
        }
        sorted.forEach(function (s) { grad.addColorStop(clamp(s.position, 0, 100) / 100, s.color); });
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
        canvasBlob(canvas, 'image/png').then(function (blob) {
          if (!blob) { status.set('Could not create the PNG in this browser.', 'error'); return; }
          H.download(blob, 'gradient-' + w + 'x' + h + '.png');
          status.set('Gradient PNG downloaded (' + w + ' × ' + h + ').', 'ok');
        });
      }

      typeSel.addEventListener('change', update);
      shapeSel.addEventListener('change', update);
      angle.addEventListener('input', update);
      angleNum.addEventListener('change', function () {
        var v = Number(angleNum.value);
        if (!isFinite(v)) { angleNum.value = angle.value; return; }
        angle.value = String(((Math.round(v) % 360) + 360) % 360);
        update();
      });

      root.appendChild(H.el('div', { class: 'grid2' },
        H.field('Gradient type', typeSel),
        H.field('Radial shape', shapeSel)));
      var angleField = H.field('Angle (linear only, 0° = up, 90° = right)', angle);
      root.appendChild(H.el('div', { class: 'row' },
        H.el('span', { style: 'flex:1;min-width:200px' }, angleField),
        H.el('span', { style: 'width:110px' }, H.field('Degrees', angleNum))));
      root.appendChild(H.el('h3', { text: 'Colour stops (2–5)' }));
      root.appendChild(stopsWrap);
      root.appendChild(H.el('div', { class: 'toolbar' },
        H.button('Add stop', function () {
          if (stops.length >= 5) { status.set('Maximum 5 stops.', 'error'); return; }
          stops.push({ color: '#00c2ff', position: 50 });
          renderStops(); update();
        }, 'btn'),
        H.button('Swap colours', function () {
          stops.reverse();
          var positions = stops.map(function (s) { return s.position; }).sort(function (a, b) { return a - b; });
          stops.forEach(function (s, i) { s.position = positions[i]; });
          renderStops(); update();
        }, 'btn btn-ghost'),
        H.button('Copy CSS', function () {
          H.copyText(out.area.value).then(function (ok) {
            status.set(ok ? 'CSS copied.' : 'Copy failed.', ok ? 'ok' : 'error');
          });
        }, 'btn btn-primary')));
      root.appendChild(preview);
      root.appendChild(status.el);
      root.appendChild(out.el);
      root.appendChild(H.el('div', { class: 'row' },
        H.el('span', { style: 'flex:1;min-width:200px' }, H.field('PNG size', sizeSel)),
        H.button('Download gradient as PNG', downloadPng, 'btn')));
      root.appendChild(note(H, 'The PNG is rendered on a canvas with the same stops and angle. ' +
        'For radial ellipse PNGs the canvas uses a circular falloff scaled to the longer side, so it is a close match rather than a pixel-perfect copy of the CSS.'));
      renderStops();
      update();
    }
  });
})();
