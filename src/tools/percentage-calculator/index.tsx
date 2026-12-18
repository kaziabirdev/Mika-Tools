import { useMemo, useState } from 'react';
import { CalcError, ModeTabs, NumField, ResultPanel, Stat, fmtTrim, grid2, num } from '../../components/calc';

type Mode = 'of' | 'what' | 'change';

export default function PercentageCalculator() {
  const [mode, setMode] = useState<Mode>('of');
  const [a, setA] = useState('15');
  const [b, setB] = useState('200');

  const r = useMemo(() => {
    const x = num(a); const y = num(b);
    if (x === null || y === null) return { error: 'Enter both numbers.' as string | null };
    if (mode === 'of') {
      const result = (x / 100) * y;
      return { error: null as string | null, headline: `${fmtTrim(x)}% of ${fmtTrim(y)}`, value: fmtTrim(result),
        detail: `${fmtTrim(y)} increased by ${fmtTrim(x)}% = ${fmtTrim(y + result)} · decreased = ${fmtTrim(y - result)}` };
    }
    if (y === 0) return { error: 'The second number cannot be zero for this calculation.' as string | null };
    if (mode === 'what') {
      const result = (x / y) * 100;
      return { error: null as string | null, headline: `${fmtTrim(x)} is what % of ${fmtTrim(y)}`, value: `${fmtTrim(result)}%`,
        detail: `${fmtTrim(x)} / ${fmtTrim(y)} = ${fmtTrim(x / y, 6)}` };
    }
    const diff = y - x;
    const result = (diff / Math.abs(x)) * 100;
    if (x === 0) return { error: 'Percentage change from zero is undefined.' as string | null };
    return { error: null as string | null, headline: `Change from ${fmtTrim(x)} to ${fmtTrim(y)}`,
      value: `${diff >= 0 ? '+' : ''}${fmtTrim(result)}%`,
      detail: `${diff >= 0 ? 'Increase' : 'Decrease'} of ${fmtTrim(Math.abs(diff))}` };
  }, [mode, a, b]);

  const labels: Record<Mode, [string, string]> = {
    of: ['Percentage', 'Of number'],
    what: ['Number', 'Out of (total)'],
    change: ['Original value', 'New value'],
  };

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <ModeTabs value={mode} onChange={setMode} options={[
          { value: 'of', label: 'X% of Y' },
          { value: 'what', label: 'X is what % of Y' },
          { value: 'change', label: '% increase / decrease' },
        ]} />
        <div className={grid2}>
          <NumField label={labels[mode][0]} value={a} onChange={setA} suffix={mode === 'of' ? '%' : undefined} />
          <NumField label={labels[mode][1]} value={b} onChange={setB} />
        </div>
      </div>
      <CalcError message={r.error} />
      {!r.error && r.value && (
        <ResultPanel copyText={`${r.headline} = ${r.value}. ${r.detail}`}>
          <Stat hero label={r.headline!} value={r.value!} sub={r.detail} />
        </ResultPanel>
      )}
    </div>
  );
}
