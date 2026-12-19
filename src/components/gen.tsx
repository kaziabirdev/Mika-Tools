import { RefreshCw } from 'lucide-react';
import { CopyButton, DownloadButton } from './ui/primitives';
import { downloadText } from '../lib/utils';

/** Cryptographically secure random integer in [min, max] (rejection sampling). */
export function randInt(min: number, max: number): number {
  const range = max - min + 1;
  if (range <= 0) return min;
  const limit = Math.floor(0x100000000 / range) * range;
  const buf = new Uint32Array(1);
  let x: number;
  do { crypto.getRandomValues(buf); x = buf[0]; } while (x >= limit);
  return min + (x % range);
}
export const pick = <T,>(arr: readonly T[]): T => arr[randInt(0, arr.length - 1)];
export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = randInt(0, i); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export function GenerateButton({ onClick, label = 'Generate' }: { onClick: () => void; label?: string }) {
  return (
    <button type="button" onClick={onClick} className="btn-primary inline-flex items-center gap-2">
      <RefreshCw className="h-4 w-4" /> {label}
    </button>
  );
}
export function ResultList({ items, downloadName, mono = false }: { items: string[]; downloadName: string; mono?: boolean }) {
  if (!items.length) return null;
  const text = items.join('\n');
  return (
    <div className="panel space-y-4">
      <div className="flex flex-wrap gap-2" aria-label="Generated results">
        {items.map((it, i) => (
          <span key={i} className={`rounded-lg bg-neutral-100 px-3 py-1.5 text-sm font-medium dark:bg-neutral-800/70 ${mono ? 'font-mono' : ''}`}>{it}</span>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <CopyButton text={text} label="Copy all" />
        <DownloadButton onClick={() => downloadText(text, downloadName)} label="Download .txt" />
      </div>
    </div>
  );
}
