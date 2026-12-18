import { useMemo, useState } from 'react';
import { diffLines, diffWordsWithSpace, type Change } from 'diff';
import {
  AlertTriangle, ArrowLeftRight, CheckCircle2, Columns2, Eraser, GitCompareArrows,
  Rows3, Sparkles,
} from 'lucide-react';
import { CopyButton, DownloadButton } from '../../components/ui/primitives';
import { downloadText } from '../../lib/utils';

const MAX_LINES = 5000;
const MAX_RENDERED_ROWS = 3000;

const SAMPLE_ORIGINAL = `Mika Tools — Release Notes
Version 1.0

Features:
- Case converter with 10 styles
- Word counter with reading time
- Image compressor

Known issues:
- Slow on very large files
- Dark mode flickers on load

Thanks for using Mika Tools!`;

const SAMPLE_MODIFIED = `Mika Tools — Release Notes
Version 1.1

Features:
- Case converter with 11 styles
- Word counter with reading and speaking time
- Image compressor
- Diff checker with side-by-side view

Fixed:
- Dark mode no longer flickers on load

Thanks for using Mika Tools — tell your friends!`;

type RowType = 'context' | 'added' | 'removed';
interface Segment { text: string; changed: boolean }
interface Row {
  type: RowType;
  text: string;
  oldNo?: number;
  newNo?: number;
  segments?: Segment[];
}
interface AlignedRow { left?: Row; right?: Row }

function countLines(text: string): number {
  return text === '' ? 0 : text.split('\n').length;
}

/** Split a diff part's value into lines (a trailing newline is a terminator, not a line). */
function partLines(value: string): string[] {
  if (value === '') return [];
  const trimmed = value.endsWith('\n') ? value.slice(0, -1) : value;
  return trimmed.split('\n');
}

function countWords(text: string): number {
  return (text.match(/[\p{L}\p{N}]+/gu) ?? []).length;
}

/** Word-level segments for a paired removed/added line, so changed words stand out. */
function wordSegments(oldLine: string, newLine: string): { removed: Segment[]; added: Segment[] } {
  const parts = diffWordsWithSpace(oldLine, newLine);
  return {
    removed: parts
      .filter((p) => !p.added)
      .map((p) => ({ text: p.value, changed: Boolean(p.removed) })),
    added: parts
      .filter((p) => !p.removed)
      .map((p) => ({ text: p.value, changed: Boolean(p.added) })),
  };
}

interface DiffResult {
  rows: Row[];
  aligned: AlignedRow[];
  addedLines: number;
  removedLines: number;
  unchangedLines: number;
  addedWords: number;
  removedWords: number;
  identical: boolean;
}

function buildDiff(original: string, modified: string, ignoreWhitespace: boolean): DiffResult {
  // diffLines' own ignoreWhitespace only trims line ends, so normalise spacing
  // ourselves: lines differing only in whitespace then compare as identical.
  const normalize = (t: string) =>
    t
      .split('\n')
      .map((l) => l.trim().replace(/[ \t]+/g, ' '))
      .join('\n');
  const oldText = ignoreWhitespace ? normalize(original) : original;
  const newText = ignoreWhitespace ? normalize(modified) : modified;
  const parts: Change[] = diffLines(oldText, newText);
  const rows: Row[] = [];
  const aligned: AlignedRow[] = [];
  let oldNo = 0;
  let newNo = 0;
  let addedLines = 0;
  let removedLines = 0;
  let unchangedLines = 0;

  const pushPair = (left?: Row, right?: Row) => {
    if (left) rows.push(left);
    if (right) rows.push(right);
    aligned.push({ left, right });
  };

  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    const lines = partLines(part.value);

    if (!part.added && !part.removed) {
      for (const text of lines) {
        oldNo += 1;
        newNo += 1;
        unchangedLines += 1;
        const row: Row = { type: 'context', text, oldNo, newNo };
        rows.push(row);
        aligned.push({ left: row, right: row });
      }
      continue;
    }

    if (part.removed && parts[i + 1]?.added) {
      // A changed block: pair lines up so words can be highlighted per line.
      const addedPartLines = partLines(parts[i + 1].value);
      const pairs = Math.max(lines.length, addedPartLines.length);
      for (let j = 0; j < pairs; j++) {
        let left: Row | undefined;
        let right: Row | undefined;
        const segments =
          j < lines.length && j < addedPartLines.length
            ? wordSegments(lines[j], addedPartLines[j])
            : undefined;
        if (j < lines.length) {
          oldNo += 1;
          removedLines += 1;
          left = { type: 'removed', text: lines[j], oldNo, segments: segments?.removed };
        }
        if (j < addedPartLines.length) {
          newNo += 1;
          addedLines += 1;
          right = { type: 'added', text: addedPartLines[j], newNo, segments: segments?.added };
        }
        // Unified view reads removals first, then additions (handled by caller order below).
        aligned.push({ left, right });
        if (left) rows.push(left);
      }
      // Append this block's added rows after its removed rows in unified order.
      const blockAdded: Row[] = [];
      for (let j = 0; j < pairs; j++) {
        const entry = aligned[aligned.length - pairs + j];
        if (entry.right) blockAdded.push(entry.right);
      }
      rows.push(...blockAdded);
      i += 1; // consume the added part
      continue;
    }

    for (const text of lines) {
      if (part.removed) {
        oldNo += 1;
        removedLines += 1;
        pushPair({ type: 'removed', text, oldNo }, undefined);
      } else {
        newNo += 1;
        addedLines += 1;
        pushPair(undefined, { type: 'added', text, newNo });
      }
    }
  }

  let addedWords = 0;
  let removedWords = 0;
  for (const part of diffWordsWithSpace(original, modified)) {
    if (part.added) addedWords += countWords(part.value);
    else if (part.removed) removedWords += countWords(part.value);
  }

  return {
    rows,
    aligned,
    addedLines,
    removedLines,
    unchangedLines,
    addedWords,
    removedWords,
    identical: addedLines === 0 && removedLines === 0,
  };
}

function RowContent({ row }: { row: Row }) {
  if (!row.segments) return <>{row.text || ' '}</>;
  return (
    <>
      {row.segments.map((seg, i) =>
        seg.changed ? (
          <span
            key={i}
            className={`rounded-sm ${
              row.type === 'added'
                ? 'bg-emerald-500/35 dark:bg-emerald-400/30'
                : 'bg-red-500/35 dark:bg-red-400/30'
            }`}
          >
            {seg.text}
          </span>
        ) : (
          <span key={i}>{seg.text}</span>
        ),
      )}
      {row.text === '' ? ' ' : null}
    </>
  );
}

const rowBg: Record<RowType, string> = {
  context: '',
  added: 'bg-emerald-500/10 dark:bg-emerald-400/10',
  removed: 'bg-red-500/10 dark:bg-red-400/10',
};
const rowSign: Record<RowType, string> = { context: ' ', added: '+', removed: '−' };
const rowSignColor: Record<RowType, string> = {
  context: 'opacity-30',
  added: 'font-bold text-emerald-600 dark:text-emerald-400',
  removed: 'font-bold text-red-600 dark:text-red-400',
};

function SideCell({ row, side }: { row?: Row; side: 'left' | 'right' }) {
  if (!row) {
    return (
      <div
        aria-hidden
        className="min-w-0 bg-neutral-100/70 dark:bg-neutral-800/40"
        style={{
          backgroundImage:
            'repeating-linear-gradient(45deg, transparent, transparent 6px, rgba(128,128,128,0.08) 6px, rgba(128,128,128,0.08) 7px)',
        }}
      />
    );
  }
  const no = side === 'left' ? row.oldNo : row.newNo;
  return (
    <div className={`flex min-w-0 ${rowBg[row.type]}`}>
      <span className="w-11 shrink-0 select-none pr-2 text-right tabular-nums opacity-40">
        {no ?? ''}
      </span>
      <span className={`w-4 shrink-0 select-none text-center ${rowSignColor[row.type]}`}>
        {rowSign[row.type]}
      </span>
      <span className="min-w-0 flex-1 whitespace-pre-wrap break-words pr-2">
        <RowContent row={row} />
      </span>
    </div>
  );
}

export default function DiffChecker() {
  const [original, setOriginal] = useState('');
  const [modified, setModified] = useState('');
  const [view, setView] = useState<'side' | 'unified'>('side');
  const [ignoreWhitespace, setIgnoreWhitespace] = useState(false);

  const originalLines = countLines(original);
  const modifiedLines = countLines(modified);
  const overLimit = originalLines > MAX_LINES || modifiedLines > MAX_LINES;
  const bothEmpty = original === '' && modified === '';

  const result = useMemo(
    () => (bothEmpty || overLimit ? null : buildDiff(original, modified, ignoreWhitespace)),
    [original, modified, ignoreWhitespace, bothEmpty, overLimit],
  );

  const unifiedText = useMemo(() => {
    if (!result) return '';
    return result.rows
      .map((r) => `${r.type === 'added' ? '+' : r.type === 'removed' ? '-' : ' '} ${r.text}`)
      .join('\n');
  }, [result]);

  const loadSample = () => {
    setOriginal(SAMPLE_ORIGINAL);
    setModified(SAMPLE_MODIFIED);
  };
  const clearBoth = () => {
    setOriginal('');
    setModified('');
  };
  const swap = () => {
    setOriginal(modified);
    setModified(original);
  };

  const inputPanel = (
    id: string,
    label: string,
    value: string,
    setValue: (v: string) => void,
    lines: number,
  ) => (
    <div className="panel">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <label htmlFor={id} className="label !mb-0">{label}</label>
        <span className={`text-xs ${lines > MAX_LINES ? 'font-bold text-red-600 dark:text-red-400' : 'opacity-60'}`}>
          {lines.toLocaleString()} lines · {[...value].length.toLocaleString()} characters
        </span>
      </div>
      <textarea
        id={id}
        className="input min-h-56 resize-y font-mono !text-[13px]"
        placeholder={`Paste the ${label.toLowerCase()} text here…`}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        spellCheck={false}
      />
    </div>
  );

  return (
    <div className="space-y-5">
      <div className="panel">
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="btn-secondary" onClick={loadSample}>
            <Sparkles className="h-4 w-4" /> Load Sample
          </button>
          <button
            type="button"
            className="btn-secondary"
            disabled={bothEmpty}
            onClick={swap}
            title="Swap original and modified"
          >
            <ArrowLeftRight className="h-4 w-4" /> Swap
          </button>
          <button
            type="button"
            className="btn-secondary"
            disabled={bothEmpty}
            onClick={clearBoth}
          >
            <Eraser className="h-4 w-4" /> Clear both
          </button>
          <span className="mx-1 hidden h-6 w-px bg-neutral-200 dark:bg-neutral-700 sm:block" />
          <div className="flex flex-wrap gap-2" role="group" aria-label="Diff view">
            <button
              type="button"
              aria-pressed={view === 'side'}
              onClick={() => setView('side')}
              className={`chip ${view === 'side' ? 'chip-active' : ''}`}
            >
              <Columns2 className="h-4 w-4" /> Side by side
            </button>
            <button
              type="button"
              aria-pressed={view === 'unified'}
              onClick={() => setView('unified')}
              className={`chip ${view === 'unified' ? 'chip-active' : ''}`}
            >
              <Rows3 className="h-4 w-4" /> Unified
            </button>
          </div>
          <label className="ml-auto flex cursor-pointer items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              className="h-4 w-4 accent-violet-600"
              checked={ignoreWhitespace}
              onChange={(e) => setIgnoreWhitespace(e.target.checked)}
            />
            Ignore whitespace
          </label>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {inputPanel('diff-original', 'Original', original, setOriginal, originalLines)}
        {inputPanel('diff-modified', 'Modified', modified, setModified, modifiedLines)}
      </div>

      <div className="panel">
        <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="label !mb-0">
            <GitCompareArrows className="mr-1 inline h-4 w-4" /> Differences
          </span>
          {result && !result.identical && (
            <span className="flex flex-wrap items-center gap-x-3 text-sm tabular-nums">
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                +{result.addedLines.toLocaleString()} added
              </span>
              <span className="font-semibold text-red-600 dark:text-red-400">
                −{result.removedLines.toLocaleString()} removed
              </span>
              <span className="opacity-60">
                {result.unchangedLines.toLocaleString()} unchanged lines
              </span>
              <span className="opacity-60">
                words: <span className="text-emerald-600 dark:text-emerald-400">+{result.addedWords}</span>
                {' / '}
                <span className="text-red-600 dark:text-red-400">−{result.removedWords}</span>
              </span>
            </span>
          )}
          {result && !result.identical && (
            <span className="ml-auto flex gap-2">
              <CopyButton text={unifiedText} label="Copy diff" className="!px-3 !py-1.5" />
              <DownloadButton
                label="Download diff"
                className="!px-3 !py-1.5"
                onClick={() => downloadText(unifiedText, 'diff.txt')}
              />
            </span>
          )}
        </div>

        {bothEmpty && (
          <p className="py-8 text-center text-sm opacity-60">
            Paste two versions of a text above — or load the sample — and the differences
            will be highlighted here, line by line and word by word.
          </p>
        )}

        {overLimit && (
          <p className="flex items-start gap-2 rounded-xl bg-amber-500/10 px-4 py-3 text-sm text-amber-700 dark:text-amber-300" role="alert">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              One side has more than {MAX_LINES.toLocaleString()} lines
              (original: {originalLines.toLocaleString()}, modified:{' '}
              {modifiedLines.toLocaleString()}). Comparing texts that large can freeze
              your browser, so the diff is paused — trim the input to{' '}
              {MAX_LINES.toLocaleString()} lines per side or fewer to continue.
            </span>
          </p>
        )}

        {result?.identical && (
          <p className="flex items-center justify-center gap-2 py-8 text-center font-semibold text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-5 w-5" />
            No differences — the two texts are identical
            {ignoreWhitespace ? ' (ignoring whitespace)' : ''}.
          </p>
        )}

        {result && !result.identical && (
          <>
            {(original === '' || modified === '') && (
              <p className="mb-3 text-sm opacity-60">
                {original === ''
                  ? 'The original is empty, so every line counts as an addition.'
                  : 'The modified text is empty, so every line counts as a removal.'}
              </p>
            )}
            <div className="overflow-x-auto rounded-xl border border-neutral-200 dark:border-neutral-800">
              <div className="min-w-[560px] py-2 font-mono text-[13px] leading-6">
                {view === 'unified'
                  ? result.rows.slice(0, MAX_RENDERED_ROWS).map((row, i) => (
                      <div key={i} className={`flex ${rowBg[row.type]}`}>
                        <span className="w-11 shrink-0 select-none pr-2 text-right tabular-nums opacity-40">
                          {row.oldNo ?? ''}
                        </span>
                        <span className="w-11 shrink-0 select-none pr-2 text-right tabular-nums opacity-40">
                          {row.newNo ?? ''}
                        </span>
                        <span className={`w-4 shrink-0 select-none text-center ${rowSignColor[row.type]}`}>
                          {rowSign[row.type]}
                        </span>
                        <span className="min-w-0 flex-1 whitespace-pre-wrap break-words pr-2">
                          <RowContent row={row} />
                        </span>
                      </div>
                    ))
                  : result.aligned.slice(0, MAX_RENDERED_ROWS).map((pair, i) => (
                      <div
                        key={i}
                        className="grid grid-cols-2 divide-x divide-neutral-200 dark:divide-neutral-800"
                      >
                        <SideCell row={pair.left} side="left" />
                        <SideCell row={pair.right} side="right" />
                      </div>
                    ))}
              </div>
            </div>
            {(view === 'unified' ? result.rows.length : result.aligned.length) >
              MAX_RENDERED_ROWS && (
              <p className="mt-2 text-sm text-amber-600 dark:text-amber-400">
                Showing the first {MAX_RENDERED_ROWS.toLocaleString()} rows for performance —
                download the diff to see all of it.
              </p>
            )}
            <p className="mt-3 text-xs opacity-60">
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">Green</span>{' '}
              lines were added,{' '}
              <span className="font-semibold text-red-600 dark:text-red-400">red</span> lines
              were removed, and the darker highlights mark the exact words that changed
              inside edited lines.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
