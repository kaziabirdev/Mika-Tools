import { useMemo, useState } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import { CalcError, ResultPanel, Stat, grid3, num } from './calc';

export interface UnitDef {
  id: string;
  label: string;   // e.g. "Kilometres (km)"
  symbol: string;  // e.g. "km"
  /** Convert a value in this unit to the base unit. */
  toBase: (v: number) => number;
  /** Convert a base-unit value into this unit. */
  fromBase: (v: number) => number;
}

/** Linear unit: value * factor = base value. */
export const linear = (id: string, label: string, symbol: string, factor: number): UnitDef => ({
  id, label, symbol,
  toBase: (v) => v * factor,
  fromBase: (v) => v / factor,
});

/** Smart precision: up to 10 significant digits, grouped, no trailing zeros. */
export function fmtSmart(n: number): string {
  if (!Number.isFinite(n)) return '—';
  if (n === 0) return '0';
  const abs = Math.abs(n);
  if (abs >= 1e15 || abs < 1e-9) {
    return n.toExponential(6).replace(/\.?0+e/, 'e');
  }
  const rounded = Number(n.toPrecision(10));
  return rounded.toLocaleString('en-US', { maximumFractionDigits: 10 });
}

export interface ConverterConfig {
  units: UnitDef[];
  defaultValue: string;
  defaultFrom: string;
  defaultTo: string;
  /** Reject negative input with this message when set. */
  negativeError?: string;
  /** Reject zero input with this message when set (e.g. inverse units). */
  zeroError?: string;
  note?: string;
}

/**
 * Config-driven unit converter: value + from/to selects, swap button,
 * hero result, conversion into every unit, copy. Exact factors only.
 */
export function UnitConverter({ units, defaultValue, defaultFrom, defaultTo, negativeError, zeroError, note }: ConverterConfig) {
  const [value, setValue] = useState(defaultValue);
  const [fromId, setFromId] = useState(defaultFrom);
  const [toId, setToId] = useState(defaultTo);

  const from = units.find((u) => u.id === fromId) ?? units[0];
  const to = units.find((u) => u.id === toId) ?? units[1] ?? units[0];

  const r = useMemo(() => {
    const v = num(value);
    if (v === null) return { error: 'Enter a number to convert.' as string | null };
    if (negativeError && v < 0) return { error: negativeError as string | null };
    if (zeroError && v === 0) return { error: zeroError as string | null };
    const base = from.toBase(v);
    if (!Number.isFinite(base)) return { error: 'That value is too large to convert.' as string | null };
    const result = to.fromBase(base);
    if (!Number.isFinite(result)) return { error: 'That value is too large to convert.' as string | null };
    return {
      error: null as string | null,
      result,
      all: units.map((u) => ({ unit: u, value: u.fromBase(base) })),
      input: v,
    };
  }, [value, from, to, units, negativeError, zeroError]);

  const swap = () => {
    setFromId(toId);
    setToId(fromId);
    if (!r.error && r.result !== undefined) setValue(String(Number(r.result.toPrecision(12))));
  };

  const selectCls = 'input w-full';
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className="grid items-end gap-4 sm:grid-cols-[1fr_auto_1fr]">
          <div className="space-y-4">
            <label className="block">
              <span className="label">Value</span>
              <input
                type="number" inputMode="decimal" step="any" aria-label="Value"
                value={value} onChange={(e) => setValue(e.target.value)}
                className="input w-full"
              />
            </label>
            <label className="block">
              <span className="label">From</span>
              <select aria-label="From unit" value={fromId} onChange={(e) => setFromId(e.target.value)} className={selectCls}>
                {units.map((u) => <option key={u.id} value={u.id}>{u.label}</option>)}
              </select>
            </label>
          </div>
          <button
            type="button" onClick={swap} aria-label="Swap units" title="Swap units"
            className="chip mx-auto flex items-center gap-2"
          >
            <ArrowLeftRight className="h-4 w-4" /> Swap
          </button>
          <label className="block">
            <span className="label">To</span>
            <select aria-label="To unit" value={toId} onChange={(e) => setToId(e.target.value)} className={selectCls}>
              {units.map((u) => <option key={u.id} value={u.id}>{u.label}</option>)}
            </select>
          </label>
        </div>
        {note && <p className="text-sm opacity-70">{note}</p>}
      </div>

      <CalcError message={r.error} />
      {!r.error && r.result !== undefined && r.all && (
        <ResultPanel copyText={`${fmtSmart(r.input!)} ${from.symbol} = ${fmtSmart(r.result)} ${to.symbol}`}>
          <Stat
            hero
            label={`${fmtSmart(r.input!)} ${from.symbol} =`}
            value={`${fmtSmart(r.result)} ${to.symbol}`}
            sub={`${from.label} → ${to.label}`}
          />
          <div className={grid3}>
            {r.all.map(({ unit, value: v }) => (
              <Stat key={unit.id} label={unit.label} value={`${fmtSmart(v)} ${unit.symbol}`} />
            ))}
          </div>
        </ResultPanel>
      )}
    </div>
  );
}
