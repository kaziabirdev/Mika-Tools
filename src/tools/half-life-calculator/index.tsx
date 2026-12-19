import { useMemo, useState } from 'react';
import { CalcError, fmt, fmtTrim, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
export default function HalfLifeCalculator() {
  const [initial, setInitial] = useState('100'); const [half, setHalf] = useState('10'); const [elapsed, setElapsed] = useState('30');
  const res = useMemo(() => {
    const N0 = num(initial), H = num(half), T = num(elapsed);
    if (N0 === null || H === null || T === null) return { error: 'Enter initial amount, half-life and elapsed time (same time unit).' };
    if (N0 <= 0 || H <= 0 || T < 0) return { error: 'Initial amount and half-life must be more than 0; elapsed time cannot be negative.' };
    const periods = T / H; const remaining = N0 * 0.5 ** periods;
    return { error: null, remaining, periods, pct: (remaining / N0) * 100, decayed: N0 - remaining };
  }, [initial, half, elapsed]);
  return (<div className="space-y-5">
    <div className="panel space-y-4"><div className={grid3}>
      <NumField label="Initial amount" value={initial} onChange={setInitial} min="0" />
      <NumField label="Half-life" value={half} onChange={setHalf} suffix="time units" min="0" />
      <NumField label="Elapsed time" value={elapsed} onChange={setElapsed} suffix="time units" min="0" />
    </div><CalcError message={res.error} /></div>
    {!res.error && res.remaining !== undefined && (
      <ResultPanel copyText={`Remaining ${fmtTrim(res.remaining, 6)} (${fmt(res.pct!)}%) after ${fmtTrim(res.periods!, 4)} half-lives`}>
        <div className={grid3}>
          <Stat hero label="Remaining" value={fmtTrim(res.remaining, 6)} sub={`${fmt(res.pct!)}% of initial`} />
          <Stat label="Half-lives elapsed" value={fmtTrim(res.periods!, 4)} />
          <Stat label="Decayed" value={fmtTrim(res.decayed!, 6)} />
        </div>
        <p className="text-xs opacity-60">N = N₀ × (½)^(t / half-life). Works for radioactive decay, drug elimination and any exponential decay.</p>
      </ResultPanel>)}
  </div>);
}
