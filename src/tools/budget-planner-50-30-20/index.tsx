import { useMemo, useState } from 'react';
import { CalcError, fmt, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
export default function BudgetPlanner() {
  const [income,setIncome]=useState('5000');
  const r = useMemo(() => {
    const I=num(income);
    if(I===null) return {error:'Enter your monthly take-home income.'};
    if(I<=0) return {error:'Income must be more than 0.'};
    return {error:null,needs:I*.5,wants:I*.3,savings:I*.2};
  }, [income]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <NumField label="Monthly take-home income" value={income} onChange={setIncome} min="0" />
        <CalcError message={r.error} />
      </div>
      {!r.error && r.needs!==undefined && (
        <ResultPanel copyText={`Needs ${fmt(r.needs)}, wants ${fmt(r.wants!)}, savings ${fmt(r.savings!)}`}>
          <div className={grid3}>
            <Stat hero label="Needs — 50%" value={fmt(r.needs)} sub="rent, bills, groceries, transport" />
            <Stat label="Wants — 30%" value={fmt(r.wants!)} sub="eating out, entertainment, travel" />
            <Stat label="Savings & debt — 20%" value={fmt(r.savings!)} sub="emergency fund, investing, extra debt payments" />
          </div>
          <p className="text-xs opacity-60">The 50/30/20 split is a popular guideline, not a rule — high housing costs may need a different split.</p>
        </ResultPanel>)}
    </div>
  );
}
