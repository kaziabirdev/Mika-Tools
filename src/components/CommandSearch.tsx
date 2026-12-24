import { type CSSProperties, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { searchTools, TOOLS } from '../registry/tools';
import { categoryById } from '../registry/categories';

const kbdCls = 'rounded border border-neutral-200 bg-neutral-50 px-1.5 py-0.5 font-sans text-[11px] font-medium text-neutral-500 dark:border-white/10 dark:bg-white/5 dark:text-neutral-400';

export default function CommandSearch({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const results = useMemo(() => (query ? searchTools(query) : TOOLS).slice(0, 9), [query]);

  useEffect(() => {
    if (open) { setQuery(''); setIndex(0); setTimeout(() => inputRef.current?.focus(), 30); }
  }, [open]);
  useEffect(() => setIndex(0), [query]);

  if (!open) return null;

  const go = (slug: string) => { onClose(); navigate(`/tools/${slug}`); };
  const activeId = results[index] ? `cmd-result-${results[index].slug}` : undefined;

  return (
    <div className="fixed inset-0 z-[80] flex items-start justify-center bg-neutral-950/50 p-4 pt-[10vh] backdrop-blur-sm" onClick={onClose}>
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xl dark:border-white/10 dark:bg-[#17171f]"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Search tools"
      >
        <div className="flex items-center gap-3 border-b border-neutral-200 px-4 dark:border-white/10">
          <Search className="h-5 w-5 shrink-0 text-neutral-400" aria-hidden="true" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tools…"
            aria-label="Search tools"
            aria-activedescendant={activeId}
            autoComplete="off"
            className="w-full bg-transparent py-4 text-base outline-none placeholder:text-neutral-400"
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') { e.preventDefault(); setIndex((i) => Math.min(i + 1, results.length - 1)); }
              else if (e.key === 'ArrowUp') { e.preventDefault(); setIndex((i) => Math.max(i - 1, 0)); }
              else if (e.key === 'Enter' && results[index]) go(results[index].slug);
              else if (e.key === 'Escape') onClose();
            }}
          />
          <kbd className="rounded border border-neutral-200 px-1.5 py-0.5 text-xs font-medium text-neutral-500 dark:border-white/10 dark:text-neutral-400">esc</kbd>
        </div>
        <ul className="max-h-[52vh] overflow-y-auto overscroll-contain p-1.5">
          {results.length === 0 && <li className="px-3 py-6 text-center text-sm text-muted-2">No tools match “{query}”.</li>}
          {results.map((t, i) => {
            const Icon = t.iconComponent;
            const cat = categoryById(t.categoryId);
            const accentStyle = {
              '--accent-text': cat?.accentText,
              '--accent-text-dark': cat?.accentTextDark,
            } as CSSProperties;
            return (
              <li key={t.slug}>
                <button
                  id={`cmd-result-${t.slug}`}
                  type="button"
                  onMouseEnter={() => setIndex(i)}
                  onClick={() => go(t.slug)}
                  style={accentStyle}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left ${i === index ? 'bg-violet-50 dark:bg-violet-400/10' : ''}`}
                >
                  <span
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-lg accent-text"
                    style={{ background: `${cat?.accent}1a` }}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{t.name}</span>
                    <span className="block truncate text-xs text-muted-2">{t.shortDescription}</span>
                  </span>
                  {cat && (
                    <span className="hidden shrink-0 text-[11px] font-bold uppercase tracking-wide accent-text sm:block">
                      {cat.name}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 border-t border-neutral-100 px-4 py-2.5 text-[11px] text-muted-2 dark:border-white/5">
          <span>{TOOLS.length} tools · 100% private</span>
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5"><kbd className={kbdCls}>↑↓</kbd> Navigate</span>
            <span className="inline-flex items-center gap-1.5"><kbd className={kbdCls}>↵</kbd> Open tool</span>
            <span className="inline-flex items-center gap-1.5"><kbd className={kbdCls}>esc</kbd> Close</span>
          </div>
        </div>
      </div>
    </div>
  );
}
