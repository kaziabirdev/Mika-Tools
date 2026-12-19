import { useMemo, useState } from 'react';
import { CalcError, fmt, fmtTrim, grid2, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
export default function EmergencyFundCalculator() {
  const [expenses,setExpenses]=useState('2500'); const [months,setMonths]=useState('6'); const [current,setCurrent]=useState('5000'); const [save,setSave]=useState('500');
  const r = useMemo(() => {
    const E=num(expenses),M=num(months),C=num(current)??0,S=num(save)??0;
    if(E===null||M===null) return {error:'Enter monthly essential expenses and months of cover.'};
    if(E<=0||M<=0||C<0||S<0) return {error:'Expenses and months must be more than 0.'};
    const target=E*M, gap=Math.max(0,target-C);
    const monthsToGoal=gap===0?0:(S>0?Math.ceil(gap/S):null);
    return {error:null,target,gap,monthsToGoal,covered:C/E};
  }, [expenses, months, current, save]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid2}>
          <NumField label="Monthly essential expenses" value={expenses} onChange={setExpenses} min="0" />
          <NumField label="Months of cover" value={months} onChange={setMonths} suffix="months" min="0" />
          <NumField label="Already saved" value={current} onChange={setCurrent} min="0" />
          <NumField label="Save per month" value={save} onChange={setSave} min="0" />
        </div>
        <CalcError message={r.error} />
      </div>
      {!r.error && r.target!==undefined && (
        <ResultPanel copyText={`Emergency fund target ${fmt(r.target)}, still need ${fmt(r.gap!)}`}>
          <div className={grid3}>
            <Stat hero label="Fund target" value={fmt(r.target)} />
            <Stat label="Still to save" value={fmt(r.gap!)} sub={r.monthsToGoal===null?'add a monthly saving amount':`about ${r.monthsToGoal} months at your saving rate`} />
            <Stat label="Cover you have now" value={`${fmtTrim(r.covered!,2)} months`} />
          </div>
          <p className="text-xs opacity-60">3–6 months of essential expenses is a common guideline, not a rule — the right amount depends on job security and dependants.</p>
        </ResultPanel>)}
    </div>
  );
}
