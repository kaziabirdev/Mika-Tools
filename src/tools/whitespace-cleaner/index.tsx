import { useMemo, useState } from 'react';
import {
  ArrowDownAZ, ArrowLeftRight, ArrowUpZA, Eraser, RefreshCw, Sparkles, WandSparkles,
} from 'lucide-react';
import { CopyButton, DownloadButton } from '../../components/ui/primitives';
import { downloadText } from '../../lib/utils';

const SAMPLE = `   The   quick brown fox
jumps   over    the lazy dog.

   
banana
Apple
cherry
banana

   Extra   spaces   everywhere   here   
Apple
zebra
cherry
   
Trailing spaces and blank lines above.   `;

interface Options {
  extraSpaces: boolean;
  blankLines: boolean;
  duplicateLines: boolean;
  removeLineBreaks: boolean;
  trimLines: boolean;
  sortAsc: boolean;
  sortDesc: boolean;
  trimWhole: boolean;
}

const DEFAULTS: Options = {
  extraSpaces: true,
  blankLines: true,
  duplicateLines: false,
  removeLineBreaks: false,
  trimLines: true,
  sortAsc: false,
  sortDesc: false,
  trimWhole: true,
};

const TOGGLES: {
  id: keyof Options;
  label: string;
  description: string;
}[] = [
  {
    id: 'extraSpaces',
    label: 'Remove extra spaces',
    description: 'Collapse runs of spaces and tabs (including non-breaking spaces) into one.',
  },
  {
    id: 'blankLines',
    label: 'Remove blank lines',
    description: 'Delete empty lines and lines that contain only whitespace.',
  },
  {
    id: 'duplicateLines',
    label: 'Remove duplicate lines',
    description: 'Keep only the first copy of each line (exact match).',
  },
  {
    id: 'removeLineBreaks',
    label: 'Remove all line breaks',
    description: 'Join every line into a single paragraph, separated by spaces.',
  },
  {
    id: 'trimLines',
    label: 'Trim each line',
    description: 'Strip leading and trailing whitespace from every line.',
  },
  {
    id: 'sortAsc',
    label: 'Sort lines A → Z',
    description: 'Alphabetical order, numbers sorted naturally (2 before 10).',
  },
  {
    id: 'sortDesc',
    label: 'Sort lines Z → A',
    description: 'Reverse alphabetical order, numbers sorted naturally.',
  },
  {
    id: 'trimWhole',
    label: 'Trim start & end of text',
    description: 'Remove leading and trailing whitespace from the whole text.',
  },
];

export function cleanWhitespace(text: string, opts: Options): string {
  if (!text) return '';
  // Normalise Windows / old-Mac line endings first.
  let lines = text.replace(/\r\n?/g, '\n').split('\n');

  if (opts.trimLines) lines = lines.map((l) => l.trim());

  if (opts.extraSpaces) {
    lines = lines.map((l) =>
      l
        .replace(/[\u00a0\u2000-\u200a\u202f\u205f\u3000]/g, ' ')
        .replace(/[ \t]+/g, ' '),
    );
  }

  if (opts.blankLines) lines = lines.filter((l) => l.trim() !== '');

  if (opts.duplicateLines) {
    const seen = new Set<string>();
    lines = lines.filter((l) => {
      if (seen.has(l)) return false;
      seen.add(l);
      return true;
    });
  }

  if (opts.sortAsc || opts.sortDesc) {
    const direction = opts.sortAsc ? 1 : -1;
    lines = [...lines].sort(
      (a, b) => direction * a.localeCompare(b, undefined, { numeric: true }),
    );
  }

  let out = opts.removeLineBreaks ? lines.join(' ') : lines.join('\n');
  if (opts.removeLineBreaks && opts.extraSpaces) out = out.replace(/[ \t]+/g, ' ');
  if (opts.trimWhole) out = out.trim();
  return out;
}

function countLines(text: string): number {
  return text === '' ? 0 : text.split('\n').length;
}

export default function WhitespaceCleaner() {
  const [input, setInput] = useState('');
  const [opts, setOpts] = useState<Options>(DEFAULTS);

  const output = useMemo(() => cleanWhitespace(input, opts), [input, opts]);

  const charsBefore = [...input].length;
  const charsAfter = [...output].length;
  const charsSaved = charsBefore - charsAfter;
  const savedPct = charsBefore ? (charsSaved / charsBefore) * 100 : 0;

  const toggle = (id: keyof Options) =>
    setOpts((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      // The two sort directions are mutually exclusive.
      if (id === 'sortAsc' && next.sortAsc) next.sortDesc = false;
      if (id === 'sortDesc' && next.sortDesc) next.sortAsc = false;
      return next;
    });

  const anyOptionOn = Object.values(opts).some(Boolean);

  return (
    <div className="space-y-5">
      <div className="panel">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="label !mb-0">
            <WandSparkles className="mr-1 inline h-4 w-4" /> Cleaning options
          </span>
          <button
            type="button"
            className="btn-secondary !px-3 !py-1.5"
            onClick={() => setOpts(DEFAULTS)}
          >
            <RefreshCw className="h-3.5 w-3.5" /> Reset options
          </button>
        </div>
        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
          {TOGGLES.map((t) => {
            const on = opts[t.id];
            return (
              <label
                key={t.id}
                className={`flex cursor-pointer items-start gap-2.5 rounded-xl border px-3.5 py-3 transition ${
                  on
                    ? 'border-violet-400 bg-violet-500/10 dark:border-violet-500/60'
                    : 'border-neutral-200 hover:border-violet-300 dark:border-neutral-800 dark:hover:border-violet-700'
                }`}
              >
                <input
                  type="checkbox"
                  className="mt-0.5 h-4 w-4 shrink-0 accent-violet-600"
                  checked={on}
                  onChange={() => toggle(t.id)}
                />
                <span>
                  <span className="flex items-center gap-1.5 text-sm font-semibold">
                    {t.id === 'sortAsc' && <ArrowDownAZ className="h-4 w-4 text-violet-500" />}
                    {t.id === 'sortDesc' && <ArrowUpZA className="h-4 w-4 text-violet-500" />}
                    {t.label}
                  </span>
                  <span className="mt-0.5 block text-xs leading-relaxed opacity-60">
                    {t.description}
                  </span>
                </span>
              </label>
            );
          })}
        </div>
        {!anyOptionOn && input && (
          <p className="mt-3 text-sm text-amber-600 dark:text-amber-400">
            All options are off, so the output is identical to the input. Turn at least one
            on to clean your text.
          </p>
        )}
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="panel">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="ws-input" className="label !mb-0">Messy text</label>
            <span className="text-xs opacity-60">
              {countLines(input).toLocaleString()} lines · {charsBefore.toLocaleString()} characters
            </span>
          </div>
          <textarea
            id="ws-input"
            className="input min-h-72 resize-y font-mono !text-[13px]"
            placeholder="Paste text with extra spaces, blank lines or duplicates here…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            spellCheck={false}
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
            <label htmlFor="ws-output" className="label !mb-0">Cleaned text</label>
            <span className="text-xs opacity-60">
              {countLines(output).toLocaleString()} lines · {charsAfter.toLocaleString()} characters
            </span>
          </div>
          <textarea
            id="ws-output"
            className="input min-h-72 resize-y font-mono !text-[13px]"
            placeholder="Cleaned text will appear here, live…"
            value={output}
            readOnly
            spellCheck={false}
          />
          <div className="mt-3 flex flex-wrap gap-2">
            <CopyButton text={output} label="Copy output" />
            <DownloadButton
              label="Download .txt"
              disabled={!output}
              onClick={() => downloadText(output, 'cleaned-text.txt')}
            />
            <button
              type="button"
              className="btn-secondary"
              disabled={!output}
              title="Replace the input with this result so you can clean it further"
              onClick={() => setInput(output)}
            >
              <ArrowLeftRight className="h-4 w-4" /> Use as input
            </button>
          </div>
        </div>
      </div>

      <div className="panel">
        <span className="label">Before → after</span>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            {
              label: 'Lines',
              value: `${countLines(input).toLocaleString()} → ${countLines(output).toLocaleString()}`,
            },
            {
              label: 'Characters',
              value: `${charsBefore.toLocaleString()} → ${charsAfter.toLocaleString()}`,
            },
            {
              label: 'Characters saved',
              value: input
                ? `${charsSaved > 0 ? '−' : charsSaved < 0 ? '+' : ''}${Math.abs(charsSaved).toLocaleString()}`
                : '0',
            },
            {
              label: 'Size change',
              value: input ? `${savedPct > 0 ? '−' : savedPct < 0 ? '+' : ''}${Math.abs(savedPct).toFixed(1)}%` : '0%',
            },
          ].map((s) => (
            <div
              key={s.label}
              className="rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3 dark:border-neutral-800 dark:bg-neutral-800/50"
            >
              <div className="text-xl font-bold tabular-nums">{s.value}</div>
              <div className="text-xs font-semibold uppercase tracking-wide opacity-60">
                {s.label}
              </div>
            </div>
          ))}
        </div>
        {input && output === input && anyOptionOn && (
          <p className="mt-3 text-sm opacity-60">
            Your text is already clean for the selected options — nothing changed.
          </p>
        )}
      </div>
    </div>
  );
}
