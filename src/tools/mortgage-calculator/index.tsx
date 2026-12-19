import { useMemo, useState } from 'react';
import { CalcError, fmt, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';

export default function MortgageCalculator() {
  const [price, setPrice] = useState('375000');
  const [down, setDown] = useState('75000');
  const [rate, setRate] = useState('6');
  const [years, setYears] = useState('30');
  const [taxYear, setTaxYear] = useState('3600');
  const [insYear, setInsYear] = useState('1200');

  const r = useMemo(() => {
    const P0 = num(price), D = num(down), annual = num(rate), Y = num(years);
    const tax = num(taxYear) ?? 0, ins = num(insYear) ?? 0;
    if (P0 === null || D === null || annual === null || Y === null)
      return { error: 'Enter home price, down payment, interest rate and term.' };
    if (P0 <= 0 || D < 0 || D >= P0) return { error: 'Down payment must be less than the home price.' };
    if (annual < 0 || Y <= 0 || Y > 50) return { error: 'Rate must be 0% or more and term 1–50 years.' };
    if (tax < 0 || ins < 0) return { error: 'Tax and insurance cannot be negative.' };
    const loan = P0 - D;
    const i = annual / 100 / 12;
    const n = Math.round(Y * 12);
    const pi = i === 0 ? loan / n : (loan * i) / (1 - Math.pow(1 + i, -n));
    const monthlyTax = tax / 12, monthlyIns = ins / 12;
    // Yearly amortization summary
    const rows: { year: number; principal: number; interest: number; balance: number }[] = [];
    let balance = loan;
    for (let y = 1; y <= Math.ceil(n / 12); y++) {
      let pYear = 0, iYear = 0;
      for (let m = 0; m < 12 && balance > 0.005; m++) {
        const interest = balance * i;
        const principal = Math.min(pi - interest, balance);
        balance -= principal; pYear += principal; iYear += interest;
      }
      rows.push({ year: y, principal: pYear, interest: iYear, balance: Math.max(0, balance) });
    }
    return {
      error: null, loan, pi, monthlyTax, monthlyIns,
      total: pi + monthlyTax + monthlyIns,
      totalInterest: pi * n - loan, rows,
      downPct: (D / P0) * 100,
    };
  }, [price, down, rate, years, taxYear, insYear]);

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid3}>
          <NumField label="Home price" value={price} onChange={setPrice} min="0" />
          <NumField label="Down payment" value={down} onChange={setDown} min="0" />
          <NumField label="Interest rate (annual)" value={rate} onChange={setRate} suffix="%" min="0" />
          <NumField label="Term" value={years} onChange={setYears} suffix="years" min="1" />
          <NumField label="Property tax / year (optional)" value={taxYear} onChange={setTaxYear} min="0" />
          <NumField label="Home insurance / year (optional)" value={insYear} onChange={setInsYear} min="0" />
        </div>
        <CalcError message={r.error} />
      </div>
      {!r.error && r.pi !== undefined && (
        <ResultPanel copyText={`Mortgage: loan ${fmt(r.loan!)}, principal & interest ${fmt(r.pi)}/mo, total monthly ${fmt(r.total!)}, total interest ${fmt(r.totalInterest!)}`}>
          <div className={grid3}>
            <Stat hero label="Total monthly payment" value={fmt(r.total!)} sub={`P&I ${fmt(r.pi)} + tax ${fmt(r.monthlyTax!)} + insurance ${fmt(r.monthlyIns!)}`} />
            <Stat label="Loan amount" value={fmt(r.loan!)} sub={`${fmt(r.downPct!, 1)}% down`} />
            <Stat label="Total interest" value={fmt(r.totalInterest!)} sub="over the full term" />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm tabular-nums">
              <thead><tr className="text-left opacity-60">
                <th className="py-1 pr-4">Year</th><th className="py-1 pr-4">Principal paid</th>
                <th className="py-1 pr-4">Interest paid</th><th className="py-1">Balance</th>
              </tr></thead>
              <tbody>
                {r.rows!.map((row) => (
                  <tr key={row.year} className="border-t border-neutral-200 dark:border-neutral-800">
                    <td className="py-1 pr-4">{row.year}</td>
                    <td className="py-1 pr-4">{fmt(row.principal)}</td>
                    <td className="py-1 pr-4">{fmt(row.interest)}</td>
                    <td className="py-1">{fmt(row.balance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs opacity-60">Estimate only — excludes PMI, HOA fees and closing costs. Your lender's figures may differ.</p>
        </ResultPanel>
      )}
    </div>
  );
}
