import { useMemo, useState } from 'react';
import { CalcError, fmt, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
import { Note } from '../../components/batch27';
export default function RentVsBuyCalculator() {
  const [rent, setRent] = useState('1500');
  const [rentUp, setRentUp] = useState('3');
  const [price, setPrice] = useState('400000');
  const [downPct, setDownPct] = useState('20');
  const [rate, setRate] = useState('6.5');
  const [years, setYears] = useState('10');
  const [apprec, setApprec] = useState('3');
  const r = useMemo(() => {
    const R0 = num(rent), RU = num(rentUp), P = num(price), DP = num(downPct), IR = num(rate), Y = num(years), AP = num(apprec);
    if ([R0, RU, P, DP, IR, Y, AP].some((v) => v === null)) return { error: 'Fill in every field.' };
    if (R0! <= 0 || P! <= 0 || DP! < 0 || DP! >= 100 || IR! < 0 || Y! < 1 || Y! > 40) return { error: 'Rent and price must be more than 0; years 1–40; down payment under 100%.' };
    const y = Math.round(Y!);
    let rentTotal = 0;
    for (let k = 0; k < y; k++) rentTotal += R0! * Math.pow(1 + RU! / 100, k) * 12;
    const down = (P! * DP!) / 100, loan = P! - down, closing = P! * 0.02;
    const i = IR! / 100 / 12, n = 360;
    const pay = i === 0 ? loan / n : (loan * i) / (1 - Math.pow(1 + i, -n));
    let bal = loan;
    for (let m = 0; m < y * 12 && bal > 0; m++) bal -= Math.min(pay - bal * i, bal);
    const taxInsMaint = (P! * 0.011 + 1200 + P! * 0.01) * y;
    const sale = P! * Math.pow(1 + AP! / 100, y);
    const equity = sale * 0.94 - Math.max(0, bal);
    const buyNet = down + closing + pay * y * 12 + taxInsMaint - equity;
    return { error: null, rentTotal, buyNet, pay, equity, sale, diff: rentTotal - buyNet, y };
  }, [rent, rentUp, price, downPct, rate, years, apprec]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid3}>
          <NumField label="Monthly rent" value={rent} onChange={setRent} min="0" />
          <NumField label="Rent increase / year" value={rentUp} onChange={setRentUp} suffix="%" min="0" />
          <NumField label="Home price" value={price} onChange={setPrice} min="0" />
          <NumField label="Down payment" value={downPct} onChange={setDownPct} suffix="%" min="0" />
          <NumField label="Mortgage rate (30-yr)" value={rate} onChange={setRate} suffix="%" min="0" />
          <NumField label="Years you will stay" value={years} onChange={setYears} suffix="years" min="1" />
          <NumField label="Home appreciation / year" value={apprec} onChange={setApprec} suffix="%" />
        </div>
        <CalcError message={r.error} />
      </div>
      {!r.error && r.rentTotal !== undefined && (
        <ResultPanel copyText={`Over ${r.y} years: renting costs ${fmt(r.rentTotal)}, buying net cost ${fmt(r.buyNet!)} — ${r.diff! >= 0 ? 'buying' : 'renting'} is cheaper by ${fmt(Math.abs(r.diff!))} on these assumptions`}>
          <div className={grid3}>
            <Stat hero label={r.diff! >= 0 ? 'Buying wins by' : 'Renting wins by'} value={fmt(Math.abs(r.diff!))} sub={`over ${r.y} years, on these assumptions`} />
            <Stat label="Total rent paid" value={fmt(r.rentTotal)} sub="with yearly increases" />
            <Stat label="Net cost of buying" value={fmt(r.buyNet!)} sub={`P&I ${fmt(r.pay!)}/mo, equity back ${fmt(r.equity!)}`} />
          </div>
          <Note>Assumptions are labelled and simple: 2% closing costs, property tax 1.1% of price/yr, insurance 1,200/yr, maintenance 1%/yr, 6% selling costs, no investment return on the down payment if renting. Change the inputs to test sensitivity — this is an estimate, not financial advice.</Note>
        </ResultPanel>
      )}
    </div>
  );
}
