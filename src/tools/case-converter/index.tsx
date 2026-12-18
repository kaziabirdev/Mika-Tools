import { useMemo, useState } from 'react';
import { ArrowLeftRight, Eraser, Sparkles } from 'lucide-react';
import { CopyButton, DownloadButton } from '../../components/ui/primitives';
import { downloadText } from '../../lib/utils';

type StyleId =
  | 'upper' | 'lower' | 'title' | 'sentence' | 'camel' | 'pascal'
  | 'snake' | 'kebab' | 'constant' | 'alternating' | 'inverse';

const STYLES: { id: StyleId; label: string; example: string }[] = [
  { id: 'upper', label: 'UPPERCASE', example: 'HELLO WORLD' },
  { id: 'lower', label: 'lowercase', example: 'hello world' },
  { id: 'title', label: 'Title Case', example: 'Hello World' },
  { id: 'sentence', label: 'Sentence case', example: 'Hello world.' },
  { id: 'camel', label: 'camelCase', example: 'helloWorld' },
  { id: 'pascal', label: 'PascalCase', example: 'HelloWorld' },
  { id: 'snake', label: 'snake_case', example: 'hello_world' },
  { id: 'kebab', label: 'kebab-case', example: 'hello-world' },
  { id: 'constant', label: 'CONSTANT_CASE', example: 'HELLO_WORLD' },
  { id: 'alternating', label: 'aLtErNaTiNg', example: 'hElLo WoRlD' },
  { id: 'inverse', label: 'iNVERSE cASE', example: 'hELLO wORLD' },
];

const SAMPLE =
  'the QuickBrown_fox jumps-over the LAZY dog. Pack my box with five dozen liquor jugs!\nXMLHttpRequest and user_profile-settings are handled too.';

/**
 * Split a chunk of text into words. Handles camelCase / PascalCase humps,
 * acronyms (XMLHttp -> XML, Http), snake_case, kebab-case, runs of spaces
 * and any other punctuation, with full Unicode letter support.
 */
export function splitWords(chunk: string): string[] {
  const spaced = chunk
    // don't -> dont (apostrophe inside a word is not a separator)
    .replace(/(\p{L})['’](\p{L})/gu, '$1$2')
    // lower/digit followed by upper: helloWorld, version2Beta
    .replace(/([\p{Ll}\p{N}])([\p{Lu}])/gu, '$1 $2')
    // acronym followed by a normal word: XMLHttp -> XML Http
    .replace(/([\p{Lu}]+)([\p{Lu}][\p{Ll}])/gu, '$1 $2')
    // everything that is not a letter or number is a separator
    .replace(/[^\p{L}\p{N}]+/gu, ' ');
  return spaced.split(' ').filter(Boolean);
}

function capitalize(word: string): string {
  const chars = [...word.toLowerCase()];
  if (chars.length === 0) return word;
  chars[0] = chars[0].toUpperCase();
  return chars.join('');
}

/** Apply a word-joining style line by line so line breaks are preserved. */
function perLine(text: string, fn: (words: string[]) => string): string {
  return text
    .split('\n')
    .map((line) => fn(splitWords(line)))
    .join('\n');
}

function sentenceCase(text: string): string {
  return text
    .split('\n')
    .map((line) => {
      // Keep sentence-ending punctuation, rebuild each sentence from words.
      const parts = line.split(/([.!?…]+)/);
      let out = '';
      for (let i = 0; i < parts.length; i += 2) {
        const words = splitWords(parts[i]).map((w) => w.toLowerCase());
        if (words.length > 0) words[0] = capitalize(words[0]);
        const sentence = words.join(' ');
        const punct = parts[i + 1] ?? '';
        if (sentence) out += (out ? ' ' : '') + sentence + punct;
        else if (punct && out) out += punct;
      }
      return out;
    })
    .join('\n');
}

function alternatingCase(text: string): string {
  let upper = false;
  return [...text]
    .map((ch) => {
      if (!/\p{L}/u.test(ch)) return ch;
      const result = upper ? ch.toUpperCase() : ch.toLowerCase();
      upper = !upper;
      return result;
    })
    .join('');
}

function inverseCase(text: string): string {
  return [...text]
    .map((ch) => {
      const lower = ch.toLowerCase();
      const upper = ch.toUpperCase();
      if (ch === lower && ch !== upper) return upper;
      if (ch === upper && ch !== lower) return lower;
      return ch;
    })
    .join('');
}

export function convertCase(text: string, style: StyleId): string {
  if (!text) return '';
  switch (style) {
    case 'upper': return text.toUpperCase();
    case 'lower': return text.toLowerCase();
    case 'title': return perLine(text, (w) => w.map(capitalize).join(' '));
    case 'sentence': return sentenceCase(text);
    case 'camel':
      return perLine(text, (w) =>
        w.map((word, i) => (i === 0 ? word.toLowerCase() : capitalize(word))).join(''));
    case 'pascal': return perLine(text, (w) => w.map(capitalize).join(''));
    case 'snake': return perLine(text, (w) => w.map((x) => x.toLowerCase()).join('_'));
    case 'kebab': return perLine(text, (w) => w.map((x) => x.toLowerCase()).join('-'));
    case 'constant': return perLine(text, (w) => w.map((x) => x.toUpperCase()).join('_'));
    case 'alternating': return alternatingCase(text);
    case 'inverse': return inverseCase(text);
  }
}

export default function CaseConverter() {
  const [input, setInput] = useState('');
  const [style, setStyle] = useState<StyleId>('title');

  const output = useMemo(() => convertCase(input, style), [input, style]);
  const allStyles = useMemo(
    () => (input ? STYLES.map((s) => ({ ...s, value: convertCase(input, s.id) })) : []),
    [input],
  );
  const wordCount = useMemo(
    () => input.split('\n').reduce((n, line) => n + splitWords(line).length, 0),
    [input],
  );
  const activeLabel = STYLES.find((s) => s.id === style)?.label ?? '';

  return (
    <div className="space-y-5">
      <div className="panel">
        <span className="label">Case style</span>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Case style">
          {STYLES.map((s) => (
            <button
              key={s.id}
              type="button"
              title={s.example}
              aria-pressed={style === s.id}
              onClick={() => setStyle(s.id)}
              className={`chip ${style === s.id ? 'chip-active' : ''}`}
            >
              {s.label}
            </button>
          ))}
        </div>
        <p className="mt-3 text-sm opacity-60">
          Identifier styles split camelCase, snake_case, kebab-case and extra spaces into
          words first — Unicode letters are fully supported. Conversion is live and happens
          entirely in your browser.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="panel">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="case-input" className="label !mb-0">Your text</label>
            <span className="text-xs opacity-60">
              {wordCount.toLocaleString()} words · {[...input].length.toLocaleString()} characters
            </span>
          </div>
          <textarea
            id="case-input"
            className="input min-h-56 resize-y"
            placeholder="Type or paste text here — e.g. helloWorld, HELLO_WORLD or hello-world…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className="btn-secondary" onClick={() => setInput(SAMPLE)}>
              <Sparkles className="h-4 w-4" /> Load Sample
            </button>
            <button
              type="button"
              className="btn-secondary"
              disabled={!input}
              onClick={() => setInput('')}
            >
              <Eraser className="h-4 w-4" /> Clear
            </button>
          </div>
        </div>

        <div className="panel">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="case-output" className="label !mb-0">{activeLabel} result</label>
            <span className="text-xs opacity-60">
              {[...output].length.toLocaleString()} characters
            </span>
          </div>
          <textarea
            id="case-output"
            className="input min-h-56 resize-y"
            placeholder="Converted text will appear here…"
            value={output}
            readOnly
          />
          <div className="mt-3 flex flex-wrap gap-2">
            <CopyButton text={output} label="Copy output" />
            <DownloadButton
              label="Download .txt"
              disabled={!output}
              onClick={() => downloadText(output, `case-converted-${style}.txt`)}
            />
            <button
              type="button"
              className="btn-secondary"
              disabled={!output}
              title="Replace the input with this result so you can convert it again"
              onClick={() => setInput(output)}
            >
              <ArrowLeftRight className="h-4 w-4" /> Use as input
            </button>
          </div>
        </div>
      </div>

      {input && (
        <div className="panel">
          <span className="label">All styles at a glance</span>
          <ul className="divide-y divide-neutral-200 dark:divide-neutral-800">
            {allStyles.map((s) => (
              <li key={s.id} className="flex items-center gap-3 py-2.5">
                <button
                  type="button"
                  onClick={() => setStyle(s.id)}
                  className={`w-36 shrink-0 text-left text-sm font-semibold hover:text-violet-600 dark:hover:text-violet-300 ${
                    style === s.id ? 'text-violet-600 dark:text-violet-300' : ''
                  }`}
                >
                  {s.label}
                </button>
                <span className="min-w-0 flex-1 truncate font-mono text-sm opacity-80" title={s.value}>
                  {s.value.replace(/\n/g, ' ⏎ ')}
                </span>
                <CopyButton text={s.value} label="Copy" className="!px-3 !py-1.5" />
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
