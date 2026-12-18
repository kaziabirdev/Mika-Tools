import { useMemo, useState } from 'react';
import { CalcError, ModeTabs, NumField, ResultPanel, Stat, fmt, grid2, grid3, num } from '../../components/calc';

export default function GstVatCalculator() {
  const [mode, setMode] = useState<'add' | 'remove'>('add');
  const [amount, setAmount] = useState('1000');
  const [rate, setRate] = useState('15');

  const r = useMemo(() => {
    const a = num(amount); const t = num(rate);
    if (a === null || t === null) return { error: 'Enter the amount and tax rate.' as string | null };
    if (a < 0) return { error: 'Amount cannot be negative.' as string | null };
    if (t < 0) return { error: 'Tax rate cannot be negative.' as string | null };
    const net = mode === 'add' ? a : a / (1 + t / 100);
    const gross = mode === 'add' ? a * (1 + t / 100) : a;
    return { error: null as string | null, net, tax: gross - net, gross };
  }, [mode, amount, rate]);

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <ModeTabs value={mode} onChange={setMode} options={[
          { value: 'add', label: 'Add tax (exclusive → inclusive)' },
          { value: 'remove', label: 'Remove tax (inclusive → exclusive)' },
        ]} />
        <div className={grid2}>
          <NumField label={mode === 'add' ? 'Amount before tax' : 'Amount including tax'} value={amount} onChange={setAmount} min="0" />
          <NumField label="GST / VAT rate" value={rate} onChange={setRate} suffix="%" min="0" />
        </div>
        <div className="flex flex-wrap gap-2">
          {[5, 7.5, 10, 12, 15, 18, 20, 25].map((v) => (
            <button key={v} type="button" onClick={() => setRate(String(v))}
              className={`chip ${rate === String(v) ? 'chip-active' : ''}`}>{v}%</button>
          ))}
        </div>
      </div>
      <CalcError message={r.error} />
      {!r.error && r.gross !== undefined && (
        <ResultPanel copyText={`Net: ${fmt(r.net!)}, tax (${rate}%): ${fmt(r.tax!)}, gross: ${fmt(r.gross)}.`}>
          <Stat hero label={mode === 'add' ? 'Total including tax' : 'Amount before tax'} value={fmt(mode === 'add' ? r.gross : r.net!)} />
          <div className={grid3}>
            <Stat label="Net amount" value={fmt(r.net!)} />
            <Stat label={`Tax (${rate}%)`} value={fmt(r.tax!)} />
            <Stat label="Gross amount" value={fmt(r.gross)} />
          </div>
        </ResultPanel>
      )}
    </div>
  );
}
