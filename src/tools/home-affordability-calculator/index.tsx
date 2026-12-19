import { useMemo, useState } from 'react';
import { CalcError, fmt, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
import { Note } from '../../components/batch27';
export default function HomeAffordabilityCalculator() {
  const [income, setIncome] = useState('90000');
  const [debts, setDebts] = useState('500');
  const [down, setDown] = useState('60000');
  const [rate, setRate] = useState('6.5');
  const [term, setTerm] = useState('30');
  const [taxIns, setTaxIns] = useState('450');
  const r = useMemo(() => {
    const I = num(income), D = num(debts), DN = num(down), IR = num(rate), T = num(term), TI = num(taxIns);
    if ([I, D, DN, IR, T, TI].some((v) => v === null)) return { error: 'Fill in every field.' };
    if (I! <= 0 || D! < 0 || DN! < 0 || IR! < 0 || T! < 1 || T! > 50 || TI! < 0) return { error: 'Income must be more than 0; other values cannot be negative.' };
    const monthly = I! / 12;
    const housingCap = Math.min(monthly * 0.28, monthly * 0.36 - D!);
    const pi = housingCap - TI!;
    if (pi <= 0) return { error: 'Tax/insurance alone exceed the 28/36 housing budget — a larger income or smaller tax/insurance estimate is needed.' };
    const i = IR! / 100 / 12, n = Math.round(T! * 12);
    const loan = i === 0 ? pi * n : (pi * (1 - Math.pow(1 + i, -n))) / i;
    return { error: null, housingCap, pi, loan, price: loan + DN!, monthly };
  }, [income, debts, down, rate, term, taxIns]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid3}>
          <NumField label="Gross annual income" value={income} onChange={setIncome} min="0" />
          <NumField label="Monthly debt payments" value={debts} onChange={setDebts} min="0" />
          <NumField label="Down payment saved" value={down} onChange={setDown} min="0" />
          <NumField label="Mortgage rate" value={rate} onChange={setRate} suffix="%" min="0" />
          <NumField label="Term" value={term} onChange={setTerm} suffix="years" min="1" />
          <NumField label="Tax + insurance + HOA / month" value={taxIns} onChange={setTaxIns} min="0" />
        </div>
        <CalcError message={r.error} />
      </div>
      {!r.error && r.price !== undefined && (
        <ResultPanel copyText={`Affordable home price about ${fmt(r.price)} (loan ${fmt(r.loan!)}, P&I ${fmt(r.pi!)}/mo) by the 28/36 rule`}>
          <div className={grid3}>
            <Stat hero label="Affordable home price" value={fmt(r.price)} sub="down payment + maximum loan" />
            <Stat label="Maximum loan" value={fmt(r.loan!)} sub={`P&I budget ${fmt(r.pi!)}/mo`} />
            <Stat label="Housing budget (28/36)" value={`${fmt(r.housingCap!)}/mo`} sub={`of ${fmt(r.monthly!)} gross monthly income`} />
          </div>
          <Note>The 28/36 rule is a lender guideline: housing ≤28% of gross income and housing + debts ≤36%. Lenders also check credit, reserves and the actual tax/insurance bill. Estimate only.</Note>
        </ResultPanel>
      )}
    </div>
  );
}
