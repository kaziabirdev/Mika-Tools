import { useMemo, useState } from 'react';
import { CalcError, ModeTabs, NumField, ResultPanel, Stat, fmt, grid2, grid3, num } from '../../components/calc';

export default function DiscountCalculator() {
  const [mode, setMode] = useState<'final' | 'reverse'>('final');
  const [price, setPrice] = useState('1200');
  const [discount, setDiscount] = useState('25');

  const r = useMemo(() => {
    const p = num(price); const d = num(discount);
    if (p === null || d === null) return { error: 'Enter the price and discount percentage.' as string | null };
    if (p < 0) return { error: 'Price cannot be negative.' as string | null };
    if (d < 0 || d > 100) return { error: 'Discount must be between 0% and 100%.' as string | null };
    if (mode === 'final') {
      const savings = (p * d) / 100;
      return { error: null as string | null, heroLabel: 'Final price', hero: p - savings,
        stats: [['You save', savings], ['Original price', p], ['You pay', p - savings]] as [string, number][] };
    }
    if (d === 100) return { error: 'A 100% discount makes the original price impossible to recover.' as string | null };
    const original = p / (1 - d / 100);
    return { error: null as string | null, heroLabel: 'Original price before discount', hero: original,
      stats: [['You saved', original - p], ['You paid', p], ['Original price', original]] as [string, number][] };
  }, [mode, price, discount]);

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <ModeTabs value={mode} onChange={setMode} options={[
          { value: 'final', label: 'Find final price' },
          { value: 'reverse', label: 'Find original price' },
        ]} />
        <div className={grid2}>
          <NumField label={mode === 'final' ? 'Original price' : 'Price you paid (after discount)'} value={price} onChange={setPrice} min="0" />
          <NumField label="Discount" value={discount} onChange={setDiscount} suffix="%" min="0" />
        </div>
      </div>
      <CalcError message={r.error} />
      {!r.error && r.hero !== undefined && (
        <ResultPanel copyText={`${r.heroLabel}: ${fmt(r.hero)} (${discount}% discount).`}>
          <Stat hero label={r.heroLabel!} value={fmt(r.hero)} />
          <div className={grid3}>
            {r.stats!.map(([label, v]) => <Stat key={label} label={label} value={fmt(v)} />)}
          </div>
        </ResultPanel>
      )}
    </div>
  );
}
