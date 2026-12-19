import { useMemo, useState } from 'react';
import { CalcError, ResultPanel, Stat, fmtTrim, grid3 } from '../../components/calc';

function quantile(sorted: number[], q: number): number {
  const pos = (sorted.length - 1) * q;
  const base = Math.floor(pos); const rest = pos - base;
  return sorted[base + 1] !== undefined ? sorted[base] + rest * (sorted[base + 1] - sorted[base]) : sorted[base];
}

export default function StatisticsCalculator() {
  const [input, setInput] = useState('4, 8, 15, 16, 23, 42');
  const r = useMemo(() => {
    const nums = input.split(/[\s,;]+/).filter(Boolean).map(Number);
    if (!nums.length || nums.some((n) => !Number.isFinite(n))) return { error: 'Enter numbers separated by commas or spaces.' as string | null };
    const sorted = [...nums].sort((a, b) => a - b);
    const n = nums.length;
    const sum = nums.reduce((a, b) => a + b, 0);
    const mean = sum / n;
    const median = quantile(sorted, 0.5);
    const freq = new Map<number, number>();
    nums.forEach((x) => freq.set(x, (freq.get(x) ?? 0) + 1));
    const maxFreq = Math.max(...freq.values());
    const modes = [...freq.entries()].filter(([, c]) => c === maxFreq).map(([v]) => v);
    const popVar = nums.reduce((a, x) => a + (x - mean) ** 2, 0) / n;
    const sampleVar = n > 1 ? nums.reduce((a, x) => a + (x - mean) ** 2, 0) / (n - 1) : null;
    return {
      error: null as string | null, n, sum, mean, median,
      mode: maxFreq === 1 ? 'No mode' : modes.join(', '),
      min: sorted[0], max: sorted[n - 1], range: sorted[n - 1] - sorted[0],
      q1: quantile(sorted, 0.25), q3: quantile(sorted, 0.75),
      popSd: Math.sqrt(popVar), sampleSd: sampleVar === null ? null : Math.sqrt(sampleVar),
      popVar, sampleVar,
    };
  }, [input]);
  const f = (x: number | null | undefined) => (x === null || x === undefined ? '—' : fmtTrim(x, 4));
  return (
    <div className="space-y-5">
      <div className="panel">
        <label className="label" htmlFor="stats-in">Numbers (comma or space separated)</label>
        <textarea id="stats-in" aria-label="Numbers" className="input min-h-28 w-full resize-y font-mono" value={input} onChange={(e) => setInput(e.target.value)} />
      </div>
      <CalcError message={r.error} />
      {!r.error && (
        <ResultPanel copyText={`n=${r.n}, mean=${f(r.mean)}, median=${f(r.median)}, mode=${r.mode}, std dev (population)=${f(r.popSd)}`}>
          <div className={grid3}>
            <Stat hero label="Mean" value={f(r.mean)} sub={`${r.n} values · sum ${f(r.sum)}`} />
            <Stat label="Median" value={f(r.median)} />
            <Stat label="Mode" value={r.mode!} />
            <Stat label="Std deviation (population)" value={f(r.popSd)} sub={`variance ${f(r.popVar)}`} />
            <Stat label="Std deviation (sample)" value={f(r.sampleSd)} sub={r.sampleVar !== null ? `variance ${f(r.sampleVar)}` : 'needs 2+ values'} />
            <Stat label="Range" value={f(r.range)} sub={`min ${f(r.min)} · max ${f(r.max)}`} />
            <Stat label="Q1 (25th percentile)" value={f(r.q1)} />
            <Stat label="Q3 (75th percentile)" value={f(r.q3)} />
            <Stat label="IQR" value={f(r.q3! - r.q1!)} />
          </div>
        </ResultPanel>
      )}
    </div>
  );
}
