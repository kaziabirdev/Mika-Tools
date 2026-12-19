import { useMemo, useState } from 'react';
import { CalcError, NumField, ResultPanel, Stat, num } from '../../components/calc';

export default function FactorialCalculator() {
  const [value, setValue] = useState('20');
  const r = useMemo(() => {
    const n = num(value);
    if (n === null || !Number.isInteger(n) || n < 0) return { error: 'Enter a whole number (0 or greater).' as string | null };
    if (n > 10000) return { error: 'Maximum 10,000 — the exact result already has tens of thousands of digits.' as string | null };
    let f = 1n;
    for (let i = 2n; i <= BigInt(n); i++) f *= i;
    const s = f.toString();
    return { error: null as string | null, n, result: s, digits: s.length, trailingZeros: s.match(/0*$/)![0].length };
  }, [value]);
  return (
    <div className="space-y-5">
      <div className="panel">
        <NumField label="n (calculate n!)" value={value} onChange={setValue} step="1" min="0" />
        <p className="mt-2 text-sm opacity-70">Exact integer arithmetic (BigInt) — no rounding, even for huge results.</p>
      </div>
      <CalcError message={r.error} />
      {!r.error && (
        <ResultPanel copyText={`${r.n}! = ${r.result}`}>
          <Stat hero label={`${r.n}! =`} value={r.result!.length > 60 ? `${r.result!.slice(0, 60)}…` : r.result!} sub={`${r.digits!.toLocaleString()} digits · ${r.trailingZeros} trailing zeros`} />
          {r.result!.length > 60 && <p className="break-all font-mono text-sm leading-relaxed">{r.result}</p>}
        </ResultPanel>
      )}
    </div>
  );
}
