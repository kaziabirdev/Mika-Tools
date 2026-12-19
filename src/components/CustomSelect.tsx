import { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export interface SelectOption { value: string; label: string }

/**
 * Styled dropdown replacing native <select> so menus match the site UI.
 * Accessible: button + listbox, ArrowUp/Down/Home/End, Enter/Space to
 * choose, Esc to close, typeahead, outside-click close, focus stays on
 * the button with aria-activedescendant tracking the highlighted option.
 */
export default function CustomSelect({ value, onChange, options, ariaLabel, id, className = '', disabled }: {
  value: string;
  onChange: (v: string) => void;
  options: SelectOption[];
  ariaLabel?: string;
  id?: string;
  className?: string;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const selectedIdx = Math.max(0, options.findIndex((o) => o.value === value));
  const [active, setActive] = useState(selectedIdx);
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const typeRef = useRef({ buf: '', at: 0 });
  const uid = useId().replace(/[:]/g, '');
  const listId = `${id ?? uid}-listbox`;
  const selected = options[selectedIdx];

  useEffect(() => { if (open) setActive(selectedIdx); }, [open, selectedIdx]);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [open]);

  useEffect(() => {
    if (open) listRef.current?.children[active]?.scrollIntoView({ block: 'nearest' });
  }, [open, active]);

  const choose = (i: number) => {
    const opt = options[i];
    if (opt) onChange(opt.value);
    setOpen(false);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); setOpen(true); }
      return;
    }
    switch (e.key) {
      case 'ArrowDown': e.preventDefault(); setActive((a) => Math.min(a + 1, options.length - 1)); break;
      case 'ArrowUp': e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); break;
      case 'Home': e.preventDefault(); setActive(0); break;
      case 'End': e.preventDefault(); setActive(options.length - 1); break;
      case 'Enter': case ' ': e.preventDefault(); choose(active); break;
      case 'Escape': e.preventDefault(); setOpen(false); break;
      case 'Tab': setOpen(false); break;
      default: {
        if (e.key.length === 1) {
          const now = Date.now();
          const buf = now - typeRef.current.at < 700 ? typeRef.current.buf + e.key : e.key;
          typeRef.current = { buf, at: now };
          const i = options.findIndex((o) => o.label.toLowerCase().startsWith(buf.toLowerCase()));
          if (i >= 0) setActive(i);
        }
      }
    }
  };

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        type="button"
        id={id}
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={onKeyDown}
        className={`input flex w-full items-center justify-between gap-2 text-left ${open ? '!border-violet-500 ring-2 ring-violet-500/30' : ''} disabled:cursor-not-allowed disabled:opacity-40`}
      >
        <span className="min-w-0 truncate">{selected?.label ?? value}</span>
        <ChevronDown className={`h-4 w-4 shrink-0 opacity-55 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          aria-label={ariaLabel}
          className="mega-menu absolute left-0 right-0 top-full z-50 mt-1.5 max-h-64 overflow-y-auto rounded-2xl border border-neutral-200 bg-white p-1.5 shadow-2xl shadow-violet-900/10 dark:border-neutral-700 dark:bg-neutral-900"
        >
          {options.map((o, i) => {
            const isSel = o.value === value;
            return (
              <li
                key={o.value}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={isSel}
                onMouseEnter={() => setActive(i)}
                onMouseDown={(e) => { e.preventDefault(); choose(i); }}
                className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-sm ${
                  i === active ? 'bg-violet-500/12 text-violet-800 dark:text-violet-200' : ''
                } ${isSel ? 'font-bold' : 'font-medium'}`}
              >
                <span className="min-w-0 truncate">{o.label}</span>
                {isSel && <Check className="h-4 w-4 shrink-0 text-violet-600 dark:text-violet-400" />}
              </li>
            );
          })}
          {options.length === 0 && <li className="px-3 py-2 text-sm opacity-55">No options</li>}
        </ul>
      )}
    </div>
  );
}
