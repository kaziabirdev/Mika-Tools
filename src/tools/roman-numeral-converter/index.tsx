import { useMemo, useState } from 'react';
import { CalcError, ModeTabs, ResultPanel, Stat, num } from '../../components/calc';

const TABLE: [number, string][] = [
  [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'],
  [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
];

export function toRoman(n: number): string {
  let out = '';
  let rest = n;
  for (const [v, s] of TABLE) {
    while (rest >= v) { out += s; rest -= v; }
  }
  return out;
}

export function fromRoman(text: string): number | null {
  const t = text.trim().toUpperCase();
  if (!/^(M{0,3})(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$/.test(t) || t === '') return null;
  const values: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  let total = 0;
  for (let i = 0; i < t.length; i++) {
    const cur = values[t[i]];
    const next = i + 1 < t.length ? values[t[i + 1]] : 0;
    total += cur < next ? -cur : cur;
  }
  return total >= 1 && total <= 3999 && toRoman(total) === t ? total : null;
}

export default function RomanNumeralConverter() {
  const [mode, setMode] = useState<'toRoman' | 'fromRoman'>('toRoman');
  const [value, setValue] = useState('2026');

  const r = useMemo(() => {
    if (mode === 'toRoman') {
      const n = num(value);
      if (n === null || !Number.isInteger(n)) return { error: 'Enter a whole number.' as string | null };
      if (n < 1 || n > 3999) return { error: 'Roman numerals here cover 1 to 3,999 (MMMCMXCIX).' as string | null };
      return { error: null as string | null, result: toRoman(n), label: `${n} in Roman numerals` };
    }
    const n = fromRoman(value);
    if (n === null) return { error: 'Enter a valid Roman numeral (I, V, X, L, C, D, M) up to MMMCMXCIX.' as string | null };
    return { error: null as string | null, result: String(n), label: `${value.trim().toUpperCase()} as a number` };
  }, [mode, value]);

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <ModeTabs value={mode} onChange={(m) => { setMode(m); setValue(m === 'toRoman' ? '2026' : 'MMXXVI'); }} options={[
          { value: 'toRoman', label: 'Number → Roman' },
          { value: 'fromRoman', label: 'Roman → Number' },
        ]} />
        <label className="block">
          <span className="label">{mode === 'toRoman' ? 'Number (1–3999)' : 'Roman numeral'}</span>
          <input
            aria-label={mode === 'toRoman' ? 'Number' : 'Roman numeral'}
            value={value} onChange={(e) => setValue(e.target.value)}
            className="input w-full font-mono uppercase" spellCheck={false} autoComplete="off"
          />
        </label>
        <p className="text-sm opacity-70">Standard subtractive notation: IV = 4, IX = 9, XL = 40, XC = 90, CD = 400, CM = 900.</p>
      </div>
      <CalcError message={r.error} />
      {!r.error && r.result !== undefined && (
        <ResultPanel copyText={r.result}>
          <Stat hero label={r.label!} value={r.result} />
        </ResultPanel>
      )}
    </div>
  );
}
