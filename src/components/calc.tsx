import type { ReactNode } from 'react';
import { CopyButton } from './ui/primitives';

/** Parse a numeric input string; returns null for empty/invalid. */
export const num = (s: string): number | null => {
  if (s.trim() === '') return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
};

/** Locale-formatted number with fixed decimals (default 2). */
export const fmt = (n: number, dec = 2): string =>
  n.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });

/** Trimmed number: up to `dec` decimals, no trailing zeros. */
export const fmtTrim = (n: number, dec = 4): string =>
  n.toLocaleString('en-US', { maximumFractionDigits: dec });

export function NumField({ label, value, onChange, suffix, step = 'any', min, placeholder }: {
  label: string; value: string; onChange: (v: string) => void;
  suffix?: string; step?: string; min?: string; placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <span className="relative block">
        <input
          type="number" inputMode="decimal" step={step} min={min} placeholder={placeholder}
          aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}
          className="input w-full pr-14"
        />
        {suffix && (
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm opacity-50">{suffix}</span>
        )}
      </span>
    </label>
  );
}

export function DateField({ label, value, onChange }: {
  label: string; value: string; onChange: (v: string) => void;
}) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <input type="date" aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className="input w-full" />
    </label>
  );
}

export function SelectField<T extends string>({ label, value, onChange, options }: {
  label: string; value: T; onChange: (v: T) => void; options: { value: T; label: string }[];
}) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value as T)} className="input w-full">
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  );
}

export function ModeTabs<T extends string>({ value, onChange, options }: {
  value: T; onChange: (v: T) => void; options: { value: T; label: string }[];
}) {
  return (
    <div className="flex flex-wrap gap-2" role="tablist">
      {options.map((o) => (
        <button key={o.value} type="button" role="tab" aria-selected={value === o.value}
          onClick={() => onChange(o.value)}
          className={`chip ${value === o.value ? 'chip-active' : ''}`}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function CalcError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300">
      {message}
    </p>
  );
}

export function Stat({ label, value, sub, hero = false }: {
  label: string; value: string; sub?: string; hero?: boolean;
}) {
  return (
    <div className={`rounded-2xl border p-4 ${hero
      ? 'border-transparent bg-gradient-to-r from-pink-600 to-violet-600 text-white'
      : 'border-neutral-200 bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-800/50'}`}>
      <p className={`text-xs font-semibold uppercase tracking-wide ${hero ? 'text-white/80' : 'opacity-60'}`}>{label}</p>
      <p className={`${hero ? 'text-3xl' : 'text-xl'} mt-1 font-bold tabular-nums`}>{value}</p>
      {sub && <p className={`mt-1 text-sm ${hero ? 'text-white/85' : 'opacity-70'}`}>{sub}</p>}
    </div>
  );
}

export function ResultPanel({ copyText, children }: { copyText: string; children: ReactNode }) {
  return (
    <div className="panel space-y-4">
      {children}
      <div className="flex justify-end">
        <CopyButton text={copyText} label="Copy result" />
      </div>
    </div>
  );
}

export const grid2 = 'grid gap-4 sm:grid-cols-2';
export const grid3 = 'grid gap-4 sm:grid-cols-3';
