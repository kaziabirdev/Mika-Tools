import { useMemo, useState } from 'react';
import { TextIO, Chips, Toggle } from './texttool';
import { NumField, Stat } from './calc';

/* Batch 25 — text cleaning, formatting and analysis tools.
   Heuristic analysers (passive voice, adverbs, transitions, headlines)
   are labelled as such in the UI; they are pattern/list based, not AI. */

export const wordsOf = (text: string): string[] =>
  text.match(/[\p{L}]+(?:['’-][\p{L}]+)*/gu) ?? [];

export const sentencesOf = (text: string): string[] =>
  (text.match(/[^.!?]+[.!?]+["'”’)]*|[^.!?]+$/g) ?? [])
    .map((s) => s.trim())
    .filter((s) => /[\p{L}\p{N}]/u.test(s));

const freq = (items: string[]): [string, number][] => {
  const m = new Map<string, number>();
  for (const i of items) m.set(i, (m.get(i) ?? 0) + 1);
  return [...m.entries()];
};

const pct = (n: number, d: number) => (d === 0 ? '0.0' : ((n / d) * 100).toFixed(1));

/* ---------------- 1. Remove accents / diacritics ---------------- */
const SPECIAL: Record<string, string> = {
  æ: 'ae', Æ: 'AE', œ: 'oe', Œ: 'OE', ß: 'ss', ø: 'o', Ø: 'O',
  đ: 'd', Đ: 'D', ł: 'l', Ł: 'L', þ: 'th', Þ: 'TH', ð: 'd', Ð: 'D',
  ħ: 'h', Ħ: 'H', ŋ: 'n', Ŋ: 'N', ŧ: 't', Ŧ: 'T', ƒ: 'f',
};
export function stripAccents(text: string): { output: string; changed: number } {
  let changed = 0;
  const chars = [...text];
  const mapped = chars.map((c, i) => {
    if (SPECIAL[c]) {
      changed++;
      const v = SPECIAL[c];
      const next = chars[i + 1] ?? '';
      // Æsop -> Aesop (titlecase), but ÆSOP -> AESOP
      return v.length === 2 && /\p{Ll}/u.test(next) ? v[0] + v[1].toLowerCase() : v;
    }
    return c;
  }).join('');
  const output = mapped.normalize('NFD').replace(/\p{M}/gu, () => { changed++; return ''; }).normalize('NFC');
  return { output, changed };
}
export function RemoveAccents() {
  const [input, setInput] = useState('');
  const { output, changed } = useMemo(() => stripAccents(input), [input]);
  return (
    <TextIO input={input} onInput={setInput} output={output}
      sample="Café naïve résumé — Æsop, Straße, Łódź, señor, façade"
      outputLabel="Text without accents" downloadName="no-accents.txt"
      stats={input ? `${changed} accent${changed === 1 ? '' : 's'} removed` : undefined}
      options={<p className="text-sm opacity-60">Uses Unicode decomposition (é → e) plus a map for letters that do not decompose: æ→ae, ß→ss, ø→o, ł→l, þ→th. Scripts without Latin accents (e.g. Bengali, Chinese) pass through unchanged.</p>}
    />
  );
}

/* ---------------- 2. Remove punctuation ---------------- */
export function RemovePunctuation() {
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<'remove' | 'space'>('remove');
  const [keepApos, setKeepApos] = useState(true);
  const [keepHyphen, setKeepHyphen] = useState(true);
  const { output, removed } = useMemo(() => {
    let removed = 0;
    const out = [...input].map((c) => {
      if (!/\p{P}/u.test(c)) return c;
      if (keepApos && (c === "'" || c === '’')) return c;
      if (keepHyphen && (c === '-' || c === '‐')) return c;
      removed++;
      return mode === 'space' ? ' ' : '';
    }).join('');
    const tidied = mode === 'space'
      ? out.split('\n').map((l) => l.replace(/[ \t]{2,}/g, ' ').trim()).join('\n')
      : out;
    return { output: tidied, removed };
  }, [input, mode, keepApos, keepHyphen]);
  return (
    <TextIO input={input} onInput={setInput} output={output}
      sample="Hello, world! It's a well-known test: 100% ready?"
      outputLabel="Text without punctuation" downloadName="no-punctuation.txt"
      stats={input ? `${removed} punctuation marks ${mode === 'space' ? 'replaced' : 'removed'}` : undefined}
      options={
        <div className="flex flex-wrap items-end gap-6">
          <Chips label="Mode" value={mode} onChange={setMode} options={[
            { id: 'remove', label: 'Remove' }, { id: 'space', label: 'Replace with space' },
          ]} />
          <Toggle label="Keep apostrophes" checked={keepApos} onChange={setKeepApos} />
          <Toggle label="Keep hyphens" checked={keepHyphen} onChange={setKeepHyphen} />
        </div>
      }
    />
  );
}

/* ---------------- 3. Remove numbers ---------------- */
export function RemoveNumbers() {
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<'whole' | 'digits'>('whole');
  const [tidy, setTidy] = useState(true);
  const { output, removed } = useMemo(() => {
    let removed = 0;
    let out: string;
    if (mode === 'whole') {
      out = input.replace(/\p{N}[\p{N},]*(?:\.\p{N}+)?/gu, () => { removed++; return ''; });
    } else {
      out = input.replace(/\p{N}/gu, () => { removed++; return ''; });
    }
    if (tidy) {
      out = out.split('\n').map((l) =>
        l.replace(/[ \t]{2,}/g, ' ').replace(/ ([,.!?;:])/g, '$1').replace(/\(\s*\)/g, '').trim(),
      ).join('\n');
    }
    return { output: out, removed };
  }, [input, mode, tidy]);
  return (
    <TextIO input={input} onInput={setInput} output={output}
      sample="Order 1234 costs 56.78 for 3 items in 2026."
      outputLabel="Text without numbers" downloadName="no-numbers.txt"
      stats={input ? `${removed} ${mode === 'whole' ? 'numbers' : 'digits'} removed` : undefined}
      options={
        <div className="flex flex-wrap items-end gap-6">
          <Chips label="Mode" value={mode} onChange={setMode} options={[
            { id: 'whole', label: 'Whole numbers (56.78)' }, { id: 'digits', label: 'Digits only' },
          ]} />
          <Toggle label="Tidy leftover spaces" checked={tidy} onChange={setTidy} />
        </div>
      }
    />
  );
}

/* ---------------- 4. Extract hashtags & mentions ---------------- */
export function ExtractHashtagsMentions() {
  const [input, setInput] = useState('');
  const [dedupe, setDedupe] = useState(true);
  const [lower, setLower] = useState(false);
  const { output, tags, mentions } = useMemo(() => {
    const clean = (arr: string[]) => {
      const a = lower ? arr.map((x) => x.toLowerCase()) : arr;
      return dedupe ? [...new Set(a)] : a;
    };
    const tags = clean(input.match(/(?<![\p{L}\p{N}_&])#[\p{L}\p{N}_]+/gu) ?? []);
    const mentions = clean(input.match(/(?<![\p{L}\p{N}_@.])@[\p{L}\p{N}_]+/gu) ?? []);
    const output = input
      ? `Hashtags (${tags.length}):\n${tags.join('\n') || '—'}\n\nMentions (${mentions.length}):\n${mentions.join('\n') || '—'}`
      : '';
    return { output, tags, mentions };
  }, [input, dedupe, lower]);
  return (
    <TextIO input={input} onInput={setInput} output={output}
      sample="Loving #MikaTools and #freeTools with @kazi and @MikaTools #MikaTools — mail me at a@b.com"
      outputLabel="Hashtags and mentions" downloadName="hashtags-mentions.txt"
      stats={input ? `${tags.length} hashtags · ${mentions.length} mentions` : undefined}
      options={
        <div className="flex flex-wrap items-center gap-6">
          <Toggle label="Remove duplicates" checked={dedupe} onChange={setDedupe} />
          <Toggle label="Lowercase" checked={lower} onChange={setLower} />
          <p className="text-sm opacity-60">Email addresses are not counted as mentions.</p>
        </div>
      }
    />
  );
}

/* ---------------- 5. Column to comma list ---------------- */
export function ColumnToCommaList() {
  const [input, setInput] = useState('');
  const [dir, setDir] = useState<'lines' | 'list'>('lines');
  const [sep, setSep] = useState<',' | ';' | '|'>(',');
  const [quote, setQuote] = useState<'none' | 'double' | 'single'>('none');
  const { output, count } = useMemo(() => {
    const q = quote === 'double' ? '"' : quote === 'single' ? "'" : '';
    if (dir === 'lines') {
      const items = input.split('\n').map((l) => l.trim()).filter(Boolean);
      return { output: items.map((i) => `${q}${i}${q}`).join(`${sep} `), count: items.length };
    }
    const items = input.split(sep).map((l) => l.trim().replace(/^["']|["']$/g, '')).filter(Boolean);
    return { output: items.join('\n'), count: items.length };
  }, [input, dir, sep, quote]);
  return (
    <TextIO input={input} onInput={setInput} output={output}
      sample={'apple\nbanana\ncherry'} mono
      inputLabel={dir === 'lines' ? 'One item per line' : 'Separated list'}
      outputLabel={dir === 'lines' ? 'Comma-separated list' : 'One item per line'}
      downloadName="list.txt"
      stats={input ? `${count} items` : undefined}
      options={
        <div className="flex flex-wrap items-end gap-6">
          <Chips label="Direction" value={dir} onChange={setDir} options={[
            { id: 'lines', label: 'Lines → list' }, { id: 'list', label: 'List → lines' },
          ]} />
          <Chips label="Separator" value={sep} onChange={setSep} options={[
            { id: ',', label: 'Comma ,' }, { id: ';', label: 'Semicolon ;' }, { id: '|', label: 'Pipe |' },
          ]} />
          {dir === 'lines' && (
            <Chips label="Quotes" value={quote} onChange={setQuote} options={[
              { id: 'none', label: 'None' }, { id: 'double', label: '"Double"' }, { id: 'single', label: "'Single'" },
            ]} />
          )}
        </div>
      }
    />
  );
}

/* ---------------- 6. Comma to lines ---------------- */
export function CommaToLines() {
  const [input, setInput] = useState('');
  const [sep, setSep] = useState<',' | ';' | '|'>(',');
  const [dedupe, setDedupe] = useState(false);
  const [numbered, setNumbered] = useState(false);
  const { output, count } = useMemo(() => {
    let items = input.split(sep).map((l) => l.trim()).filter(Boolean);
    if (dedupe) items = [...new Set(items)];
    return {
      output: items.map((i, idx) => (numbered ? `${idx + 1}. ${i}` : i)).join('\n'),
      count: items.length,
    };
  }, [input, sep, dedupe, numbered]);
  return (
    <TextIO input={input} onInput={setInput} output={output}
      sample="apple, banana, cherry, banana" mono
      inputLabel="Separated list" outputLabel="One item per line"
      downloadName="lines.txt"
      stats={input ? `${count} lines` : undefined}
      options={
        <div className="flex flex-wrap items-end gap-6">
          <Chips label="Separator" value={sep} onChange={setSep} options={[
            { id: ',', label: 'Comma ,' }, { id: ';', label: 'Semicolon ;' }, { id: '|', label: 'Pipe |' },
          ]} />
          <Toggle label="Remove duplicates" checked={dedupe} onChange={setDedupe} />
          <Toggle label="Number lines" checked={numbered} onChange={setNumbered} />
        </div>
      }
    />
  );
}

/* ---------------- shared line-width helpers ---------------- */
function widthValue(s: string): { width: number | null; error?: string } {
  const n = Number(s);
  if (!s.trim() || !Number.isFinite(n)) return { width: null, error: 'Enter a line width in characters.' };
  if (n < 5 || n > 200) return { width: null, error: 'Width must be between 5 and 200 characters.' };
  return { width: Math.floor(n) };
}
function greedyLines(paragraph: string, width: number, breakLong: boolean): string[] {
  const words = paragraph.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = '';
  for (let w of words) {
    while (breakLong && w.length > width) {
      if (cur) { lines.push(cur); cur = ''; }
      lines.push(w.slice(0, width));
      w = w.slice(width);
    }
    if (!cur) cur = w;
    else if (cur.length + 1 + w.length <= width) cur += ` ${w}`;
    else { lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  return lines;
}

/* ---------------- 7. Wrap text ---------------- */
export function WrapText() {
  const [input, setInput] = useState('');
  const [widthStr, setWidthStr] = useState('40');
  const [breakLong, setBreakLong] = useState(false);
  const { width, error } = widthValue(widthStr);
  const output = useMemo(() => {
    if (!input || width === null) return '';
    return input.split(/\n\s*\n/).map((p) => greedyLines(p.replace(/\n/g, ' '), width, breakLong).join('\n')).join('\n\n');
  }, [input, width, breakLong]);
  return (
    <TextIO input={input} onInput={setInput} output={output} mono
      sample="Mika Tools are free private browser tools that never upload your files to any server."
      outputLabel="Wrapped text" downloadName="wrapped.txt" error={input ? error : undefined}
      stats={output ? `${output.split('\n').length} lines` : undefined}
      options={
        <div className="flex flex-wrap items-end gap-6">
          <div className="w-44"><NumField label="Line width" value={widthStr} onChange={setWidthStr} suffix="chars" min="5" step="1" /></div>
          <Toggle label="Break words longer than width" checked={breakLong} onChange={setBreakLong} />
        </div>
      }
    />
  );
}

/* ---------------- 8. Center text ---------------- */
export function CenterText() {
  const [input, setInput] = useState('');
  const [widthStr, setWidthStr] = useState('20');
  const [fill, setFill] = useState<' ' | '-' | '='>(' ');
  const { width, error } = widthValue(widthStr);
  const output = useMemo(() => {
    if (!input || width === null) return '';
    return input.split('\n').map((line) => {
      const t = line.trim();
      if (t.length >= width) return t;
      const total = width - t.length;
      const left = Math.floor(total / 2);
      return fill.repeat(left) + t + fill.repeat(total - left);
    }).join('\n');
  }, [input, width, fill]);
  return (
    <TextIO input={input} onInput={setInput} output={output} mono
      sample={'Mika Tools\nFree forever'} outputLabel="Centered text"
      downloadName="centered.txt" error={input ? error : undefined}
      options={
        <div className="flex flex-wrap items-end gap-6">
          <div className="w-44"><NumField label="Line width" value={widthStr} onChange={setWidthStr} suffix="chars" min="5" step="1" /></div>
          <Chips label="Fill character" value={fill} onChange={setFill} options={[
            { id: ' ', label: 'Spaces' }, { id: '-', label: 'Dashes ---' }, { id: '=', label: 'Equals ===' },
          ]} />
          <p className="text-sm opacity-60">Lines longer than the width are left as they are. Best viewed in a monospace font.</p>
        </div>
      }
    />
  );
}

/* ---------------- 9. Justify text ---------------- */
export function JustifyText() {
  const [input, setInput] = useState('');
  const [widthStr, setWidthStr] = useState('20');
  const { width, error } = widthValue(widthStr);
  const output = useMemo(() => {
    if (!input || width === null) return '';
    return input.split(/\n\s*\n/).map((p) => {
      const lines = greedyLines(p.replace(/\n/g, ' '), width, false);
      return lines.map((line, idx) => {
        if (idx === lines.length - 1) return line; // last line stays ragged
        const words = line.split(' ');
        if (words.length < 2) return line;
        const extra = width - line.length;
        const gaps = words.length - 1;
        const per = Math.floor(extra / gaps);
        let rem = extra % gaps;
        return words.map((w, i) => {
          if (i === words.length - 1) return w;
          const spaces = 1 + per + (rem-- > 0 ? 1 : 0);
          return w + ' '.repeat(spaces);
        }).join('');
      }).join('\n');
    }).join('\n\n');
  }, [input, width]);
  return (
    <TextIO input={input} onInput={setInput} output={output} mono
      sample="Mika tools are free and private for everyone"
      outputLabel="Justified text" downloadName="justified.txt"
      error={input ? error : undefined}
      options={
        <div className="flex flex-wrap items-end gap-6">
          <div className="w-44"><NumField label="Line width" value={widthStr} onChange={setWidthStr} suffix="chars" min="5" step="1" /></div>
          <p className="text-sm opacity-60">Spaces are stretched so every line except each paragraph's last reaches the full width, like a newspaper column. Use a monospace font to see it line up.</p>
        </div>
      }
    />
  );
}

/* ---------------- 10. Indent text ---------------- */
export function IndentText() {
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<'add' | 'remove'>('add');
  const [unit, setUnit] = useState<'2' | '4' | 'tab'>('4');
  const [levelsStr, setLevelsStr] = useState('1');
  const [skipEmpty, setSkipEmpty] = useState(true);
  const output = useMemo(() => {
    if (!input) return '';
    const levels = Math.min(10, Math.max(1, Math.floor(Number(levelsStr) || 1)));
    const pad = (unit === 'tab' ? '\t' : ' '.repeat(Number(unit))).repeat(levels);
    return input.split('\n').map((line) => {
      if (skipEmpty && line.trim() === '') return line;
      if (mode === 'add') return pad + line;
      let out = line;
      for (let i = 0; i < levels; i++) {
        if (out.startsWith('\t')) out = out.slice(1);
        else out = out.replace(/^ {1,4}/, '');
      }
      return out;
    }).join('\n');
  }, [input, mode, unit, levelsStr, skipEmpty]);
  return (
    <TextIO input={input} onInput={setInput} output={output} mono
      sample={'first line\nsecond line\n\nfourth line'}
      outputLabel="Indented text" downloadName="indented.txt"
      options={
        <div className="flex flex-wrap items-end gap-6">
          <Chips label="Mode" value={mode} onChange={setMode} options={[
            { id: 'add', label: 'Add indent' }, { id: 'remove', label: 'Remove indent' },
          ]} />
          <Chips label="Indent unit" value={unit} onChange={setUnit} options={[
            { id: '2', label: '2 spaces' }, { id: '4', label: '4 spaces' }, { id: 'tab', label: 'Tab' },
          ]} />
          <div className="w-32"><NumField label="Levels" value={levelsStr} onChange={setLevelsStr} min="1" step="1" /></div>
          <Toggle label="Skip empty lines" checked={skipEmpty} onChange={setSkipEmpty} />
        </div>
      }
    />
  );
}

/* ---------------- 11. Trim lines ---------------- */
export function TrimLines() {
  const [input, setInput] = useState('');
  const [side, setSide] = useState<'both' | 'left' | 'right'>('both');
  const [removeEmpty, setRemoveEmpty] = useState(true);
  const [collapse, setCollapse] = useState(false);
  const { output, kept, total } = useMemo(() => {
    const lines = input.split('\n');
    let out = lines.map((l) => {
      let s = side === 'both' ? l.trim() : side === 'left' ? l.replace(/^\s+/, '') : l.replace(/\s+$/, '');
      if (collapse) s = s.replace(/[ \t]{2,}/g, ' ');
      return s;
    });
    if (removeEmpty) out = out.filter((l) => l.trim() !== '');
    return { output: input ? out.join('\n') : '', kept: out.length, total: lines.length };
  }, [input, side, removeEmpty, collapse]);
  return (
    <TextIO input={input} onInput={setInput} output={output} mono
      sample={'  hello   world  \n\n   Mika Tools   \n  free forever  '}
      outputLabel="Trimmed lines" downloadName="trimmed.txt"
      stats={input ? `${kept} of ${total} lines kept` : undefined}
      options={
        <div className="flex flex-wrap items-end gap-6">
          <Chips label="Trim" value={side} onChange={setSide} options={[
            { id: 'both', label: 'Both ends' }, { id: 'left', label: 'Left only' }, { id: 'right', label: 'Right only' },
          ]} />
          <Toggle label="Remove empty lines" checked={removeEmpty} onChange={setRemoveEmpty} />
          <Toggle label="Collapse inner spaces" checked={collapse} onChange={setCollapse} />
        </div>
      }
    />
  );
}

/* ---------------- 12 & 13. Longest / shortest word ---------------- */
function wordExtremes(text: string, mode: 'longest' | 'shortest', minLen: number) {
  const words = wordsOf(text).filter((w) => [...w].length >= minLen);
  const counts = freq(words.map((w) => w.toLowerCase()));
  const sorted = counts
    .map(([word, count]) => ({ word, count, len: [...word].length }))
    .sort((a, b) => (mode === 'longest' ? b.len - a.len : a.len - b.len) || a.word.localeCompare(b.word));
  return { total: words.length, unique: counts.length, top: sorted.slice(0, 10), best: sorted[0] };
}
function Extremes({ mode }: { mode: 'longest' | 'shortest' }) {
  const [input, setInput] = useState('');
  const [excludeShort, setExcludeShort] = useState(false);
  const r = useMemo(() => wordExtremes(input, mode, mode === 'shortest' && excludeShort ? 3 : 1), [input, mode, excludeShort]);
  const output = !input ? '' : r.best
    ? `${mode === 'longest' ? 'Longest' : 'Shortest'} word: ${r.best.word} (${r.best.len} letters, appears ${r.best.count}×)\n\nTop 10:\n` +
      r.top.map((w, i) => `${i + 1}. ${w.word} — ${w.len} letters (${w.count}×)`).join('\n')
    : 'No words found.';
  return (
    <TextIO input={input} onInput={setInput} output={output}
      sample="Mika tools make extraordinary things simple"
      outputLabel={mode === 'longest' ? 'Longest words' : 'Shortest words'}
      downloadName={`${mode}-words.txt`}
      stats={input ? `${r.total} words · ${r.unique} unique` : undefined}
      options={mode === 'shortest' ? (
        <Toggle label="Ignore 1–2 letter words" checked={excludeShort} onChange={setExcludeShort} />
      ) : (
        <p className="text-sm opacity-60">Words are letter sequences; apostrophes and hyphens inside a word count as part of it.</p>
      )}
    />
  );
}
export const LongestWord = () => <Extremes mode="longest" />;
export const ShortestWord = () => <Extremes mode="shortest" />;

/* ---------------- 14. Vocabulary richness ---------------- */
export function VocabularyRichness() {
  const [input, setInput] = useState('');
  const r = useMemo(() => {
    const words = wordsOf(input).map((w) => w.toLowerCase());
    const counts = freq(words);
    const hapax = counts.filter(([, c]) => c === 1).length;
    const avgLen = words.length ? words.reduce((a, w) => a + [...w].length, 0) / words.length : 0;
    const repeated = counts.filter(([, c]) => c > 1).sort((a, b) => b[1] - a[1]).slice(0, 5);
    return { total: words.length, unique: counts.length, hapax, avgLen, repeated };
  }, [input]);
  const output = !input ? '' : r.total === 0 ? 'No words found.' :
    `Total words: ${r.total}\nUnique words: ${r.unique}\nType–token ratio: ${pct(r.unique, r.total)}% (unique ÷ total)\n` +
    `Words used once (hapax): ${r.hapax} (${pct(r.hapax, r.unique)}% of unique)\nAverage word length: ${r.avgLen.toFixed(2)} letters\n` +
    (r.repeated.length ? `\nMost repeated:\n${r.repeated.map(([w, c]) => `${w} — ${c}×`).join('\n')}` : '');
  return (
    <TextIO input={input} onInput={setInput} output={output}
      sample="the cat sat on the mat the cat ran"
      outputLabel="Vocabulary analysis" downloadName="vocabulary.txt"
      options={<p className="text-sm opacity-60">Type–token ratio falls naturally as a text gets longer, so only compare texts of similar length. Case is ignored.</p>}
    />
  );
}

/* ---------------- 15. Passive voice detector (heuristic) ---------------- */
const BE_VERBS = new Set(['am', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'get', 'gets', 'got']);
const IRREGULAR_PARTICIPLES = new Set(['written', 'taken', 'given', 'made', 'done', 'seen', 'known', 'shown', 'built', 'sent', 'told', 'found', 'brought', 'thought', 'taught', 'caught', 'sold', 'bought', 'chosen', 'broken', 'spoken', 'forgotten', 'hidden', 'driven', 'eaten', 'beaten', 'born', 'held', 'kept', 'left', 'lost', 'paid', 'read', 'said', 'set', 'put', 'cut', 'hit', 'won', 'drawn', 'grown', 'thrown', 'worn', 'begun', 'drunk', 'sung', 'understood', 'overcome', 'run', 'come', 'become']);
export function passiveSentences(text: string): { sentence: string; match: string }[] {
  const found: { sentence: string; match: string }[] = [];
  for (const sentence of sentencesOf(text)) {
    const words = wordsOf(sentence).map((w) => w.toLowerCase());
    for (let i = 0; i < words.length; i++) {
      if (!BE_VERBS.has(words[i])) continue;
      let j = i + 1;
      // skip up to two adverbs / negations: "was quickly written", "was not seen"
      while (j < words.length && j <= i + 2 && (words[j].endsWith('ly') || ['not', 'never', 'already', 'just', 'also'].includes(words[j]))) j++;
      const w = words[j];
      if (w && (IRREGULAR_PARTICIPLES.has(w) || (/ed$/.test(w) && w.length > 3))) {
        found.push({ sentence, match: words.slice(i, j + 1).join(' ') });
        break;
      }
    }
  }
  return found;
}
export function PassiveVoice() {
  const [input, setInput] = useState('');
  const { output, found, total } = useMemo(() => {
    const total = sentencesOf(input).length;
    const found = passiveSentences(input);
    const output = !input ? '' :
      `Passive sentences: ${found.length} of ${total} (${pct(found.length, total)}%)\n` +
      (found.length
        ? '\n' + found.map((f, i) => `${i + 1}. [${f.match}] ${f.sentence}`).join('\n')
        : '\nNo passive patterns found.');
    return { output, found, total };
  }, [input]);
  return (
    <TextIO input={input} onInput={setInput} output={output}
      sample="The report was written by Ana. She published it quickly. The window was broken."
      outputLabel="Passive voice report" downloadName="passive-voice.txt"
      stats={input ? `${found.length}/${total} sentences flagged` : undefined}
      options={<p className="text-sm opacity-60"><strong>Heuristic, not proof:</strong> flags “be/get verb + past participle” patterns (was written, were broken). Some flags are adjectives (“was tired”) and some passive forms are missed — use it as a prompt to re-read, not a grammar verdict.</p>}
    />
  );
}

/* ---------------- 16. Adverb counter (heuristic) ---------------- */
const LY_EXCEPTIONS = new Set(['family', 'friendly', 'lovely', 'silly', 'ugly', 'lonely', 'lively', 'likely', 'unlikely', 'daily', 'weekly', 'monthly', 'yearly', 'early', 'only', 'apply', 'supply', 'reply', 'imply', 'multiply', 'assembly', 'belly', 'jelly', 'holy', 'july', 'italy', 'butterfly', 'dragonfly', 'firefly', 'ally', 'rally', 'tally', 'bully', 'folly', 'gully', 'sally']);
const COMMON_ADVERBS = new Set(['very', 'quite', 'rather', 'just', 'already', 'still', 'also', 'often', 'always', 'never', 'sometimes', 'usually', 'rarely', 'seldom', 'soon', 'now', 'then', 'here', 'there', 'today', 'tomorrow', 'yesterday', 'almost', 'nearly', 'really', 'actually', 'probably', 'maybe', 'perhaps', 'fast', 'hard', 'well', 'together', 'away', 'back', 'early', 'late', 'far', 'much', 'too', 'even', 'however', 'therefore']);
export function AdverbCounter() {
  const [input, setInput] = useState('');
  const r = useMemo(() => {
    const words = wordsOf(input).map((w) => w.toLowerCase());
    const adverbs = words.filter((w) =>
      COMMON_ADVERBS.has(w) || (w.endsWith('ly') && w.length > 3 && !LY_EXCEPTIONS.has(w)));
    return { total: words.length, adverbs, counts: freq(adverbs).sort((a, b) => b[1] - a[1]) };
  }, [input]);
  const output = !input ? '' :
    `Adverbs found: ${r.adverbs.length} of ${r.total} words (${pct(r.adverbs.length, r.total)}%)\n` +
    (r.counts.length ? '\n' + r.counts.map(([w, c]) => `${w} — ${c}×`).join('\n') : '\nNone found.');
  return (
    <TextIO input={input} onInput={setInput} output={output}
      sample="She quickly and carefully finished very early. The friendly cat ran fast."
      outputLabel="Adverb report" downloadName="adverbs.txt"
      options={<p className="text-sm opacity-60"><strong>Heuristic:</strong> counts “-ly” words (excluding friendly, family, lovely…) plus a list of common adverbs (very, often, fast…). Some words can be adjectives or adverbs depending on context.</p>}
    />
  );
}

/* ---------------- 17. Transition word checker ---------------- */
const TRANSITIONS: Record<string, string[]> = {
  Addition: ['in addition', 'additionally', 'furthermore', 'moreover', 'also', 'besides', 'as well as', 'another'],
  Contrast: ['however', 'although', 'even though', 'on the other hand', 'in contrast', 'nevertheless', 'nonetheless', 'despite', 'whereas', 'but'],
  'Cause & result': ['therefore', 'consequently', 'as a result', 'because', 'since', 'thus', 'hence', 'so that', 'due to'],
  Sequence: ['first', 'second', 'third', 'finally', 'next', 'then', 'afterwards', 'meanwhile', 'subsequently', 'before', 'after'],
  Example: ['for example', 'for instance', 'such as', 'specifically', 'in particular', 'namely'],
  Conclusion: ['in conclusion', 'to sum up', 'in summary', 'overall', 'ultimately', 'in short', 'all in all'],
};
export function TransitionChecker() {
  const [input, setInput] = useState('');
  const r = useMemo(() => {
    const lower = ` ${input.toLowerCase()} `;
    const totalWords = wordsOf(input).length;
    const perCat: { cat: string; found: [string, number][]; count: number }[] = [];
    let grand = 0;
    for (const [cat, phrases] of Object.entries(TRANSITIONS)) {
      const found: [string, number][] = [];
      for (const p of phrases) {
        const re = new RegExp(`(?<![\\p{L}])${p.replace(/ /g, '\\s+')}(?![\\p{L}])`, 'gu');
        const n = (lower.match(re) ?? []).length;
        if (n) found.push([p, n]);
      }
      const count = found.reduce((a, [, n]) => a + n, 0);
      grand += count;
      perCat.push({ cat, found, count });
    }
    return { perCat, grand, totalWords };
  }, [input]);
  const output = !input ? '' :
    `Transition words: ${r.grand} in ${r.totalWords} words (${r.totalWords ? (r.grand / r.totalWords * 100).toFixed(1) : '0.0'} per 100 words)\n\n` +
    r.perCat.map(({ cat, found, count }) =>
      `${cat}: ${count}${found.length ? ` — ${found.map(([p, n]) => `${p} (${n}×)`).join(', ')}` : ' — none'}`,
    ).join('\n');
  return (
    <TextIO input={input} onInput={setInput} output={output}
      sample="First, mix the flour. However, add water slowly. Therefore, the dough rises well. For example, warm rooms help it double."
      outputLabel="Transition report" downloadName="transitions.txt"
      options={<p className="text-sm opacity-60">List-based check across six categories (addition, contrast, cause &amp; result, sequence, example, conclusion). Common words like “but”, “then” and “after” are counted, so treat the total as a guide.</p>}
    />
  );
}

/* ---------------- 18. Headline analyzer ---------------- */
const POWER_WORDS = new Set(['free', 'proven', 'secret', 'ultimate', 'essential', 'powerful', 'amazing', 'incredible', 'effortless', 'instant', 'exclusive', 'guaranteed', 'breakthrough', 'revolutionary', 'stunning', 'brilliant', 'simple', 'easy', 'fast', 'best', 'top', 'new', 'save', 'boost', 'unlock', 'discover', 'master', 'complete', 'perfect', 'surprising', 'shocking', 'mistakes', 'avoid', 'never', 'always', 'every', 'anyone', 'beginners', 'step-by-step', 'checklist', 'guide', 'tips', 'tricks', 'hacks']);
const POSITIVE = new Set(['best', 'great', 'amazing', 'love', 'happy', 'win', 'success', 'beautiful', 'perfect', 'brilliant', 'easy', 'free', 'proven', 'powerful', 'stunning']);
const NEGATIVE = new Set(['worst', 'fail', 'failure', 'mistakes', 'avoid', 'never', 'stop', 'danger', 'risk', 'lose', 'bad', 'hate', 'terrible', 'shocking', 'warning']);
export function HeadlineAnalyzer() {
  const [input, setInput] = useState('');
  const output = useMemo(() => {
    const h = input.trim();
    if (!h) return '';
    const words = h.split(/\s+/).filter(Boolean);
    const lower = wordsOf(h).map((w) => w.toLowerCase());
    const power = [...new Set(lower.filter((w) => POWER_WORDS.has(w)))];
    const pos = lower.filter((w) => POSITIVE.has(w)).length;
    const neg = lower.filter((w) => NEGATIVE.has(w)).length;
    const hasNumber = /\d/.test(h);
    const isQuestion = /\?\s*$/.test(h) || /^(how|why|what|when|where|who|which|can|do|does|is|are)\b/i.test(h);
    const lenNote = h.length < 30 ? 'short — may be cut off from context in search results'
      : h.length <= 70 ? 'in the commonly cited 30–70 character sweet spot'
      : 'long — search engines may truncate it';
    const wordNote = words.length < 5 ? 'very short' : words.length <= 14 ? 'a typical headline length' : 'long for a headline';
    return [
      `Characters: ${h.length} (${lenNote})`,
      `Words: ${words.length} (${wordNote})`,
      `Contains a number: ${hasNumber ? 'yes' : 'no'} — numbered headlines often earn more clicks`,
      `Question format: ${isQuestion ? 'yes' : 'no'}`,
      `Power words (${power.length}): ${power.join(', ') || 'none found'}`,
      `Emotional tone (word-list heuristic): ${pos} positive, ${neg} negative — ${pos > neg ? 'leans positive' : neg > pos ? 'leans negative' : 'neutral'}`,
    ].join('\n');
  }, [input]);
  return (
    <TextIO input={input} onInput={setInput} output={output}
      sample="How to Save 10 Hours Every Week With These Proven Free Tools"
      inputLabel="Your headline" outputLabel="Headline analysis"
      downloadName="headline-analysis.txt"
      options={<p className="text-sm opacity-60">Checklist based on common editorial guidelines and word lists — a heuristic prompt for revising, not a predicted click-through score.</p>}
    />
  );
}

/* ---------------- 19. Meta description checker ---------------- */
const CTA_WORDS = ['learn', 'discover', 'try', 'get', 'start', 'explore', 'download', 'join', 'shop', 'book', 'see', 'find', 'create', 'build', 'save'];
export function MetaDescriptionChecker() {
  const [input, setInput] = useState('');
  const [title, setTitle] = useState('Mika Tools — Free Browser Tools');
  const [url, setUrl] = useState('https://kaziabirdev.github.io/Mika-Tools/');
  const [keyword, setKeyword] = useState('free tools');
  const output = useMemo(() => {
    const d = input.trim();
    if (!d) return '';
    const words = wordsOf(d).length;
    const lenNote = d.length < 120 ? 'short — you have room to add detail'
      : d.length <= 160 ? 'in the commonly cited 120–160 character range'
      : 'long — search engines will likely truncate it';
    const kw = keyword.trim().toLowerCase();
    const kwFound = kw ? d.toLowerCase().includes(kw) : null;
    const ctas = CTA_WORDS.filter((c) => new RegExp(`(?<![\\p{L}])${c}(?![\\p{L}])`, 'u').test(d.toLowerCase()));
    return [
      `Characters: ${d.length} (${lenNote})`,
      `Words: ${words}`,
      kw ? `Keyword “${keyword.trim()}”: ${kwFound ? 'present' : 'NOT found'}` : 'Keyword: none entered',
      `Call-to-action words: ${ctas.join(', ') || 'none — consider adding one (learn, try, get…)'}`,
      `Ends with punctuation: ${/[.!?]$/.test(d) ? 'yes' : 'no'}`,
    ].join('\n');
  }, [input, keyword]);
  return (
    <TextIO input={input} onInput={setInput} output={output}
      sample="Free tools that run 100% in your browser — no uploads, no sign-up. Try 500+ private utilities for text, images, PDFs and more today."
      inputLabel="Meta description" outputLabel="Description check"
      downloadName="meta-description-check.txt"
      options={
        <div className="grid gap-4 sm:grid-cols-3">
          {([['Page title', title, setTitle], ['Page URL', url, setUrl], ['Target keyword', keyword, setKeyword]] as const).map(([label, value, set]) => (
            <label key={label} className="block">
              <span className="label">{label}</span>
              <input aria-label={label} className="input w-full" value={value} onChange={(e) => set(e.target.value)} />
            </label>
          ))}
        </div>
      }
      below={input.trim() ? (
        <div className="panel">
          <p className="label">Search result preview (approximate)</p>
          <p className="truncate text-sm opacity-70">{url}</p>
          <p className="truncate text-xl text-blue-700 dark:text-blue-400">{title || 'Page title'}</p>
          <p className="max-w-xl text-sm opacity-80">{input.trim().length > 160 ? `${input.trim().slice(0, 157)}…` : input.trim()}</p>
        </div>
      ) : undefined}
    />
  );
}

/* ---------------- 20. Tweet / X length checker ---------------- */
export function tweetWeightedLength(text: string): { weighted: number; urls: number } {
  let urls = 0;
  const withoutUrls = text.replace(/https?:\/\/\S+|www\.\S+/gi, () => { urls++; return ''; });
  let weighted = urls * 23;
  for (const ch of withoutUrls) {
    const cp = ch.codePointAt(0) ?? 0;
    const weight1 = cp <= 4351 || (cp >= 8192 && cp <= 8205) || (cp >= 8208 && cp <= 8223) || (cp >= 8242 && cp <= 8247);
    weighted += weight1 ? 1 : 2;
  }
  return { weighted, urls };
}
export function TweetLengthChecker() {
  const [input, setInput] = useState('');
  const { weighted, urls } = useMemo(() => tweetWeightedLength(input), [input]);
  const remaining = 280 - weighted;
  const output = !input ? '' :
    `Weighted length: ${weighted} / 280\nRemaining: ${remaining}\nStatus: ${remaining >= 0 ? 'Fits in one post' : `Too long by ${-remaining}`}\nURLs: ${urls} (counted as 23 characters each)`;
  return (
    <TextIO input={input} onInput={setInput} output={output}
      sample="Hello Mika Tools! https://example.com/a-very-long-url #tools"
      inputLabel="Your post" outputLabel="Length check" downloadName="tweet-length.txt"
      stats={input ? `${weighted}/280 · ${remaining} left` : undefined}
      options={<p className="text-sm opacity-60">Uses X/Twitter's published weighted counting: URLs count as 23 characters, and CJK characters and most emoji count double. Platform rules can change — this is a close check, not a guarantee.</p>}
      below={input ? (
        <div className="panel">
          <div className="h-3 overflow-hidden rounded-full bg-black/10 dark:bg-white/10" role="progressbar" aria-valuenow={Math.min(weighted, 280)} aria-valuemax={280} aria-label="Post length">
            <div className={`h-full rounded-full ${remaining < 0 ? 'bg-red-500' : remaining < 20 ? 'bg-amber-500' : 'bg-emerald-500'}`}
              style={{ width: `${Math.min(100, (weighted / 280) * 100)}%` }} />
          </div>
          <div className="mt-3 grid grid-cols-3 gap-3">
            <Stat label="Weighted" value={String(weighted)} />
            <Stat label="Remaining" value={String(remaining)} />
            <Stat label="URLs" value={String(urls)} />
          </div>
        </div>
      ) : undefined}
    />
  );
}
