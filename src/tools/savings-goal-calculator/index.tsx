import { useMemo, useState } from 'react';
import { CalcError, fmt, grid2, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
export default function SavingsGoalCalculator() {
  const [target,setTarget]=useState('12000'); const [months,setMonths]=useState('12'); const [rate,setRate]=useState('6'); const [current,setCurrent]=useState('0');
  const r = useMemo(() => {
    const T=num(target),M=num(months),R=num(rate),C=num(current)??0;
    if(T===null||M===null||R===null) return {error:'Enter target, months and annual return.'};
    if(T<=0||M<=0||R<0||C<0) return {error:'Target and months must be more than 0; values cannot be negative.'};
    const r=R/100/12; const grown=C*Math.pow(1+r,M); const gap=T-grown;
    const monthly=gap<=0?0:(r===0?gap/M:gap*r/(Math.pow(1+r,M)-1));
    return {error:null,monthly,grown,gap:Math.max(0,gap),totalSaved:monthly*M};
  }, [target, months, rate, current]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid2}>
          <NumField label="Savings target" value={target} onChange={setTarget} min="0" />
          <NumField label="Time to save" value={months} onChange={setMonths} suffix="months" min="0" />
          <NumField label="Annual return" value={rate} onChange={setRate} suffix="%" min="0" />
          <NumField label="Already saved (optional)" value={current} onChange={setCurrent} min="0" />
        </div>
        <CalcError message={r.error} />
      </div>
      {!r.error && r.monthly!==undefined && (
        <ResultPanel copyText={`Save ${fmt(r.monthly)} per month`}>
          <div className={grid3}>
            <Stat hero label="Save per month" value={fmt(r.monthly)} />
            <Stat label="You will deposit" value={fmt(r.totalSaved!)} />
            <Stat label="Current savings grow to" value={fmt(r.grown!)} sub="at the assumed return" />
          </div>
          <p className="text-xs opacity-60">Return is an assumption, not a guarantee. Deposits are assumed at each month end.</p>
        </ResultPanel>)}
    </div>
  );
}
