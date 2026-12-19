import { useMemo, useState } from 'react';
import { CalcError, fmt, fmtTrim, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
import { Note } from '../../components/batch27';
const pmt = (L: number, rate: number, years: number) => {
  const i = rate / 100 / 12, n = Math.round(years * 12);
  return i === 0 ? L / n : (L * i) / (1 - Math.pow(1 + i, -n));
};
export default function MortgagePointsCalculator() {
  const [loan, setLoan] = useState('320000');
  const [rateNo, setRateNo] = useState('6.75');
  const [ratePts, setRatePts] = useState('6.5');
  const [points, setPoints] = useState('1');
  const [years, setYears] = useState('30');
  const r = useMemo(() => {
    const L = num(loan), A = num(rateNo), B = num(ratePts), P = num(points), Y = num(years);
    if ([L, A, B, P, Y].some((v) => v === null)) return { error: 'Fill in every field.' };
    if (L! <= 0 || A! < 0 || B! < 0 || P! < 0 || Y! < 1 || Y! > 50) return { error: 'Loan must be more than 0; rates and points cannot be negative.' };
    const payNo = pmt(L!, A!, Y!), payPts = pmt(L!, B!, Y!);
    const cost = (L! * P!) / 100, saving = payNo - payPts;
    if (saving <= 0) return { error: 'The points rate is not lower, so points never break even.' };
    const breakEven = cost / saving;
    return { error: null, payNo, payPts, cost, saving, breakEven };
  }, [loan, rateNo, ratePts, points, years]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid3}>
          <NumField label="Loan amount" value={loan} onChange={setLoan} min="0" />
          <NumField label="Rate with no points" value={rateNo} onChange={setRateNo} suffix="%" min="0" />
          <NumField label="Rate with points" value={ratePts} onChange={setRatePts} suffix="%" min="0" />
          <NumField label="Points bought" value={points} onChange={setPoints} suffix="pts" min="0" />
          <NumField label="Term" value={years} onChange={setYears} suffix="years" min="1" />
        </div>
        <CalcError message={r.error} />
      </div>
      {!r.error && r.breakEven !== undefined && (
        <ResultPanel copyText={`Points cost ${fmt(r.cost!)}, save ${fmt(r.saving!)}/month, break-even ${fmtTrim(r.breakEven, 1)} months`}>
          <div className={grid3}>
            <Stat hero label="Break-even" value={`${fmtTrim(r.breakEven, 1)} months`} sub={`about ${fmtTrim(r.breakEven / 12, 1)} years in the home`} />
            <Stat label="Cost of points" value={fmt(r.cost!)} sub="paid at closing" />
            <Stat label="Monthly saving" value={fmt(r.saving!)} sub={`${fmt(r.payNo!)} → ${fmt(r.payPts!)}`} />
          </div>
          <Note>One point = 1% of the loan amount. Points only pay off if you keep the loan past break-even without refinancing. Tax treatment varies — estimate only, not financial advice.</Note>
        </ResultPanel>
      )}
    </div>
  );
}
