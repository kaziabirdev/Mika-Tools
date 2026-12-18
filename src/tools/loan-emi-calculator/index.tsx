import { useMemo, useState } from 'react';
import { CalcError, ModeTabs, NumField, ResultPanel, Stat, fmt, grid3, num } from '../../components/calc';

export default function LoanEmiCalculator() {
  const [principal, setPrincipal] = useState('500000');
  const [rate, setRate] = useState('9');
  const [term, setTerm] = useState('5');
  const [termUnit, setTermUnit] = useState<'years' | 'months'>('years');

  const r = useMemo(() => {
    const p = num(principal); const annual = num(rate); const t = num(term);
    if (p === null || annual === null || t === null) return { error: 'Enter loan amount, interest rate and term.' as string | null };
    if (p <= 0) return { error: 'Loan amount must be greater than zero.' as string | null };
    if (annual < 0) return { error: 'Interest rate cannot be negative.' as string | null };
    const months = Math.round(termUnit === 'years' ? t * 12 : t);
    if (months < 1 || months > 600) return { error: 'Term must be between 1 month and 50 years.' as string | null };

    const i = annual / 1200;
    const emi = i === 0 ? p / months : (p * i * Math.pow(1 + i, months)) / (Math.pow(1 + i, months) - 1);
    const totalPaid = emi * months;
    const totalInterest = totalPaid - p;

    // Yearly amortization summary.
    const years: { year: number; principalPaid: number; interestPaid: number; balance: number }[] = [];
    let balance = p;
    for (let m = 1; m <= months; m++) {
      const interest = balance * i;
      const principalPart = emi - interest;
      balance = Math.max(0, balance - principalPart);
      const yi = Math.ceil(m / 12) - 1;
      years[yi] ??= { year: yi + 1, principalPaid: 0, interestPaid: 0, balance: 0 };
      years[yi].principalPaid += principalPart;
      years[yi].interestPaid += interest;
      years[yi].balance = balance;
    }
    return { error: null as string | null, emi, totalPaid, totalInterest, months, years };
  }, [principal, rate, term, termUnit]);

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid3}>
          <NumField label="Loan amount" value={principal} onChange={setPrincipal} min="0" />
          <NumField label="Annual interest rate" value={rate} onChange={setRate} suffix="%" min="0" />
          <NumField label="Term" value={term} onChange={setTerm} min="0" />
        </div>
        <ModeTabs value={termUnit} onChange={setTermUnit} options={[
          { value: 'years', label: 'Term in years' },
          { value: 'months', label: 'Term in months' },
        ]} />
      </div>
      <CalcError message={r.error} />
      {!r.error && r.emi !== undefined && (
        <ResultPanel copyText={`EMI: ${fmt(r.emi)} per month for ${r.months} months. Total paid: ${fmt(r.totalPaid!)} (interest ${fmt(r.totalInterest!)}).`}>
          <Stat hero label="Monthly payment (EMI)" value={fmt(r.emi)} sub={`${r.months} monthly payments`} />
          <div className={grid3}>
            <Stat label="Total interest" value={fmt(r.totalInterest!)} />
            <Stat label="Total amount paid" value={fmt(r.totalPaid!)} />
            <Stat label="Interest share" value={`${fmt((r.totalInterest! / r.totalPaid!) * 100, 1)}%`} sub="of total paid" />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm tabular-nums">
              <thead>
                <tr className="border-b border-neutral-200 text-left dark:border-neutral-800">
                  <th className="py-2 pr-4">Year</th><th className="py-2 pr-4">Principal paid</th>
                  <th className="py-2 pr-4">Interest paid</th><th className="py-2">Balance left</th>
                </tr>
              </thead>
              <tbody>
                {r.years!.map((y) => (
                  <tr key={y.year} className="border-b border-neutral-100 dark:border-neutral-800/60">
                    <td className="py-2 pr-4">{y.year}</td>
                    <td className="py-2 pr-4">{fmt(y.principalPaid)}</td>
                    <td className="py-2 pr-4">{fmt(y.interestPaid)}</td>
                    <td className="py-2">{fmt(y.balance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-sm opacity-70">Assumes a fixed rate with monthly compounding and equal monthly payments; fees and taxes are not included.</p>
        </ResultPanel>
      )}
    </div>
  );
}
