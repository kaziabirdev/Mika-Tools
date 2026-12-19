import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { CopyButton, DownloadButton } from './ui/primitives';
import { downloadText } from '../lib/utils';
import { GenerateButton } from './gen';
import { NumField } from './calc';

/** Shared shell for Batch 14 list generators: controls + bulk count + regenerate + copy/download. */
export function GenShell({ controls, generate, label, downloadName, mono = false, rows = false, note, defaultCount = '10' }: {
  controls?: ReactNode;
  generate: (count: number) => string[];
  label: string;
  downloadName: string;
  mono?: boolean;
  rows?: boolean;
  note?: string;
  defaultCount?: string;
}) {
  const [count, setCount] = useState(defaultCount);
  const [items, setItems] = useState<string[]>([]);
  const genRef = useRef(generate);
  genRef.current = generate;
  const gen = useCallback(() => {
    const n = Math.min(100, Math.max(1, parseInt(count) || 10));
    setItems(genRef.current(n));
  }, [count]);
  useEffect(() => { gen(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const text = items.join('\n');
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        {controls}
        <div className="flex flex-wrap items-end gap-4">
          <div className="w-32"><NumField label="How many" value={count} onChange={setCount} min="1" step="1" /></div>
          <GenerateButton onClick={gen} label={label} />
        </div>
        {note && <p className="text-sm opacity-70">{note}</p>}
      </div>
      {items.length > 0 && (
        <div className="panel space-y-4">
          {rows ? (
            <ol className="list-decimal space-y-2 pl-6" aria-label="Generated results">
              {items.map((it, i) => <li key={i} className="text-base">{it}</li>)}
            </ol>
          ) : (
            <div className="flex flex-wrap gap-2" aria-label="Generated results">
              {items.map((it, i) => (
                <span key={i} className={`rounded-lg bg-neutral-100 px-3 py-1.5 text-sm font-medium dark:bg-neutral-800/70 ${mono ? 'font-mono' : ''}`}>{it}</span>
              ))}
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <CopyButton text={text} label="Copy all" />
            <DownloadButton onClick={() => downloadText(text, downloadName)} label="Download .txt" />
          </div>
        </div>
      )}
    </div>
  );
}

/** Generate `count` unique strings from a maker, with a guard against tiny pools. */
export function unique(count: number, make: () => string): string[] {
  const out = new Set<string>();
  let guard = 0;
  while (out.size < count && guard++ < count * 80) out.add(make());
  return [...out];
}
