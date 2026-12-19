import { useMemo, useState } from 'react';
import { CalcError, fmt, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';

export default function InflationCalculator() {
  const [amount, setAmount] = useState('1000');
  const [rate, setRate] = useState('3');
  const [years, setYears] = useState('10');

  const r = useMemo(() => {
    const A = num(amount), i = num(rate), Y = num(years);
    if (A === null || i === null || Y === null) return { error: 'Enter amount, annual inflation rate and years.' };
    if (A < 0 || Y < 0 || Y > 200) return { error: 'Amount and years must be 0 or more (max 200 years).' };
    if (i <= -100) return { error: 'Inflation rate must be above −100%.' };
    const factor = Math.pow(1 + i / 100, Y);
    return {
      error: null,
      future: A * factor,
      past: A / factor,
      lossPct: (1 - 1 / factor) * 100,
    };
  }, [amount, rate, years]);

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid3}>
          <NumField label="Amount" value={amount} onChange={setAmount} min="0" />
          <NumField label="Annual inflation rate" value={rate} onChange={setRate} suffix="%" />
          <NumField label="Years" value={years} onChange={setYears} suffix="years" min="0" />
        </div>
        <CalcError message={r.error} />
      </div>
      {!r.error && r.future !== undefined && (
        <ResultPanel copyText={`${fmt(num(amount) ?? 0)} at ${rate}% for ${years} years = ${fmt(r.future)} future cost; purchasing power ${fmt(r.past!)}`}>
          <div className={grid3}>
            <Stat hero label={`Cost after ${years} years`} value={fmt(r.future)} sub="what today's basket will cost" />
            <Stat label="Purchasing power left" value={fmt(r.past!)} sub="in today's money" />
            <Stat label="Value lost to inflation" value={`${fmt(r.lossPct!, 1)}%`} sub="of buying power" />
          </div>
          <p className="text-xs opacity-60">Assumes a constant inflation rate every year — real inflation varies, so treat this as a projection.</p>
        </ResultPanel>
      )}
    </div>
  );
}
