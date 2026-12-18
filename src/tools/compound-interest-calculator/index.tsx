import { useMemo, useState } from 'react';
import { CalcError, NumField, ResultPanel, SelectField, Stat, fmt, grid2, grid3, num } from '../../components/calc';

const FREQUENCIES = [
  { value: '1', label: 'Annually' },
  { value: '2', label: 'Semi-annually' },
  { value: '4', label: 'Quarterly' },
  { value: '12', label: 'Monthly' },
  { value: '365', label: 'Daily' },
];

export default function CompoundInterestCalculator() {
  const [principal, setPrincipal] = useState('100000');
  const [rate, setRate] = useState('8');
  const [years, setYears] = useState('10');
  const [freq, setFreq] = useState('12');
  const [monthly, setMonthly] = useState('0');

  const r = useMemo(() => {
    const p = num(principal); const annual = num(rate); const y = num(years); const c = num(monthly);
    const n = Number(freq);
    if (p === null || annual === null || y === null || c === null)
      return { error: 'Enter principal, rate, years and monthly contribution (0 if none).' as string | null };
    if (p < 0 || c < 0) return { error: 'Principal and contribution cannot be negative.' as string | null };
    if (annual < 0) return { error: 'Interest rate cannot be negative.' as string | null };
    if (y <= 0 || y > 100) return { error: 'Years must be between 0 and 100.' as string | null };

    const i = annual / 100 / n;
    const periods = Math.round(n * y);
    const perPeriodContribution = (c * 12) / n;
    let balance = p;
    const yearly: { year: number; balance: number }[] = [];
    for (let k = 1; k <= periods; k++) {
      balance = balance * (1 + i) + perPeriodContribution;
      if (k % n === 0) yearly.push({ year: k / n, balance });
    }
    const contributions = p + c * 12 * y;
    return { error: null as string | null, balance, contributions, interest: balance - contributions, yearly };
  }, [principal, rate, years, freq, monthly]);

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid3}>
          <NumField label="Initial principal" value={principal} onChange={setPrincipal} min="0" />
          <NumField label="Annual interest rate" value={rate} onChange={setRate} suffix="%" min="0" />
          <NumField label="Years" value={years} onChange={setYears} min="0" />
        </div>
        <div className={grid2}>
          <SelectField label="Compounding frequency" value={freq} onChange={setFreq} options={FREQUENCIES} />
          <NumField label="Monthly contribution" value={monthly} onChange={setMonthly} min="0" />
        </div>
      </div>
      <CalcError message={r.error} />
      {!r.error && r.balance !== undefined && (
        <ResultPanel copyText={`Future value: ${fmt(r.balance)} (contributed ${fmt(r.contributions!)}, interest earned ${fmt(r.interest!)}).`}>
          <Stat hero label="Future value" value={fmt(r.balance)} sub={`after ${years} years at ${rate}%`} />
          <div className={grid3}>
            <Stat label="Total contributed" value={fmt(r.contributions!)} />
            <Stat label="Interest earned" value={fmt(r.interest!)} />
            <Stat label="Growth multiple" value={r.contributions! > 0 ? `${fmt(r.balance / r.contributions!, 2)}×` : '—'} />
          </div>
          {r.yearly!.length > 1 && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm tabular-nums">
                <thead><tr className="border-b border-neutral-200 text-left dark:border-neutral-800">
                  <th className="py-2 pr-4">End of year</th><th className="py-2">Balance</th></tr></thead>
                <tbody>
                  {r.yearly!.filter((_, idx) => r.yearly!.length <= 15 || idx % Math.ceil(r.yearly!.length / 15) === 0 || idx === r.yearly!.length - 1)
                    .map((row) => (
                      <tr key={row.year} className="border-b border-neutral-100 dark:border-neutral-800/60">
                        <td className="py-2 pr-4">{row.year}</td><td className="py-2">{fmt(row.balance)}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}
          <p className="text-sm opacity-70">Contributions are added at the end of each compounding period. Returns are assumed constant; this is not financial advice.</p>
        </ResultPanel>
      )}
    </div>
  );
}
