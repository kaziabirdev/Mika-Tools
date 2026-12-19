import { useMemo, useState } from 'react';
import { CalcError, fmt, fmtTrim, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
import { Note } from '../../components/batch27';
export default function PmiCalculator() {
  const [price, setPrice] = useState('400000');
  const [downPct, setDownPct] = useState('10');
  const [rate, setRate] = useState('6.5');
  const [pmiRate, setPmiRate] = useState('0.5');
  const r = useMemo(() => {
    const P = num(price), DP = num(downPct), IR = num(rate), PR = num(pmiRate);
    if ([P, DP, IR, PR].some((v) => v === null)) return { error: 'Fill in every field.' };
    if (P! <= 0 || DP! < 0 || DP! >= 100 || IR! < 0 || PR! < 0) return { error: 'Price must be more than 0; percentages cannot be negative.' };
    const loan = P! * (1 - DP! / 100);
    const monthlyPmi = (loan * PR!) / 100 / 12;
    const i = IR! / 100 / 12, n = 360;
    const pay = i === 0 ? loan / n : (loan * i) / (1 - Math.pow(1 + i, -n));
    const monthsTo = (target: number) => {
      if (loan <= target) return 0;
      let bal = loan, m = 0;
      while (bal > target && m < n) { bal -= Math.min(pay - bal * i, bal); m++; }
      return m;
    };
    const m80 = monthsTo(P! * 0.8), m78 = monthsTo(P! * 0.78);
    return { error: null, loan, monthlyPmi, m80, m78, totalPmi: monthlyPmi * m80, ltv: 100 - DP! };
  }, [price, downPct, rate, pmiRate]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid3}>
          <NumField label="Home price" value={price} onChange={setPrice} min="0" />
          <NumField label="Down payment" value={downPct} onChange={setDownPct} suffix="%" min="0" />
          <NumField label="Mortgage rate (30-yr)" value={rate} onChange={setRate} suffix="%" min="0" />
          <NumField label="PMI rate / year" value={pmiRate} onChange={setPmiRate} suffix="% of loan" min="0" />
        </div>
        <CalcError message={r.error} />
      </div>
      {!r.error && r.monthlyPmi !== undefined && (
        <ResultPanel copyText={`PMI ${fmt(r.monthlyPmi)}/month; removable at 80% LTV in ${r.m80} months; total PMI about ${fmt(r.totalPmi!)}`}>
          <div className={grid3}>
            <Stat hero label="Monthly PMI" value={r.ltv! <= 80 ? '0.00' : fmt(r.monthlyPmi)} sub={r.ltv! <= 80 ? '20%+ down — no PMI needed' : `at ${fmtTrim(r.ltv!, 1)}% LTV`} />
            <Stat label="Request removal (80% LTV)" value={`${r.m80} months`} sub={`automatic at 78%: ${r.m78} months`} />
            <Stat label="Total PMI paid" value={fmt(r.totalPmi!)} sub="if removed at 80% LTV" />
          </div>
          <Note>PMI pricing depends on credit score and LTV — enter your quoted rate. On conventional loans you can request removal at 80% LTV and it terminates automatically at 78% (scheduled). Home appreciation may let you remove it sooner with a new appraisal. Estimate only.</Note>
        </ResultPanel>
      )}
    </div>
  );
}
