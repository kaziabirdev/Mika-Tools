import { useMemo, useState } from 'react';
import { CalcError, fmt, fmtTrim, grid2, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';

export default function SeverancePayCalculator() {

 const [weekly,setWeekly]=useState('1200');const [years,setYears]=useState('8');const [weeksPerYear,setWeeksPerYear]=useState('1');const [extra,setExtra]=useState('2');
 const r=useMemo(()=>{const W=num(weekly),Y=num(years),wpy=num(weeksPerYear),E=num(extra);
  if([W,Y,wpy,E].some(v=>v===null))return{error:'Fill in every field.'};
  if(W!<=0||Y!<0||wpy!<0||E!<0)return{error:'Weekly pay must be positive; the rest cannot be negative.'};
  const weeks=Y!*wpy!+E!,total=W!*weeks;
  return{error:null,weeks,total,months:weeks*12/52};},[weekly,years,weeksPerYear,extra]);
 return(<div className="space-y-5"><div className="panel space-y-4"><div className={grid2}>
  <NumField label="Weekly pay (gross)" value={weekly} onChange={setWeekly} min="0"/><NumField label="Years of service" value={years} onChange={setYears} suffix="years" min="0"/>
  <NumField label="Severance weeks per year of service" value={weeksPerYear} onChange={setWeeksPerYear} suffix="weeks" min="0"/>
  <NumField label="Extra weeks (notice etc., optional)" value={extra} onChange={setExtra} suffix="weeks" min="0"/></div><CalcError message={r.error}/></div>
  {!r.error&&r.total!==undefined&&(<ResultPanel copyText={`Estimated severance ${fmt(r.total)} (${fmtTrim(r.weeks!,2)} weeks of pay)`}>
   <div className={grid3}><Stat hero label="Estimated severance pay" value={fmt(r.total)}/>
   <Stat label="Weeks of pay" value={fmtTrim(r.weeks!,2)}/><Stat label="Months of salary equivalent" value={fmt(r.months!,2)}/></div>
   <p className="text-xs opacity-60">Estimate using the formula you enter. Actual entitlement depends on your contract and local law — this is not legal advice.</p></ResultPanel>)}</div>);

}
