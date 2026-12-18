/* Mika Tools — Text Tools module.
   Pure functions live on Mika.pure and never touch the DOM.
   UI tools register through Mika.register and use only the H helpers. */
(function () {
  'use strict';

  var globalRoot = typeof window !== 'undefined' ? window : globalThis;
  var Mika = globalRoot.Mika || (globalRoot.Mika = { pure: {}, register: function () {} });
  Mika.pure = Mika.pure || {};

  /* ---------------- Pure helpers ---------------- */

  function toText(value) {
    return value === null || value === undefined ? '' : String(value);
  }

  function graphemes(text) {
    text = toText(text);
    if (typeof Intl !== 'undefined' && Intl.Segmenter) {
      try {
        var segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
        return Array.from(segmenter.segment(text), function (part) { return part.segment; });
      } catch (e) { /* fall through to code points */ }
    }
    return Array.from(text);
  }

  var STOP_WORDS = {};
  ('the a an and or but if then else of at by for with about into through after over between out against during without before under around among ' +
   'is are was were be been being have has had do does did will would shall should can could may might must ' +
   'i you he she it we they me him her us them my your his its our their this that these those as to in on from not no yes so than too very just')
    .split(' ').forEach(function (w) { STOP_WORDS[w] = true; });

  function countWords(text) {
    text = toText(text);
    var wordMatches = text.match(/[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu) || [];
    var words = wordMatches.length;
    var characters = graphemes(text).length;
    var charactersNoSpaces = graphemes(text.replace(/\s/g, '')).length;

    var sentenceParts = text.split(/[.!?…]+/).filter(function (part) {
      return /[\p{L}\p{N}]/u.test(part);
    });
    var sentences = words === 0 ? 0 : Math.max(1, sentenceParts.length);
    var paragraphs = text.trim() === '' ? 0 :
      text.split(/\n\s*\n/).filter(function (p) { return p.trim() !== ''; }).length;
    var lines = text === '' ? 0 : text.split(/\r\n|\r|\n/).length;

    var frequency = {};
    wordMatches.forEach(function (word) {
      var key = word.toLowerCase();
      if (key.length > 2 && !STOP_WORDS[key] && /[\p{L}]/u.test(key)) {
        frequency[key] = (frequency[key] || 0) + 1;
      }
    });
    var topKeywords = Object.keys(frequency)
      .map(function (word) { return { word: word, count: frequency[word] }; })
      .sort(function (a, b) { return b.count - a.count || a.word.localeCompare(b.word); })
      .slice(0, 10);

    var readingSeconds = words === 0 ? 0 : Math.ceil(words / 200 * 60);
    var speakingSeconds = words === 0 ? 0 : Math.ceil(words / 130 * 60);

    return {
      words: words,
      characters: characters,
      charactersWithSpaces: characters,
      charactersNoSpaces: charactersNoSpaces,
      charactersWithoutSpaces: charactersNoSpaces,
      sentences: sentences,
      paragraphs: paragraphs,
      lines: lines,
      readingTimeMinutes: words / 200,
      readingSeconds: readingSeconds,
      speakingTimeMinutes: words / 130,
      speakingSeconds: speakingSeconds,
      topKeywords: topKeywords
    };
  }

  function splitWords(text) {
    return toText(text)
      .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
      .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
      .match(/[\p{L}\p{N}]+/gu) || [];
  }

  function capitalize(word) {
    word = toText(word).toLowerCase();
    if (!word) return '';
    var chars = Array.from(word);
    chars[0] = chars[0].toUpperCase();
    return chars.join('');
  }

  function convertCase(text, mode) {
    text = toText(text);
    var m = toText(mode || 'upper').toLowerCase().replace(/[\s_]+/g, '-');
    var words;
    switch (m) {
      case 'upper': case 'uppercase': case 'upper-case':
        return text.toUpperCase();
      case 'lower': case 'lowercase': case 'lower-case':
        return text.toLowerCase();
      case 'title': case 'title-case':
        return text.toLowerCase().replace(/[\p{L}\p{M}]+(?:['’\-][\p{L}\p{M}]+)*/gu, function (word) {
          return capitalize(word);
        });
      case 'sentence': case 'sentence-case':
        return text.toLowerCase().replace(/(^\s*[\p{L}]|[.!?…]\s+[\p{L}])/gu, function (match) {
          return match.toUpperCase();
        });
      case 'camel': case 'camelcase': case 'camel-case':
        words = splitWords(text);
        return words.map(function (word, i) {
          return i === 0 ? word.toLowerCase() : capitalize(word);
        }).join('');
      case 'pascal': case 'pascalcase': case 'pascal-case':
        return splitWords(text).map(capitalize).join('');
      case 'snake': case 'snake-case': case 'snakecase':
        return splitWords(text).map(function (w) { return w.toLowerCase(); }).join('_');
      case 'kebab': case 'kebab-case': case 'kebabcase':
        return splitWords(text).map(function (w) { return w.toLowerCase(); }).join('-');
      case 'alternating': case 'alternating-case': {
        var upper = false;
        return Array.from(text).map(function (ch) {
          if (!/[\p{L}]/u.test(ch)) return ch;
          upper = !upper;
          return upper ? ch.toLowerCase() : ch.toUpperCase();
        }).join('');
      }
      case 'inverse': case 'inverse-case': case 'swap': case 'swap-case':
        return Array.from(text).map(function (ch) {
          var up = ch.toUpperCase(), low = ch.toLowerCase();
          if (ch === up && ch !== low) return low;
          if (ch === low && ch !== up) return up;
          return ch;
        }).join('');
      default:
        return text;
    }
  }

  var LOREM_WORDS = ('lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure in reprehenderit voluptate velit esse cillum fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim id est laborum perspiciatis unde omnis iste natus error voluptatem accusantium doloremque laudantium totam rem aperiam eaque ipsa quae ab illo inventore veritatis quasi architecto beatae vitae dicta explicabo nemo ipsam voluptatem quia voluptas aspernatur odit aut fugit consequuntur magni dolores eos ratione sequi nesciunt neque porro quisquam numquam eius modi tempora incidunt magnam quaerat').split(' ');

  function makeRandom(seedOrRandom) {
    if (typeof seedOrRandom === 'function') return seedOrRandom;
    var seed = typeof seedOrRandom === 'number' && isFinite(seedOrRandom)
      ? Math.floor(Math.abs(seedOrRandom)) : 42;
    // mulberry32 — small deterministic PRNG.
    var state = seed >>> 0 || 1;
    return function () {
      state = (state + 0x6D2B79F5) >>> 0;
      var t = state;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function loremIpsum(count, unit, seedOrRandom, options) {
    var n = Math.floor(Number(count));
    if (!isFinite(n) || n <= 0) return '';
    var u = toText(unit || 'paragraphs').toLowerCase();
    if (u === 'paragraph') u = 'paragraphs';
    if (u === 'sentence') u = 'sentences';
    if (u === 'word') u = 'words';
    if (u !== 'paragraphs' && u !== 'sentences' && u !== 'words') u = 'paragraphs';
    n = Math.min(n, u === 'paragraphs' ? 200 : u === 'sentences' ? 1000 : 10000);

    var startWithLorem = !options || options.startWithLorem !== false;
    var random = makeRandom(seedOrRandom);
    var pick = function () {
      return LOREM_WORDS[Math.floor(random() * LOREM_WORDS.length) % LOREM_WORDS.length];
    };
    var firstSentence = true;

    function sentence(wordCount) {
      var words = [];
      if (firstSentence && startWithLorem) {
        words = ['Lorem', 'ipsum', 'dolor', 'sit', 'amet'];
      }
      while (words.length < wordCount) words.push(pick());
      words = words.slice(0, Math.max(wordCount, firstSentence && startWithLorem ? 5 : wordCount));
      firstSentence = false;
      words[0] = capitalize(words[0]);
      return words.join(' ') + '.';
    }
    function randomSentence() {
      return sentence(5 + Math.floor(random() * 9)); // 5–13 words
    }

    if (u === 'words') {
      var words = startWithLorem ? ['Lorem', 'ipsum', 'dolor', 'sit', 'amet'] : [];
      while (words.length < n) words.push(pick());
      words = words.slice(0, n);
      if (words.length) words[0] = capitalize(words[0]);
      return words.join(' ') + (words.length ? '.' : '');
    }
    if (u === 'sentences') {
      var sentences = [];
      for (var i = 0; i < n; i++) sentences.push(randomSentence());
      return sentences.join(' ');
    }
    var paragraphs = [];
    for (var p = 0; p < n; p++) {
      var countInParagraph = 3 + Math.floor(random() * 4); // 3–6 sentences
      var parts = [];
      for (var s = 0; s < countInParagraph; s++) parts.push(randomSentence());
      paragraphs.push(parts.join(' '));
    }
    return paragraphs.join('\n\n');
  }

  function removeDuplicateLines(text, options) {
    text = toText(text);
    if (text === '') return '';
    var opts = options || {};
    var caseSensitive = opts.caseSensitive !== false;
    var trim = !!opts.trim;
    var sort = opts.sort === true ? 'asc' : toText(opts.sort || 'none').toLowerCase();
    var seen = {};
    var out = [];
    text.split(/\r\n|\r|\n/).forEach(function (line) {
      var value = trim ? line.trim() : line;
      var key = caseSensitive ? value : value.toLowerCase();
      // Prefix avoids prototype keys such as "constructor".
      var storeKey = 'k:' + key;
      if (!Object.prototype.hasOwnProperty.call(seen, storeKey)) {
        seen[storeKey] = true;
        out.push(value);
      }
    });
    if (sort === 'asc' || sort === 'ascending' || sort === 'a-z') {
      out.sort(function (a, b) { return a.localeCompare(b, undefined, { sensitivity: caseSensitive ? 'variant' : 'base' }); });
    } else if (sort === 'desc' || sort === 'descending' || sort === 'z-a') {
      out.sort(function (a, b) { return b.localeCompare(a, undefined, { sensitivity: caseSensitive ? 'variant' : 'base' }); });
    }
    return out.join('\n');
  }

  function reverseText(text, mode) {
    text = toText(text);
    var m = toText(mode || 'characters').toLowerCase();
    if (m === 'words' || m === 'word') {
      var tokens = text.split(/(\s+)/);
      var words = tokens.filter(function (t) { return t !== '' && !/^\s+$/.test(t); }).reverse();
      var index = 0;
      return tokens.map(function (token) {
        if (token === '' || /^\s+$/.test(token)) return token;
        return words[index++];
      }).join('');
    }
    if (m === 'lines' || m === 'line') {
      if (text === '') return '';
      return text.split(/\r\n|\r|\n/).reverse().join('\n');
    }
    return graphemes(text).reverse().join('');
  }

  var UPSIDE_DOWN_MAP = {
    a: 'ɐ', b: 'q', c: 'ɔ', d: 'p', e: 'ǝ', f: 'ɟ', g: 'ƃ', h: 'ɥ', i: 'ᴉ',
    j: 'ɾ', k: 'ʞ', l: 'l', m: 'ɯ', n: 'u', o: 'o', p: 'd', q: 'b', r: 'ɹ',
    s: 's', t: 'ʇ', u: 'n', v: 'ʌ', w: 'ʍ', x: 'x', y: 'ʎ', z: 'z',
    A: '∀', B: '𐐒', C: 'Ɔ', D: 'ᗡ', E: 'Ǝ', F: 'Ⅎ', G: 'פ', H: 'H', I: 'I',
    J: 'ſ', K: 'ʞ', L: '˥', M: 'W', N: 'N', O: 'O', P: 'Ԁ', Q: 'Ό', R: 'ᴚ',
    S: 'S', T: '⊥', U: '∩', V: 'Λ', W: 'M', X: 'X', Y: '⅄', Z: 'Z',
    '0': '0', '1': 'Ɩ', '2': 'ᄅ', '3': 'Ɛ', '4': 'ㄣ', '5': 'ϛ',
    '6': '9', '7': 'ㄥ', '8': '8', '9': '6',
    '.': '˙', ',': "'", "'": ',', '?': '¿', '!': '¡', '(': ')', ')': '(',
    '[': ']', ']': '[', '{': '}', '}': '{', '<': '>', '>': '<',
    '&': '⅋', '_': '‾', ';': '؛', '"': '„', '`': ',', '^': 'v'
  };

  function upsideDown(text) {
    return graphemes(toText(text)).reverse().map(function (ch) {
      return Object.prototype.hasOwnProperty.call(UPSIDE_DOWN_MAP, ch)
        ? UPSIDE_DOWN_MAP[ch] : ch;
    }).join('');
  }

  function repeatText(text, count, separator) {
    text = toText(text);
    var n = Math.floor(Number(count));
    if (!isFinite(n) || n <= 0 || text === '') return '';
    n = Math.min(n, 10000);
    var sep;
    switch (toText(separator === undefined ? 'newline' : separator).toLowerCase()) {
      case 'newline': case 'new-line': case 'line': sep = '\n'; break;
      case 'space': sep = ' '; break;
      case 'comma': sep = ', '; break;
      case 'tab': sep = '\t'; break;
      case 'none': case '': sep = ''; break;
      default: sep = String(separator);
    }
    return new Array(n).fill(text).join(sep);
  }

  var EMOJI_RE = /[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{1F3FB}-\u{1F3FF}\uFE0F\u200D\u20E3\u{E0020}-\u{E007F}]/gu;

  function removeEmoji(text, options) {
    var result = toText(text).replace(EMOJI_RE, '');
    var collapse = options === true ||
      (options && (options.removeExtraSpaces || options.collapseSpaces || options.extraSpaces));
    if (collapse) {
      result = result
        .split(/\r\n|\r|\n/)
        .map(function (line) { return line.replace(/[ \t]+/g, ' ').trim(); })
        .join('\n')
        .replace(/\n{3,}/g, '\n\n');
    }
    return result;
  }

  /* Fancy Unicode styles (Latin letters and, where available, digits). */
  function mathStyle(upperBase, lowerBase, digitBase, exceptions) {
    return function (text) {
      return Array.from(toText(text)).map(function (ch) {
        if (exceptions && exceptions[ch]) return String.fromCodePoint(exceptions[ch]);
        var code = ch.codePointAt(0);
        if (code >= 65 && code <= 90 && upperBase) return String.fromCodePoint(upperBase + code - 65);
        if (code >= 97 && code <= 122 && lowerBase) return String.fromCodePoint(lowerBase + code - 97);
        if (code >= 48 && code <= 57 && digitBase !== null && digitBase !== undefined) {
          return String.fromCodePoint(digitBase + code - 48);
        }
        return ch;
      }).join('');
    };
  }

  var SMALL_CAPS = {
    a: 'ᴀ', b: 'ʙ', c: 'ᴄ', d: 'ᴅ', e: 'ᴇ', f: 'ꜰ', g: 'ɢ', h: 'ʜ', i: 'ɪ',
    j: 'ᴊ', k: 'ᴋ', l: 'ʟ', m: 'ᴍ', n: 'ɴ', o: 'ᴏ', p: 'ᴘ', q: 'ꞯ', r: 'ʀ',
    s: 'ꜱ', t: 'ᴛ', u: 'ᴜ', v: 'ᴠ', w: 'ᴡ', x: 'x', y: 'ʏ', z: 'ᴢ'
  };

  var fancyStyles = {
    'bold': mathStyle(0x1D400, 0x1D41A, 0x1D7CE),
    'italic': mathStyle(0x1D434, 0x1D44E, null, { h: 0x210E }),
    'bold-italic': mathStyle(0x1D468, 0x1D482, null),
    'monospace': mathStyle(0x1D670, 0x1D68A, 0x1D7F6),
    'double-struck': mathStyle(0x1D538, 0x1D552, 0x1D7D8, {
      C: 0x2102, H: 0x210D, N: 0x2115, P: 0x2119, Q: 0x211A, R: 0x211D, Z: 0x2124
    }),
    'script': mathStyle(0x1D49C, 0x1D4B6, null, {
      B: 0x212C, E: 0x2130, F: 0x2131, H: 0x210B, I: 0x2110, L: 0x2112,
      M: 0x2133, R: 0x211B, e: 0x212F, g: 0x210A, o: 0x2134
    }),
    'fraktur': mathStyle(0x1D504, 0x1D51E, null, {
      C: 0x212D, H: 0x210C, I: 0x2111, R: 0x211C, Z: 0x2128
    }),
    'circled': function (text) {
      return Array.from(toText(text)).map(function (ch) {
        var code = ch.codePointAt(0);
        if (code >= 65 && code <= 90) return String.fromCodePoint(0x24B6 + code - 65);
        if (code >= 97 && code <= 122) return String.fromCodePoint(0x24D0 + code - 97);
        if (ch === '0') return '⓪';
        if (code >= 49 && code <= 57) return String.fromCodePoint(0x2460 + code - 49);
        return ch;
      }).join('');
    },
    'squared': function (text) {
      return Array.from(toText(text)).map(function (ch) {
        var code = ch.toUpperCase().codePointAt(0);
        if (code >= 65 && code <= 90) return String.fromCodePoint(0x1F130 + code - 65);
        return ch;
      }).join('');
    },
    'small-caps': function (text) {
      return Array.from(toText(text)).map(function (ch) {
        return SMALL_CAPS[ch.toLowerCase()] || ch;
      }).join('');
    }
  };
  var FANCY_LABELS = {
    'bold': 'Bold', 'italic': 'Italic', 'bold-italic': 'Bold Italic',
    'monospace': 'Monospace', 'double-struck': 'Double-Struck', 'script': 'Script',
    'fraktur': 'Fraktur', 'circled': 'Circled', 'squared': 'Squared',
    'small-caps': 'Small Caps'
  };
  Object.keys(fancyStyles).forEach(function (key) { fancyStyles[key].label = FANCY_LABELS[key]; });

  function fancyText(text, style) {
    var key = toText(style || 'bold').toLowerCase()
      .replace(/([a-z])([A-Z])/g, '$1-$2').replace(/[\s_]+/g, '-');
    var aliases = {
      'bolditalic': 'bold-italic', 'doublestruck': 'double-struck',
      'smallcaps': 'small-caps', 'mono': 'monospace'
    };
    key = aliases[key] || key;
    var fn = fancyStyles[key];
    return fn ? fn(toText(text)) : toText(text);
  }

  Mika.pure.countWords = countWords;
  Mika.pure.convertCase = convertCase;
  Mika.pure.loremIpsum = loremIpsum;
  Mika.pure.removeDuplicateLines = removeDuplicateLines;
  Mika.pure.reverseText = reverseText;
  Mika.pure.upsideDown = upsideDown;
  Mika.pure.repeatText = repeatText;
  Mika.pure.removeEmoji = removeEmoji;
  Mika.pure.fancyText = fancyText;
  Mika.pure.fancyStyles = fancyStyles;

  /* ---------------- UI helpers ---------------- */

  function register(id, title, desc, render) {
    Mika.register(id, { title: title, desc: desc, category: 'Text Tools', render: render });
  }

  function note(H, text, className) {
    return H.el('p', { class: className || 'tool-note', text: text });
  }

  function makeTextarea(H, placeholder, value, rows) {
    var area = H.textarea({ placeholder: placeholder || '', value: value || '' });
    area.rows = rows || 7;
    area.style.width = '100%';
    area.style.boxSizing = 'border-box';
    return area;
  }

  function makeInput(H, options) {
    var input = H.input(options || {});
    input.style.boxSizing = 'border-box';
    return input;
  }

  function toolbar(H) {
    var bar = H.el('div', { class: 'toolbar' });
    bar.style.display = 'flex';
    bar.style.flexWrap = 'wrap';
    bar.style.gap = '8px';
    bar.style.alignItems = 'center';
    return bar;
  }

  function statBox(H, label, value) {
    var box = H.el('div', { class: 'stat' },
      H.el('strong', { text: String(value) }),
      H.el('span', { text: label }));
    box.style.display = 'flex';
    box.style.flexDirection = 'column';
    box.style.gap = '2px';
    return box;
  }

  function formatDuration(seconds) {
    if (!seconds) return '0 sec';
    if (seconds < 60) return seconds + ' sec';
    var minutes = Math.floor(seconds / 60);
    var rest = seconds % 60;
    return rest ? minutes + ' min ' + rest + ' sec' : minutes + ' min';
  }

  function countLines(text) {
    if (text === '') return 0;
    var lines = text.split(/\r\n|\r|\n/);
    if (lines.length > 1 && lines[lines.length - 1] === '') lines.pop();
    return lines.length;
  }

  function addDownload(H, bar, getText, filename, status) {
    bar.appendChild(H.button('Download .txt', function () {
      var text = getText();
      if (!text) { status.set('Nothing to download yet.', 'error'); return; }
      H.downloadText(text, filename, 'text/plain;charset=utf-8');
      status.set('Download started.', 'ok');
    }, 'btn btn-ghost'));
  }

  function addClear(H, bar, action) {
    bar.appendChild(H.button('Clear', action, 'btn btn-ghost'));
  }

  /* ---------------- 1. Word Counter ---------------- */

  register('word-counter', 'Word Counter',
    'Count words, characters, sentences and reading time, and find top keywords.',
    function (root, H) {
      var input = makeTextarea(H, 'Type or paste your text here…', '', 9);
      var grid = H.el('div', { class: 'stat-grid' });
      var keywords = H.el('div', { class: 'result-box' });
      var status = H.status();
      var bar = toolbar(H);
      addClear(H, bar, function () { input.value = ''; update(); input.focus(); });

      function update() {
        var s = countWords(input.value);
        grid.textContent = '';
        [
          ['Words', H.fmt(s.words)],
          ['Characters', H.fmt(s.characters)],
          ['Characters (no spaces)', H.fmt(s.charactersNoSpaces)],
          ['Sentences', H.fmt(s.sentences)],
          ['Paragraphs', H.fmt(s.paragraphs)],
          ['Lines', H.fmt(s.lines)],
          ['Reading time', formatDuration(s.readingSeconds)],
          ['Speaking time', formatDuration(s.speakingSeconds)]
        ].forEach(function (pair) { grid.appendChild(statBox(H, pair[0], pair[1])); });

        keywords.textContent = '';
        keywords.appendChild(H.el('strong', { text: 'Top keywords' }));
        if (!s.topKeywords.length) {
          keywords.appendChild(H.el('p', { class: 'note', text: 'No keywords yet — add some text above.' }));
        } else {
          var list = H.el('ul');
          list.style.margin = '8px 0 0';
          list.style.paddingLeft = '20px';
          s.topKeywords.forEach(function (item) {
            list.appendChild(H.el('li', { text: item.word + ' — ' + H.fmt(item.count) }));
          });
          keywords.appendChild(list);
        }
        status.set(s.words
          ? 'Reading time assumes about 200 words per minute; speaking about 130.'
          : 'Start typing and the counts update live.', '');
      }

      input.addEventListener('input', update);
      root.appendChild(H.field('Your text', input));
      root.appendChild(bar);
      root.appendChild(grid);
      root.appendChild(keywords);
      root.appendChild(status.el);
      update();
    });

  /* ---------------- 2. Case Converter ---------------- */

  register('case-converter', 'Case Converter',
    'Convert text between upper, lower, title, sentence, camelCase and more.',
    function (root, H) {
      var modes = [
        ['upper', 'UPPERCASE'], ['lower', 'lowercase'], ['title', 'Title Case'],
        ['sentence', 'Sentence case'], ['camel', 'camelCase'], ['pascal', 'PascalCase'],
        ['snake', 'snake_case'], ['kebab', 'kebab-case'],
        ['alternating', 'aLtErNaTiNg'], ['inverse', 'InVeRsE']
      ];
      var input = makeTextarea(H, 'Type or paste text to convert…', '', 6);
      var modeSelect = H.select(modes, 'title');
      var output = H.output('Converted text');
      var status = H.status();
      var bar = toolbar(H);
      var modeBar = toolbar(H);

      function update() {
        output.set(convertCase(input.value, modeSelect.value));
      }
      modes.forEach(function (pair) {
        modeBar.appendChild(H.button(pair[1], function () {
          modeSelect.value = pair[0];
          update();
          status.set('Converted to ' + pair[1] + '.', 'ok');
        }, 'btn btn-ghost'));
      });
      addDownload(H, bar, function () { return output.area.value; }, 'converted-text.txt', status);
      addClear(H, bar, function () { input.value = ''; update(); input.focus(); });

      input.addEventListener('input', update);
      modeSelect.addEventListener('change', update);
      root.appendChild(H.field('Your text', input));
      root.appendChild(H.field('Case style', modeSelect));
      root.appendChild(modeBar);
      root.appendChild(output.el);
      root.appendChild(bar);
      root.appendChild(status.el);
      update();
    });

  /* ---------------- 3. Lorem Ipsum Generator ---------------- */

  register('lorem-ipsum', 'Lorem Ipsum Generator',
    'Generate placeholder paragraphs, sentences or words.',
    function (root, H) {
      var count = makeInput(H, { type: 'number', value: '3', min: '1', max: '100', step: '1' });
      var unit = H.select([
        ['paragraphs', 'Paragraphs'], ['sentences', 'Sentences'], ['words', 'Words']
      ], 'paragraphs');
      var startToggle = H.checkbox('Start with “Lorem ipsum dolor sit amet”', true);
      var output = H.output('Generated text');
      var status = H.status();
      var bar = toolbar(H);
      var seed = 42;
      var limits = { paragraphs: 100, sentences: 500, words: 5000 };

      function generate() {
        var n = Math.floor(Number(count.value));
        var max = limits[unit.value] || 100;
        if (!isFinite(n) || n < 1) {
          output.set('');
          status.set('Enter a count of at least 1.', 'error');
          return;
        }
        if (n > max) {
          n = max;
          count.value = String(max);
          status.set('Count capped at ' + H.fmt(max) + ' ' + unit.value + '.', 'error');
        } else {
          status.set('Generated ' + H.fmt(n) + ' ' + unit.value + '.', 'ok');
        }
        output.set(loremIpsum(n, unit.value, seed, { startWithLorem: startToggle.input.checked }));
      }

      bar.appendChild(H.button('Generate new', function () {
        seed = Math.floor(Math.random() * 1000000000);
        generate();
      }, 'btn btn-primary'));
      addDownload(H, bar, function () { return output.area.value; }, 'lorem-ipsum.txt', status);

      count.addEventListener('input', generate);
      unit.addEventListener('change', generate);
      startToggle.input.addEventListener('change', generate);

      var controls = H.el('div', { class: 'controls grid2' },
        H.field('How many?', count),
        H.field('Unit', unit));
      root.appendChild(controls);
      root.appendChild(startToggle);
      root.appendChild(bar);
      root.appendChild(output.el);
      root.appendChild(status.el);
      generate();
    });

  /* ---------------- 4. Remove Duplicate Lines ---------------- */

  register('remove-duplicates', 'Remove Duplicate Lines',
    'Keep only the first copy of each line, with trim and sort options.',
    function (root, H) {
      var input = makeTextarea(H, 'Paste one item per line…', '', 8);
      var caseToggle = H.checkbox('Case-sensitive matching', true);
      var trimToggle = H.checkbox('Trim spaces from each line', false);
      var sortSelect = H.select([
        ['none', 'Keep original order'], ['asc', 'Sort A → Z'], ['desc', 'Sort Z → A']
      ], 'none');
      var output = H.output('Unique lines');
      var stats = H.el('div', { class: 'stat-grid' });
      var status = H.status();
      var bar = toolbar(H);

      function update() {
        var result = removeDuplicateLines(input.value, {
          caseSensitive: caseToggle.input.checked,
          trim: trimToggle.input.checked,
          sort: sortSelect.value
        });
        output.set(result);
        var before = countLines(input.value);
        var after = countLines(result);
        var removed = Math.max(0, before - after);
        stats.textContent = '';
        stats.appendChild(statBox(H, 'Lines in', H.fmt(before)));
        stats.appendChild(statBox(H, 'Lines out', H.fmt(after)));
        stats.appendChild(statBox(H, 'Duplicates removed', H.fmt(removed)));
        status.set(input.value
          ? (removed ? 'Removed ' + H.fmt(removed) + ' duplicate line(s).' : 'No duplicates found.')
          : 'Paste lines above — duplicates are removed live.', removed ? 'ok' : '');
      }

      addDownload(H, bar, function () { return output.area.value; }, 'unique-lines.txt', status);
      addClear(H, bar, function () { input.value = ''; update(); input.focus(); });
      input.addEventListener('input', update);
      caseToggle.input.addEventListener('change', update);
      trimToggle.input.addEventListener('change', update);
      sortSelect.addEventListener('change', update);

      root.appendChild(H.field('Lines', input));
      var options = H.el('div', { class: 'controls' });
      options.appendChild(caseToggle);
      options.appendChild(trimToggle);
      options.appendChild(H.field('Sorting', sortSelect));
      root.appendChild(options);
      root.appendChild(stats);
      root.appendChild(output.el);
      root.appendChild(bar);
      root.appendChild(status.el);
      update();
    });

  /* ---------------- 5. Handwriting Font Maker ---------------- */

  register('handwriting-font-maker', 'Handwriting Font Maker',
    'Render typed text in a handwriting-style font on lined paper and download a PNG.',
    function (root, H) {
      var fonts = [
        ["'Segoe Script','Bradley Hand','Comic Sans MS',cursive", 'Handwriting 1 (Segoe Script)'],
        ["'Bradley Hand','Segoe Script','Comic Sans MS',cursive", 'Handwriting 2 (Bradley Hand)'],
        ["'Lucida Handwriting','Segoe Script','Comic Sans MS',cursive", 'Handwriting 3 (Lucida Handwriting)'],
        ["'Brush Script MT','Segoe Script',cursive", 'Handwriting 4 (Brush Script)'],
        ["'Comic Sans MS','Comic Neue',cursive", 'Handwriting 5 (Comic Sans)'],
        ['cursive', 'Handwriting 6 (device cursive)']
      ];
      var input = makeTextarea(H, 'Type what you want written…',
        'Dear friend,\nThank you for everything.\n— Mika', 5);
      var fontSelect = H.select(fonts, fonts[0][0]);
      var ink = makeInput(H, { type: 'color', value: '#1d3557' });
      ink.style.minHeight = '40px';
      ink.style.width = '64px';
      var size = makeInput(H, { type: 'range', value: '44', min: '24', max: '80', step: '1' });
      var sizeValue = H.el('span', { class: 'note', text: '44 px' });
      var linesToggle = H.checkbox('Show paper lines', true);
      var canvas = H.el('canvas', { class: 'preview-canvas' });
      canvas.width = 1200;
      canvas.height = 700;
      canvas.style.width = '100%';
      canvas.style.height = 'auto';
      canvas.style.display = 'block';
      canvas.setAttribute('role', 'img');
      canvas.setAttribute('aria-label', 'Handwriting preview');
      var status = H.status();
      var bar = toolbar(H);

      function wrapLines(ctx, text, maxWidth) {
        var wrapped = [];
        text.split(/\r\n|\r|\n/).forEach(function (paragraph) {
          if (paragraph === '') { wrapped.push(''); return; }
          var current = '';
          paragraph.split(/(\s+)/).forEach(function (token) {
            if (!token) return;
            var candidate = current + token;
            if (current.trim() && ctx.measureText(candidate).width > maxWidth) {
              wrapped.push(current.replace(/\s+$/, ''));
              current = token.replace(/^\s+/, '');
              // Very long single words are split character by character.
              while (ctx.measureText(current).width > maxWidth && current.length > 1) {
                var cut = current.length - 1;
                while (cut > 1 && ctx.measureText(current.slice(0, cut)).width > maxWidth) cut--;
                wrapped.push(current.slice(0, cut));
                current = current.slice(cut);
              }
            } else {
              current = candidate;
            }
          });
          wrapped.push(current.replace(/\s+$/, ''));
        });
        return wrapped;
      }

      function draw() {
        var fontSize = Math.min(80, Math.max(24, Number(size.value) || 44));
        sizeValue.textContent = fontSize + ' px';
        var text = input.value.slice(0, 5000);
        var ctx = canvas.getContext('2d');
        if (!ctx) { status.set('Canvas is not supported in this browser.', 'error'); return; }
        var font = fontSize + 'px ' + fontSelect.value;
        ctx.font = font;
        var padding = 70;
        var maxWidth = canvas.width - padding * 2;
        var lines = wrapLines(ctx, text || ' ', maxWidth);
        var lineHeight = Math.round(fontSize * 1.7);
        var needed = Math.max(500, padding * 2 + lines.length * lineHeight);
        var maxHeight = 8000;
        var truncated = needed > maxHeight;
        canvas.height = Math.min(needed, maxHeight);

        ctx.fillStyle = '#fffdf5';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        if (linesToggle.input.checked) {
          ctx.strokeStyle = '#b8d4ea';
          ctx.lineWidth = 2;
          for (var y = padding + lineHeight * 0.82; y < canvas.height - 20; y += lineHeight) {
            ctx.beginPath();
            ctx.moveTo(28, y);
            ctx.lineTo(canvas.width - 28, y);
            ctx.stroke();
          }
          ctx.strokeStyle = 'rgba(230,120,120,0.65)';
          ctx.beginPath();
          ctx.moveTo(52, 0);
          ctx.lineTo(52, canvas.height);
          ctx.stroke();
        }
        ctx.font = font;
        ctx.fillStyle = ink.value || '#1d3557';
        ctx.textBaseline = 'alphabetic';
        lines.forEach(function (line, i) {
          var baseline = padding + lineHeight * 0.82 + i * lineHeight;
          if (baseline < canvas.height - 10) ctx.fillText(line, padding, baseline);
        });

        if (input.value.length > 5000) {
          status.set('Only the first 5,000 characters are rendered.', 'error');
        } else if (truncated) {
          status.set('Text is very long, so the bottom was cut off in the image. Shorten it or reduce the size.', 'error');
        } else if (!input.value.trim()) {
          status.set('Type something above to see it handwritten.', '');
        } else {
          status.set('Preview updated. Download it as a PNG when it looks right.', 'ok');
        }
      }

      bar.appendChild(H.button('Download PNG', function () {
        if (!input.value.trim()) { status.set('Type some text first.', 'error'); return; }
        if (canvas.toBlob) {
          canvas.toBlob(function (blob) {
            if (blob) {
              H.download(blob, 'handwriting.png');
              status.set('PNG download started.', 'ok');
            } else {
              status.set('Could not create the PNG in this browser.', 'error');
            }
          }, 'image/png');
        } else {
          status.set('PNG download is not supported in this browser.', 'error');
        }
      }, 'btn btn-primary'));

      input.addEventListener('input', draw);
      fontSelect.addEventListener('change', draw);
      ink.addEventListener('input', draw);
      size.addEventListener('input', draw);
      linesToggle.input.addEventListener('change', draw);

      root.appendChild(note(H,
        'This renders your typed text in a handwriting-style font already on your device — ' +
        'no fonts are downloaded, so the exact look depends on your device. It is not your real handwriting.'));
      root.appendChild(H.field('Your text', input));
      var controls = H.el('div', { class: 'controls grid2' },
        H.field('Handwriting style', fontSelect),
        H.field('Ink colour', ink));
      root.appendChild(controls);
      var sizeRow = H.el('div', { class: 'row' });
      sizeRow.style.display = 'flex';
      sizeRow.style.alignItems = 'center';
      sizeRow.style.gap = '10px';
      size.style.flex = '1';
      sizeRow.appendChild(size);
      sizeRow.appendChild(sizeValue);
      root.appendChild(H.field('Writing size', sizeRow));
      root.appendChild(linesToggle);
      root.appendChild(canvas);
      root.appendChild(bar);
      root.appendChild(status.el);
      draw();
    });

  /* ---------------- 6. Text to Speech ---------------- */

  register('text-to-speech', 'Text to Speech',
    'Listen to text read aloud with your device voices.',
    function (root, H) {
      var input = makeTextarea(H, 'Type or paste text to hear it spoken…',
        'Hello! Welcome to Mika Tools.', 6);
      var voiceSelect = H.select([['', 'Default voice']], '');
      var charCount = H.el('p', { class: 'note', text: '' });
      var status = H.status();
      var bar = toolbar(H);
      var synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
      var voices = [];

      function slider(label, min, max, step, value) {
        var range = makeInput(H, {
          type: 'range', min: String(min), max: String(max),
          step: String(step), value: String(value)
        });
        var display = H.el('span', { class: 'note', text: Number(value).toFixed(1) });
        var row = H.el('div', { class: 'row' });
        row.style.display = 'flex';
        row.style.alignItems = 'center';
        row.style.gap = '10px';
        range.style.flex = '1';
        row.appendChild(range);
        row.appendChild(display);
        range.addEventListener('input', function () {
          display.textContent = Number(range.value).toFixed(1);
        });
        return { field: H.field(label, row), input: range };
      }
      var rate = slider('Speed', 0.5, 2, 0.1, 1);
      var pitch = slider('Pitch', 0, 2, 0.1, 1);
      var volume = slider('Volume', 0, 1, 0.1, 1);

      var playBtn = H.button('▶ Play', play, 'btn btn-primary');
      var pauseBtn = H.button('Pause', function () {
        if (synth && synth.speaking && !synth.paused) {
          synth.pause();
          status.set('Paused. Press Resume to continue.', '');
        } else status.set('Nothing is playing right now.', 'error');
      }, 'btn btn-ghost');
      var resumeBtn = H.button('Resume', function () {
        if (synth && synth.paused) {
          synth.resume();
          status.set('Resumed.', 'ok');
        } else status.set('Speech is not paused.', 'error');
      }, 'btn btn-ghost');
      var stopBtn = H.button('Stop', function () {
        if (synth) synth.cancel();
        status.set('Stopped.', '');
      }, 'btn btn-ghost');
      bar.appendChild(playBtn);
      bar.appendChild(pauseBtn);
      bar.appendChild(resumeBtn);
      bar.appendChild(stopBtn);

      function populateVoices() {
        if (!synth) return;
        var previous = voiceSelect.value;
        voices = synth.getVoices() || [];
        voiceSelect.textContent = '';
        var defaultOption = document.createElement('option');
        defaultOption.value = '';
        defaultOption.textContent = 'Default voice';
        voiceSelect.appendChild(defaultOption);
        voices.forEach(function (voice, i) {
          var option = document.createElement('option');
          option.value = String(i);
          option.textContent = voice.name + ' (' + voice.lang + ')' + (voice.default ? ' — default' : '');
          voiceSelect.appendChild(option);
        });
        if (previous !== '' && voices[Number(previous)]) voiceSelect.value = previous;
      }

      function chunks(text) {
        var parts = text.match(/[^.!?…\n]+[.!?…]*\s*|\n+/g) || [text];
        var out = [];
        var current = '';
        parts.forEach(function (part) {
          if ((current + part).length > 200 && current) {
            out.push(current);
            current = part;
          } else current += part;
          while (current.length > 200) {
            out.push(current.slice(0, 200));
            current = current.slice(200);
          }
        });
        if (current.trim()) out.push(current);
        return out;
      }

      function play() {
        if (!synth || typeof SpeechSynthesisUtterance === 'undefined') {
          status.set('Text to speech is not supported in this browser.', 'error');
          return;
        }
        var text = input.value.trim();
        if (!text) { status.set('Type some text first.', 'error'); return; }
        synth.cancel();
        var selected = voiceSelect.value === '' ? null : voices[Number(voiceSelect.value)];
        var pieces = chunks(text);
        pieces.forEach(function (piece, i) {
          var utterance = new SpeechSynthesisUtterance(piece);
          if (selected) { utterance.voice = selected; utterance.lang = selected.lang; }
          utterance.rate = Number(rate.input.value) || 1;
          utterance.pitch = Number(pitch.input.value);
          utterance.volume = Number(volume.input.value);
          if (i === pieces.length - 1) {
            utterance.onend = function () { status.set('Finished speaking.', 'ok'); };
          }
          utterance.onerror = function (event) {
            if (event && event.error === 'canceled') return;
            status.set('Speech stopped because of an error' +
              (event && event.error ? ' (' + event.error + ')' : '') + '.', 'error');
          };
          synth.speak(utterance);
        });
        status.set('Speaking…', 'ok');
      }

      function updateCount() {
        var n = graphemes(input.value).length;
        charCount.textContent = H.fmt(n) + ' characters' +
          (n > 5000 ? ' — very long text may take a while and some browsers stop early.' : '');
      }
      input.addEventListener('input', updateCount);

      root.appendChild(H.field('Text to speak', input));
      root.appendChild(charCount);
      root.appendChild(H.field('Voice', voiceSelect));
      var controls = H.el('div', { class: 'controls grid2' });
      controls.appendChild(rate.field);
      controls.appendChild(pitch.field);
      controls.appendChild(volume.field);
      root.appendChild(controls);
      root.appendChild(bar);
      root.appendChild(note(H,
        'Speech is generated live by your browser/device voices. There is no MP3 download — ' +
        'browsers do not expose the spoken audio as a file here.'));
      root.appendChild(status.el);

      if (!synth || typeof SpeechSynthesisUtterance === 'undefined') {
        [playBtn, pauseBtn, resumeBtn, stopBtn].forEach(function (btn) { btn.disabled = true; });
        voiceSelect.disabled = true;
        status.set('Text to speech (speechSynthesis) is not supported in this browser. Try Chrome, Edge, Safari or Firefox.', 'error');
      } else {
        populateVoices();
        if (typeof synth.addEventListener === 'function') {
          synth.addEventListener('voiceschanged', populateVoices);
        } else {
          synth.onvoiceschanged = populateVoices;
        }
        // Some browsers populate voices shortly after load.
        setTimeout(populateVoices, 300);
        status.set('Choose a voice, then press Play.', '');
      }
      updateCount();
    });

  /* ---------------- 7. Voice Typing ---------------- */

  register('reverse-text', 'Reverse Text',
    'Reverse text by characters, words or lines.',
    function (root, H) {
      var input = makeTextarea(H, 'Type or paste text to reverse…', '', 6);
      var mode = H.select([
        ['characters', 'By characters'], ['words', 'By words'], ['lines', 'By lines']
      ], 'characters');
      var output = H.output('Reversed text');
      var status = H.status();
      var bar = toolbar(H);

      function update() {
        output.set(reverseText(input.value, mode.value));
        status.set(input.value ? 'Reversed by ' + mode.value + '.' : 'Type above — the result updates live.', '');
      }
      addDownload(H, bar, function () { return output.area.value; }, 'reversed-text.txt', status);
      addClear(H, bar, function () { input.value = ''; update(); input.focus(); });
      input.addEventListener('input', update);
      mode.addEventListener('change', update);

      root.appendChild(H.field('Your text', input));
      root.appendChild(H.field('Reverse mode', mode));
      root.appendChild(note(H, 'Character mode keeps emoji and combined letters together where your browser supports grapheme segmentation.'));
      root.appendChild(output.el);
      root.appendChild(bar);
      root.appendChild(status.el);
      update();
    });

  /* ---------------- 9. Upside Down Text ---------------- */

  register('upside-down', 'Upside Down Text',
    'Flip text upside down using Unicode look-alike characters.',
    function (root, H) {
      var input = makeTextarea(H, 'Type text to flip…', 'Hello world!', 5);
      var output = H.output('Upside down text');
      var status = H.status();
      var bar = toolbar(H);

      function update() {
        output.set(upsideDown(input.value));
        status.set(input.value ? 'Flipped. Copy it and paste it anywhere.' : 'Type above — the result updates live.', '');
      }
      addDownload(H, bar, function () { return output.area.value; }, 'upside-down.txt', status);
      addClear(H, bar, function () { input.value = ''; update(); input.focus(); });
      input.addEventListener('input', update);

      root.appendChild(H.field('Your text', input));
      root.appendChild(note(H,
        'Works with Latin letters (A–Z), digits and common punctuation only. Other scripts are left unchanged. ' +
        'Some apps or fonts may not display every flipped character.'));
      root.appendChild(output.el);
      root.appendChild(bar);
      root.appendChild(status.el);
      update();
    });

  /* ---------------- 10. Text Repeater ---------------- */

  register('text-repeater', 'Text Repeater',
    'Repeat a word, phrase or message up to 10,000 times.',
    function (root, H) {
      var input = makeTextarea(H, 'Text to repeat…', 'Hello!', 4);
      var count = makeInput(H, { type: 'number', value: '10', min: '1', max: '10000', step: '1' });
      var separator = H.select([
        ['newline', 'New line'], ['space', 'Space'], ['comma', 'Comma'], ['none', 'No separator']
      ], 'newline');
      var output = H.output('Repeated text');
      var stats = H.el('div', { class: 'stat-grid' });
      var status = H.status();
      var bar = toolbar(H);
      var MAX_OUTPUT = 2000000;

      function update() {
        var n = Math.floor(Number(count.value));
        stats.textContent = '';
        if (!input.value) {
          output.set('');
          stats.appendChild(statBox(H, 'Repetitions', '0'));
          stats.appendChild(statBox(H, 'Output characters', '0'));
          status.set('Type the text to repeat above.', '');
          return;
        }
        if (!isFinite(n) || n < 1) {
          output.set('');
          status.set('Enter a repeat count of at least 1.', 'error');
          return;
        }
        var capped = false;
        if (n > 10000) { n = 10000; capped = true; }
        var sepLength = { newline: 1, space: 1, comma: 2, none: 0 }[separator.value] || 0;
        var estimated = input.value.length * n + sepLength * Math.max(0, n - 1);
        if (estimated > MAX_OUTPUT) {
          output.set('');
          stats.appendChild(statBox(H, 'Repetitions', H.fmt(n)));
          stats.appendChild(statBox(H, 'Output characters', H.fmt(estimated)));
          status.set('That would create about ' + H.fmt(estimated) + ' characters, which can freeze the page. ' +
            'Shorten the text or lower the count (limit here: ' + H.fmt(MAX_OUTPUT) + ' characters).', 'error');
          return;
        }
        var result = repeatText(input.value, n, separator.value);
        output.set(result);
        stats.appendChild(statBox(H, 'Repetitions', H.fmt(n)));
        stats.appendChild(statBox(H, 'Output characters', H.fmt(graphemes(result).length)));
        status.set(capped
          ? 'Repeat count capped at 10,000 to keep your browser responsive.'
          : 'Repeated ' + H.fmt(n) + ' time(s).', capped ? 'error' : 'ok');
      }

      addDownload(H, bar, function () { return output.area.value; }, 'repeated-text.txt', status);
      addClear(H, bar, function () { input.value = ''; update(); input.focus(); });
      input.addEventListener('input', update);
      count.addEventListener('input', update);
      separator.addEventListener('change', update);

      root.appendChild(H.field('Text to repeat', input));
      var controls = H.el('div', { class: 'controls grid2' },
        H.field('Repeat count (max 10,000)', count),
        H.field('Separator', separator));
      root.appendChild(controls);
      root.appendChild(stats);
      root.appendChild(output.el);
      root.appendChild(bar);
      root.appendChild(status.el);
      update();
    });

  /* ---------------- 11. Emoji Remover ---------------- */

  register('emoji-remover', 'Emoji Remover',
    'Strip emoji and pictographs while keeping the plain text.',
    function (root, H) {
      var input = makeTextarea(H, 'Paste text with emoji 😀🎉 here…', '', 7);
      var spacesToggle = H.checkbox('Also remove extra spaces', true);
      var output = H.output('Clean text');
      var stats = H.el('div', { class: 'stat-grid' });
      var status = H.status();
      var bar = toolbar(H);

      function update() {
        var matches = input.value.match(EMOJI_RE) || [];
        // Variation selectors / joiners are part of an emoji, not separate ones;
        // count only visible pictographs, flags and similar symbols.
        var removed = matches.filter(function (ch) {
          return ch !== '\uFE0F' && ch !== '\u200D';
        }).length;
        var result = removeEmoji(input.value, { removeExtraSpaces: spacesToggle.input.checked });
        output.set(result);
        stats.textContent = '';
        stats.appendChild(statBox(H, 'Emoji removed', H.fmt(removed)));
        stats.appendChild(statBox(H, 'Characters before', H.fmt(graphemes(input.value).length)));
        stats.appendChild(statBox(H, 'Characters after', H.fmt(graphemes(result).length)));
        status.set(input.value
          ? (removed ? 'Removed ' + H.fmt(removed) + ' emoji/symbol(s).' : 'No emoji found in that text.')
          : 'Paste text above — emoji are removed live.', removed ? 'ok' : '');
      }

      addDownload(H, bar, function () { return output.area.value; }, 'clean-text.txt', status);
      addClear(H, bar, function () { input.value = ''; update(); input.focus(); });
      input.addEventListener('input', update);
      spacesToggle.input.addEventListener('change', update);

      root.appendChild(H.field('Text with emoji', input));
      root.appendChild(spacesToggle);
      root.appendChild(note(H, 'Numbers, letters and normal punctuation are kept. Some symbols such as ©, ™ and ♥ count as pictographs and are removed.'));
      root.appendChild(stats);
      root.appendChild(output.el);
      root.appendChild(bar);
      root.appendChild(status.el);
      update();
    });

  /* ---------------- 12. Fancy Fonts ---------------- */

  register('fancy-fonts', 'Fancy Fonts',
    'Turn plain text into bold, script, circled and other Unicode styles.',
    function (root, H) {
      var input = makeTextarea(H, 'Type your text…', 'Hello Mika 123', 3);
      var list = H.el('div', { class: 'controls' });
      var status = H.status();
      var rows = [];

      Object.keys(fancyStyles).forEach(function (style) {
        var preview = H.el('div', { class: 'result-box' });
        preview.style.overflowWrap = 'anywhere';
        preview.style.wordBreak = 'break-word';
        preview.style.fontSize = '1.15rem';
        preview.style.minHeight = '1.6em';
        var copyBtn = H.button('Copy', function () {
          var text = fancyText(input.value, style);
          if (!text) { status.set('Type some text first.', 'error'); return; }
          H.copyText(text).then(function (ok) {
            status.set(ok
              ? FANCY_LABELS[style] + ' text copied — paste it anywhere.'
              : 'Copy failed — long-press or select the styled text to copy it manually.',
              ok ? 'ok' : 'error');
          });
        }, 'btn btn-ghost');
        var row = H.el('div', { class: 'field' });
        var heading = H.el('div', { class: 'row' });
        heading.style.display = 'flex';
        heading.style.justifyContent = 'space-between';
        heading.style.alignItems = 'center';
        heading.style.gap = '10px';
        heading.appendChild(H.el('strong', { text: FANCY_LABELS[style] }));
        heading.appendChild(copyBtn);
        row.appendChild(heading);
        row.appendChild(preview);
        list.appendChild(row);
        rows.push({ style: style, preview: preview });
      });

      function update() {
        rows.forEach(function (row) {
          row.preview.textContent = input.value
            ? fancyText(input.value, row.style)
            : 'Your styled text will appear here';
        });
        status.set(input.value
          ? 'Tap Copy next to a style, then paste it into any app.'
          : 'Type above — every style updates live.', '');
      }
      input.addEventListener('input', update);

      root.appendChild(H.field('Your text', input));
      root.appendChild(note(H,
        'These are Unicode look-alike characters, not real fonts. They work for Latin letters ' +
        '(and digits in some styles); other scripts stay unchanged, and a few apps may not show every style.'));
      root.appendChild(list);
      root.appendChild(status.el);
      update();
    });
})();
