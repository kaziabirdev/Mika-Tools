import { useMemo, useState } from 'react';
import { CalcError, fmt, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';

export default function RetirementSavingsCalculator() {
  const [age, setAge] = useState('30');
  const [retireAge, setRetireAge] = useState('65');
  const [current, setCurrent] = useState('10000');
  const [monthly, setMonthly] = useState('500');
  const [ret, setRet] = useState('7');

  const r = useMemo(() => {
    const A = num(age), R = num(retireAge), C = num(current), M = num(monthly), annual = num(ret);
    if (A === null || R === null || C === null || M === null || annual === null)
      return { error: 'Fill in age, retirement age, current savings, monthly saving and expected return.' };
    if (R <= A) return { error: 'Retirement age must be greater than your current age.' };
    if (C < 0 || M < 0) return { error: 'Savings amounts cannot be negative.' };
    if (annual <= -100) return { error: 'Expected return must be above −100%.' };
    const months = Math.round((R - A) * 12);
    const i = annual / 100 / 12;
    const growth = Math.pow(1 + i, months);
    const fvCurrent = C * growth;
    const fvMonthly = i === 0 ? M * months : M * ((growth - 1) / i);
    const total = fvCurrent + fvMonthly;
    const contributed = C + M * months;
    // Monthly income if drawn over 25 years with no further growth (simple, labelled).
    const income25 = total / (25 * 12);
    return { error: null, total, contributed, earnings: total - contributed, months, income25 };
  }, [age, retireAge, current, monthly, ret]);

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid3}>
          <NumField label="Current age" value={age} onChange={setAge} suffix="years" min="0" />
          <NumField label="Retirement age" value={retireAge} onChange={setRetireAge} suffix="years" min="0" />
          <NumField label="Current savings" value={current} onChange={setCurrent} min="0" />
          <NumField label="Monthly saving" value={monthly} onChange={setMonthly} min="0" />
          <NumField label="Expected annual return" value={ret} onChange={setRet} suffix="%" />
        </div>
        <CalcError message={r.error} />
      </div>
      {!r.error && r.total !== undefined && (
        <ResultPanel copyText={`Projected retirement savings ${fmt(r.total)} (contributed ${fmt(r.contributed!)}, growth ${fmt(r.earnings!)})`}>
          <div className={grid3}>
            <Stat hero label="Projected savings at retirement" value={fmt(r.total)} sub={`after ${r.months} months of saving`} />
            <Stat label="You contribute" value={fmt(r.contributed!)} sub="current + monthly deposits" />
            <Stat label="Investment growth" value={fmt(r.earnings!)} sub="compounded monthly" />
            <Stat label="≈ Monthly income for 25 years" value={fmt(r.income25!)} sub="simple drawdown, no growth after retirement" />
          </div>
          <p className="text-xs opacity-60">
            Projection only — markets don't return a steady rate, and inflation, taxes and fees are not included.
            This is not financial advice.
          </p>
        </ResultPanel>
      )}
    </div>
  );
}
