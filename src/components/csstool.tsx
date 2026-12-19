import { useState, type ReactNode } from 'react';
import { CopyButton } from './ui/primitives';

/* Shared primitives for the Batch 6 CSS/design generators. */

export const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const n = parseInt(full, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

export function rgbToHex(r: number, g: number, b: number): string {
  const c = (v: number) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0');
  return `#${c(r)}${c(g)}${c(b)}`;
}

export function normalizeHex(text: string): string | null {
  const t = text.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(t)) return `#${t.split('').map((c) => c + c).join('').toLowerCase()}`;
  if (/^[0-9a-fA-F]{6}$/.test(t)) return `#${t.toLowerCase()}`;
  return null;
}

/** hex + opacity% -> CSS color (hex when opaque, rgba otherwise). */
export function colorCss(hex: string, opacity: number): string {
  if (opacity >= 100) return hex;
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${Math.round(opacity) / 100})`;
}

export function SliderField({ label, value, min, max, step = 1, unit = '', onChange }: {
  label: string; value: number; min: number; max: number; step?: number; unit?: string;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <span className="label">{label}</span>
      <div className="flex items-center gap-3">
        <input type="range" min={min} max={max} step={step} value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="min-w-0 flex-1" aria-label={label} />
        <span className="flex items-center gap-1">
          <input type="number" min={min} max={max} step={step} value={value}
            onChange={(e) => { const v = Number(e.target.value); if (Number.isFinite(v)) onChange(clamp(v, min, max)); }}
            className="input !w-[4.5rem] !px-2 !py-1.5 text-center tabular-nums" aria-label={`${label} value`} />
          {unit && <span className="w-6 text-xs opacity-55">{unit}</span>}
        </span>
      </div>
    </div>
  );
}

export function ColorField({ label, value, onChange }: {
  label: string; value: string; onChange: (hex: string) => void;
}) {
  const [text, setText] = useState<string | null>(null);
  return (
    <div>
      <span className="label">{label}</span>
      <div className="flex items-center gap-2">
        <input type="color" value={value} onChange={(e) => { onChange(e.target.value); setText(null); }}
          className="h-10 w-12 shrink-0 cursor-pointer rounded-lg border border-neutral-300 bg-transparent dark:border-neutral-700"
          aria-label={`${label} picker`} />
        <input className="input font-mono uppercase" value={text ?? value} aria-label={`${label} hex`}
          onChange={(e) => { setText(e.target.value); const n = normalizeHex(e.target.value); if (n) onChange(n); }}
          onBlur={() => setText(null)} spellCheck={false} />
      </div>
    </div>
  );
}

export function Segmented<T extends string>({ label, options, value, onChange }: {
  label: string; options: { value: T; label: string }[]; value: T; onChange: (v: T) => void;
}) {
  return (
    <div>
      <span className="label">{label}</span>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label={label}>
        {options.map((o) => (
          <button key={o.value} type="button" onClick={() => onChange(o.value)} aria-pressed={value === o.value}
            className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${
              value === o.value
                ? 'bg-violet-600 text-white'
                : 'bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700'
            }`}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Generated CSS block with copy button. */
export function CodeOutput({ css, label = 'Copy CSS' }: { css: string; label?: string }) {
  return (
    <div className="space-y-2">
      <pre className="overflow-x-auto rounded-2xl bg-neutral-900 p-4 font-mono text-sm leading-relaxed text-emerald-200 dark:bg-neutral-950">{css}</pre>
      <CopyButton text={css} label={label} />
    </div>
  );
}

/** Checkerboard-backed preview stage. */
export function Stage({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`flex items-center justify-center overflow-hidden rounded-2xl border border-neutral-200 p-8 dark:border-neutral-800 ${className}`}
      style={{ backgroundImage: 'repeating-conic-gradient(rgba(128,128,128,.14) 0% 25%, transparent 0% 50%)', backgroundSize: '24px 24px' }}>
      {children}
    </div>
  );
}
