import { useMemo, useState } from 'react';
import { CalcError, fmt, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
export default function CommissionCalculator() {
  const [sales,setSales]=useState('50000'); const [t1,setT1]=useState('10000'); const [r1,setR1]=useState('5'); const [t2,setT2]=useState('30000'); const [r2,setR2]=useState('8'); const [r3,setR3]=useState('10');
  const r = useMemo(() => {
    const S=num(sales),T1=num(t1),R1=num(r1),T2=num(t2),R2=num(r2),R3=num(r3);
    if([S,T1,R1,T2,R2,R3].some(v=>v===null)) return {error:'Enter sales, tier thresholds and rates.'};
    if(S!<0||T1!<0||T2!<=T1!||[R1,R2,R3].some(v=>v!<0)) return {error:'Second threshold must be above the first; values cannot be negative.'};
    const a=Math.min(S!,T1!)*R1!/100;
    const b=Math.max(0,Math.min(S!,T2!)-T1!)*R2!/100;
    const c=Math.max(0,S!-T2!)*R3!/100;
    const total=a+b+c;
    return {error:null,a,b,c,total,effective:S!>0?total/S!*100:0};
  }, [sales, t1, r1, t2, r2, r3]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid3}>
          <NumField label="Total sales" value={sales} onChange={setSales} min="0" />
          <NumField label="Tier 1 up to" value={t1} onChange={setT1} min="0" />
          <NumField label="Tier 1 rate" value={r1} onChange={setR1} suffix="%" min="0" />
          <NumField label="Tier 2 up to" value={t2} onChange={setT2} min="0" />
          <NumField label="Tier 2 rate" value={r2} onChange={setR2} suffix="%" min="0" />
          <NumField label="Above tier 2 rate" value={r3} onChange={setR3} suffix="%" min="0" />
        </div>
        <CalcError message={r.error} />
      </div>
      {!r.error && r.total!==undefined && (
        <ResultPanel copyText={`Commission ${fmt(r.total)} (${fmt(r.effective!)}% effective)`}>
          <div className={grid3}>
            <Stat hero label="Total commission" value={fmt(r.total)} sub={`${fmt(r.effective!)}% effective rate`} />
            <Stat label="Tier 1 + tier 2" value={`${fmt(r.a!)} + ${fmt(r.b!)}`} />
            <Stat label="Top tier" value={fmt(r.c!)} />
          </div>
          <p className="text-xs opacity-60">Tiered (marginal) commission: each rate applies only to sales inside its tier.</p>
        </ResultPanel>)}
    </div>
  );
}
