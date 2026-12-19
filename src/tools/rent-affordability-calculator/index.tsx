import { useMemo, useState } from 'react';
import { CalcError, fmt, grid2, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';

export default function RentAffordabilityCalculator() {
  const [income, setIncome] = useState('5000');
  const [debts, setDebts] = useState('400');
  const r = useMemo(() => {
    const I = num(income), D = num(debts);
    if (I === null || D === null) return { error: 'Enter monthly income and monthly debts.' };
    if (I <= 0) return { error: 'Income must be greater than zero.' };
    if (D < 0) return { error: 'Debts cannot be negative.' };
    return {
      error: null,
      r25: I * 0.25, r30: I * 0.30, r35: I * 0.35,
      // 36% total-debt guideline: housing + debts ≤ 36% of gross income
      dti: Math.max(0, I * 0.36 - D),
      yearly30: I * 0.30 * 12,
    };
  }, [income, debts]);

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid2}>
          <NumField label="Gross monthly income" value={income} onChange={setIncome} suffix="$" min="0" />
          <NumField label="Other monthly debts" value={debts} onChange={setDebts} suffix="$" min="0" />
        </div>
        <CalcError message={r.error} />
      </div>
      {!r.error && r.r30 !== undefined && (
        <ResultPanel copyText={`Affordable rent (30% rule): $${fmt(r.r30)} / month`}>
          <Stat hero label="Affordable rent — 30% rule" value={`$${fmt(r.r30)} / month`} sub={`$${fmt(r.yearly30!)} per year`} />
          <div className={grid3}>
            <Stat label="Conservative (25%)" value={`$${fmt(r.r25!)}`} />
            <Stat label="Stretch (35%)" value={`$${fmt(r.r35!)}`} />
            <Stat label="36% debt guideline" value={`$${fmt(r.dti!)}`} sub="after your other debts" />
          </div>
          <p className="text-xs opacity-60">
            Guideline only: the common 30%-of-gross-income rule. Include utilities, insurance and parking in
            your real housing cost, and weigh local prices, savings goals and job stability.
          </p>
        </ResultPanel>
      )}
    </div>
  );
}
