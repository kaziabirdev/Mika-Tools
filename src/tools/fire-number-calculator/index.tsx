import { useMemo, useState } from 'react';
import { CalcError, fmt, fmtTrim, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
import { Note } from '../../components/batch27';
export default function FireNumberCalculator() {
  const [spending, setSpending] = useState('40000');
  const [wr, setWr] = useState('4');
  const [savings, setSavings] = useState('100000');
  const [monthly, setMonthly] = useState('1000');
  const [ret, setRet] = useState('7');
  const r = useMemo(() => {
    const S = num(spending), W = num(wr), A = num(savings), M = num(monthly), R = num(ret);
    if ([S, W, A, M, R].some((v) => v === null)) return { error: 'Fill in every field.' };
    if (S! <= 0 || W! <= 0 || W! > 20 || A! < 0 || M! < 0 || R! < 0) return { error: 'Spending and withdrawal rate must be more than 0; savings, monthly saving and return cannot be negative.' };
    const fire = S! / (W! / 100);
    const i = R! / 100 / 12;
    let months: number | null = null;
    if (A! >= fire) months = 0;
    else if (i === 0) months = M! > 0 ? (fire - A!) / M! : null;
    else if (M! > 0 || A! > 0) months = Math.log((fire * i + M!) / (A! * i + M!)) / Math.log(1 + i);
    return { error: null, fire, months, pct: Math.min(100, (A! / fire) * 100),
      at3: S! / 0.03, at5: S! / 0.05 };
  }, [spending, wr, savings, monthly, ret]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid3}>
          <NumField label="Annual spending in retirement" value={spending} onChange={setSpending} min="0" />
          <NumField label="Withdrawal rate" value={wr} onChange={setWr} suffix="%" min="0" />
          <NumField label="Current savings / investments" value={savings} onChange={setSavings} min="0" />
          <NumField label="Monthly saving" value={monthly} onChange={setMonthly} min="0" />
          <NumField label="Expected annual return" value={ret} onChange={setRet} suffix="%" min="0" />
        </div>
        <CalcError message={r.error} />
      </div>
      {!r.error && r.fire !== undefined && (
        <ResultPanel copyText={`FIRE number ${fmt(r.fire)} at a ${wr}% withdrawal rate; ${fmtTrim(r.pct!, 1)}% of the way there`}>
          <div className={grid3}>
            <Stat hero label="Your FIRE number" value={fmt(r.fire)} sub={`${fmtTrim(r.pct!, 1)}% already saved`} />
            <Stat label="Time to reach it" value={r.months === null ? 'Not on this path' : r.months === 0 ? 'Already there' : `${fmtTrim(r.months / 12, 1)} years`} sub={r.months ? `${Math.ceil(r.months)} months of saving + growth` : undefined} />
            <Stat label="At 3% / 5% withdrawal" value={`${fmt(r.at3!)} / ${fmt(r.at5!)}`} sub="more cautious / more aggressive" />
          </div>
          <Note>The 4% rule is a planning guideline from historical US market data, not a guarantee. Inflation, taxes, healthcare and sequence-of-returns risk can change the outcome — this is an estimate, not financial advice.</Note>
        </ResultPanel>
      )}
    </div>
  );
}
