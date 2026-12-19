import { useMemo, useState } from 'react';
import { CalcError, ResultPanel, Stat, fmtTrim } from '../../components/calc';

const parseList = (s: string): number[] | null => {
  const parts = s.split(/[,\s]+/).filter(Boolean);
  const nums = parts.map(Number);
  return nums.length && nums.every((n) => Number.isFinite(n)) ? nums : null;
};
export default function AverageCalculator() {
  const [valuesS, setValues] = useState('4, 8, 8, 10');
  const [weightsS, setWeights] = useState('1, 2, 1, 1');
  const r = useMemo(() => {
    const values = parseList(valuesS);
    if (!values) return { error: 'Enter numbers separated by commas.' as string | null };
    const weights = weightsS.trim() ? parseList(weightsS) : null;
    if (weightsS.trim() && (!weights || weights.length !== values.length))
      return { error: 'Weights must be numbers with the same count as values (or leave weights empty).' as string | null };
    if (weights && weights.some((w) => w < 0)) return { error: 'Weights cannot be negative.' as string | null };
    const sorted = [...values].sort((x, y) => x - y);
    const mean = values.reduce((s, v) => s + v, 0) / values.length;
    const mid = Math.floor(sorted.length / 2);
    const median = sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
    const freq = new Map<number, number>();
    values.forEach((v) => freq.set(v, (freq.get(v) ?? 0) + 1));
    const maxF = Math.max(...freq.values());
    const modes = [...freq.entries()].filter(([, f]) => f === maxF).map(([v]) => v);
    const weighted = weights
      ? values.reduce((s, v, i) => s + v * weights[i], 0) / weights.reduce((s, w) => s + w, 0)
      : mean;
    if (!Number.isFinite(weighted)) return { error: 'Weights must not all be zero.' as string | null };
    return { error: null as string | null, mean, median, weighted,
      mode: maxF > 1 ? modes.map((m) => fmtTrim(m, 4)).join(', ') : 'No mode (all unique)',
      count: values.length, sum: values.reduce((s, v) => s + v, 0), min: sorted[0], max: sorted[sorted.length - 1] };
  }, [valuesS, weightsS]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <label className="block">
          <span className="label">Values (comma separated)</span>
          <input aria-label="Values" value={valuesS} onChange={(e) => setValues(e.target.value)} className="input w-full font-mono" />
        </label>
        <label className="block">
          <span className="label">Weights (optional, same count)</span>
          <input aria-label="Weights" value={weightsS} onChange={(e) => setWeights(e.target.value)} className="input w-full font-mono" />
        </label>
        <p className="text-sm opacity-70">Weighted average is the focus here — for full descriptive statistics use the Statistics Calculator.</p>
      </div>
      <CalcError message={r.error} />
      {!r.error && (
        <ResultPanel copyText={`Mean ${fmtTrim(r.mean!, 6)}, weighted ${fmtTrim(r.weighted!, 6)}, median ${fmtTrim(r.median!, 6)}, mode ${r.mode}`}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Stat hero label="Weighted average" value={fmtTrim(r.weighted!, 6)} />
            <Stat hero label="Mean (simple average)" value={fmtTrim(r.mean!, 6)} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="Median" value={fmtTrim(r.median!, 6)} />
            <Stat label="Mode" value={r.mode!} />
            <Stat label="Count / Sum" value={`${r.count} / ${fmtTrim(r.sum!, 4)}`} />
            <Stat label="Min – Max" value={`${fmtTrim(r.min!, 4)} – ${fmtTrim(r.max!, 4)}`} />
          </div>
        </ResultPanel>
      )}
    </div>
  );
}
