import { useMemo, useState } from 'react';
import { CalcError, fmt, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
import { Note } from '../../components/batch27';
export default function ClosingCostCalculator() {
  const [price, setPrice] = useState('400000');
  const [downPct, setDownPct] = useState('20');
  const [origPct, setOrigPct] = useState('1');
  const [titlePct, setTitlePct] = useState('0.5');
  const [appraisal, setAppraisal] = useState('500');
  const [prepaid, setPrepaid] = useState('3000');
  const r = useMemo(() => {
    const P = num(price), DP = num(downPct), O = num(origPct), T = num(titlePct), A = num(appraisal), PP = num(prepaid);
    if ([P, DP, O, T, A, PP].some((v) => v === null)) return { error: 'Fill in every field.' };
    if (P! <= 0 || DP! < 0 || DP! >= 100 || O! < 0 || T! < 0 || A! < 0 || PP! < 0) return { error: 'Price must be more than 0; percentages and fees cannot be negative.' };
    const loan = P! * (1 - DP! / 100);
    const items = [
      { label: 'Loan origination', value: (loan * O!) / 100 },
      { label: 'Title insurance & settlement', value: (P! * T!) / 100 },
      { label: 'Appraisal', value: A! },
      { label: 'Prepaid tax/insurance escrow', value: PP! },
      { label: 'Recording & misc fees (est.)', value: 500 },
    ];
    const total = items.reduce((s, x) => s + x.value, 0);
    return { error: null, loan, items, total, pct: (total / P!) * 100, cash: (P! * DP!) / 100 + total };
  }, [price, downPct, origPct, titlePct, appraisal, prepaid]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid3}>
          <NumField label="Home price" value={price} onChange={setPrice} min="0" />
          <NumField label="Down payment" value={downPct} onChange={setDownPct} suffix="%" min="0" />
          <NumField label="Origination fee" value={origPct} onChange={setOrigPct} suffix="% of loan" min="0" />
          <NumField label="Title & settlement" value={titlePct} onChange={setTitlePct} suffix="% of price" min="0" />
          <NumField label="Appraisal fee" value={appraisal} onChange={setAppraisal} min="0" />
          <NumField label="Prepaid tax/insurance" value={prepaid} onChange={setPrepaid} min="0" />
        </div>
        <CalcError message={r.error} />
      </div>
      {!r.error && r.total !== undefined && (
        <ResultPanel copyText={`Estimated closing costs ${fmt(r.total)} (${r.pct!.toFixed(2)}% of price); cash to close about ${fmt(r.cash!)} including down payment`}>
          <div className={grid3}>
            <Stat hero label="Estimated closing costs" value={fmt(r.total)} sub={`${r.pct!.toFixed(2)}% of the price`} />
            <Stat label="Cash to close" value={fmt(r.cash!)} sub="down payment + closing costs" />
            <Stat label="Loan amount" value={fmt(r.loan!)} />
          </div>
          <ul className="space-y-1 text-sm">
            {r.items!.map((x) => (
              <li key={x.label} className="flex justify-between border-t border-neutral-200 py-1 dark:border-neutral-800">
                <span>{x.label}</span><span className="tabular-nums">{fmt(x.value)}</span>
              </li>
            ))}
          </ul>
          <Note>Estimate only — closing costs commonly run 2–5% of the price and vary by lender, state and loan type. Your Loan Estimate from the lender is the authoritative figure.</Note>
        </ResultPanel>
      )}
    </div>
  );
}
