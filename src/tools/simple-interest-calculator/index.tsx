import { useMemo, useState } from 'react';
import { CalcError, ModeTabs, NumField, ResultPanel, Stat, fmt, grid3, num } from '../../components/calc';

export default function SimpleInterestCalculator() {
  const [principal, setPrincipal] = useState('50000');
  const [rate, setRate] = useState('10');
  const [time, setTime] = useState('3');
  const [unit, setUnit] = useState<'years' | 'months' | 'days'>('years');

  const r = useMemo(() => {
    const p = num(principal); const annual = num(rate); const t = num(time);
    if (p === null || annual === null || t === null) return { error: 'Enter principal, rate and time.' as string | null };
    if (p < 0 || annual < 0 || t < 0) return { error: 'Values cannot be negative.' as string | null };
    const years = unit === 'years' ? t : unit === 'months' ? t / 12 : t / 365;
    const interest = (p * annual * years) / 100;
    return { error: null as string | null, interest, total: p + interest, perYear: (p * annual) / 100 };
  }, [principal, rate, time, unit]);

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid3}>
          <NumField label="Principal" value={principal} onChange={setPrincipal} min="0" />
          <NumField label="Annual interest rate" value={rate} onChange={setRate} suffix="%" min="0" />
          <NumField label="Time" value={time} onChange={setTime} min="0" />
        </div>
        <ModeTabs value={unit} onChange={setUnit} options={[
          { value: 'years', label: 'Years' }, { value: 'months', label: 'Months' }, { value: 'days', label: 'Days' },
        ]} />
      </div>
      <CalcError message={r.error} />
      {!r.error && r.interest !== undefined && (
        <ResultPanel copyText={`Simple interest: ${fmt(r.interest)}; total amount: ${fmt(r.total!)}.`}>
          <Stat hero label="Interest earned" value={fmt(r.interest)} sub="I = P × R × T / 100" />
          <div className={grid3}>
            <Stat label="Total amount" value={fmt(r.total!)} />
            <Stat label="Interest per year" value={fmt(r.perYear!)} />
            <Stat label="Interest per month" value={fmt(r.perYear! / 12)} />
          </div>
        </ResultPanel>
      )}
    </div>
  );
}
