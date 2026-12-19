import type { ReactNode } from 'react';
import { Eraser, Sparkles } from 'lucide-react';
import { CopyButton, DownloadButton } from './ui/primitives';
import { downloadText } from '../lib/utils';

/** Split into grapheme clusters (emoji / combining marks stay intact). */
export function graphemes(text: string): string[] {
  const Seg = (Intl as unknown as { Segmenter?: typeof Intl.Segmenter }).Segmenter;
  if (Seg) {
    const seg = new Seg(undefined, { granularity: 'grapheme' });
    return Array.from(seg.segment(text), (s) => s.segment);
  }
  return [...text];
}

export function Chips<T extends string>({
  label, value, options, onChange,
}: {
  label: string;
  value: T;
  options: { id: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div>
      <span className="label">{label}</span>
      <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            aria-pressed={value === o.id}
            onClick={() => onChange(o.id)}
            className={`chip ${value === o.id ? 'chip-active' : ''}`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Toggle({
  label, checked, onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm font-medium">
      <input
        type="checkbox"
        className="h-4 w-4 accent-violet-600"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      {label}
    </label>
  );
}

interface TextIOProps {
  input: string;
  onInput: (v: string) => void;
  output: string;
  sample: string;
  inputLabel?: string;
  outputLabel?: string;
  placeholder?: string;
  outputPlaceholder?: string;
  stats?: string;
  error?: string;
  downloadName?: string;
  mono?: boolean;
  options?: ReactNode;
  extraActions?: ReactNode;
  below?: ReactNode;
  hideInput?: boolean;
}

/** Shared two-panel text in/out layout used by the Batch 3 text tools. */
export function TextIO({
  input, onInput, output, sample,
  inputLabel = 'Your text', outputLabel = 'Result',
  placeholder = 'Type or paste text here…',
  outputPlaceholder = 'Result will appear here…',
  stats, error, downloadName = 'mika-tools-output.txt',
  mono = false, options, extraActions, below, hideInput = false,
}: TextIOProps) {
  const id = downloadName.replace(/[^a-z0-9]/gi, '-');
  return (
    <div className="space-y-5">
      {options && <div className="panel space-y-4">{options}</div>}
      <div className={`grid gap-5 ${hideInput ? '' : 'lg:grid-cols-2'}`}>
        {!hideInput && (<div className="panel">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <label htmlFor={`${id}-in`} className="label !mb-0">{inputLabel}</label>
            <span className="text-xs opacity-60">
              {graphemes(input).length.toLocaleString()} characters
            </span>
          </div>
          <textarea
            id={`${id}-in`}
            aria-label={inputLabel}
            className={`input min-h-56 resize-y ${mono ? 'font-mono' : ''}`}
            placeholder={placeholder}
            value={input}
            onChange={(e) => onInput(e.target.value)}
          />
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className="btn-secondary" onClick={() => onInput(sample)}>
              <Sparkles className="h-4 w-4" /> Load Sample
            </button>
            <button
              type="button"
              className="btn-secondary"
              disabled={!input}
              onClick={() => onInput('')}
            >
              <Eraser className="h-4 w-4" /> Clear
            </button>
          </div>
        </div>)}
        <div className="panel">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <label htmlFor={`${id}-out`} className="label !mb-0">{outputLabel}</label>
            <span className="text-xs opacity-60">
              {stats ?? `${graphemes(output).length.toLocaleString()} characters`}
            </span>
          </div>
          <textarea
            id={`${id}-out`}
            aria-label={outputLabel}
            className={`input min-h-56 resize-y ${mono ? 'font-mono' : ''}`}
            placeholder={outputPlaceholder}
            value={output}
            readOnly
          />
          {error && (
            <p role="alert" className="mt-3 rounded-xl bg-red-500/10 px-3.5 py-2.5 text-sm font-medium text-red-600 dark:text-red-400">
              {error}
            </p>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            <CopyButton text={output} label="Copy result" />
            <DownloadButton
              label="Download .txt"
              disabled={!output}
              onClick={() => downloadText(output, downloadName)}
            />
            {extraActions}
          </div>
        </div>
      </div>
      {below}
    </div>
  );
}
