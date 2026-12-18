import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { searchTools, TOOLS } from '../registry/tools';
import { categoryById } from '../registry/categories';

export default function CommandSearch({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const results = useMemo(() => (query ? searchTools(query) : TOOLS).slice(0, 9), [query]);

  useEffect(() => {
    if (open) { setQuery(''); setIndex(0); setTimeout(() => inputRef.current?.focus(), 30); }
  }, [open ]);
  useEffect(() => setIndex(0), [query]);

  if (!open) return null;

  const go = (slug: string) => { onClose(); navigate(`/tools/${slug}`); };

  return (
    <div className="fixed inset-0 z-[80] flex items-start justify-center bg-black/50 p-4 pt-[12vh] backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-neutral-900" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Search tools">
        <div className="flex items-center gap-3 border-b border-neutral-200 px-4 dark:border-neutral-800">
          <Search className="h-5 w-5 opacity-50" />
          <input
            ref={inputRef} value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tools…"
            className="w-full bg-transparent py-4 text-base outline-none"
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') { e.preventDefault(); setIndex((i) => Math.min(i + 1, results.length - 1)); }
              else if (e.key === 'ArrowUp') { e.preventDefault(); setIndex((i) => Math.max(i - 1, 0)); }
              else if (e.key === 'Enter' && results[index]) go(results[index].slug);
              else if (e.key === 'Escape') onClose();
            }}
          />
          <kbd className="rounded border border-neutral-300 px-1.5 text-xs opacity-60 dark:border-neutral-700">esc</kbd>
        </div>
        <ul className="max-h-[50vh] overflow-y-auto p-2">
          {results.length === 0 && <li className="px-3 py-6 text-center text-sm opacity-60">No tools match “{query}”.</li>}
          {results.map((t, i) => {
            const Icon = t.iconComponent;
            return (
              <li key={t.slug}>
                <button type="button" onMouseEnter={() => setIndex(i)} onClick={() => go(t.slug)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left ${i === index ? 'bg-violet-500/10' : ''}`}>
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg" style={{ background: `${categoryById(t.categoryId)?.accent}22`, color: categoryById(t.categoryId)?.accent }}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold">{t.name}</span>
                    <span className="block truncate text-xs opacity-60">{t.shortDescription}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
