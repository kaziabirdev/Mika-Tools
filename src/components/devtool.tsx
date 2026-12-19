import type { ReactNode } from 'react';
import { AlertTriangle } from 'lucide-react';
import { CopyButton, DownloadButton } from './ui/primitives';
import { downloadText } from '../lib/utils';

export function ErrorBox({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="flex items-start gap-2 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> {message}
    </p>
  );
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <div>
      <span className="label">{label}</span>
      {children}
      {hint && <p className="mt-1 text-xs opacity-60">{hint}</p>}
    </div>
  );
}

export function Stat({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="rounded-xl bg-neutral-100 px-4 py-3 dark:bg-neutral-800/60">
      <div className="text-xs font-medium uppercase tracking-wide opacity-60">{label}</div>
      <div className="mt-1 break-all font-mono text-sm font-semibold">{value}</div>
    </div>
  );
}

export function OutputPanel({ label, value, downloadName, placeholder = 'Result will appear here…' }: {
  label: string; value: string; downloadName: string; placeholder?: string;
}) {
  return (
    <div className="panel">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <span className="label !mb-0">{label}</span>
        <span className="text-xs opacity-60">{value.length.toLocaleString()} characters</span>
      </div>
      <textarea aria-label={label} readOnly className="input min-h-56 resize-y font-mono text-sm" value={value} placeholder={placeholder} />
      <div className="mt-3 flex flex-wrap gap-2">
        <CopyButton text={value} />
        <DownloadButton disabled={!value} onClick={() => downloadText(value, downloadName)} />
      </div>
    </div>
  );
}

export const savings = (before: number, after: number) =>
  before > 0 ? `${before.toLocaleString()} → ${after.toLocaleString()} chars (${Math.max(0, ((before - after) / before) * 100).toFixed(1)}% smaller)` : '';
