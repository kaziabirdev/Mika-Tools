import { useMemo, useState } from 'react';
import { CalcError, fmt, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';

export default function StudentLoanCalculator() {

 const [bal,setBal]=useState('30000');const [rate,setRate]=useState('5');const [pay,setPay]=useState('350');
 const r=useMemo(()=>{const B=num(bal),a=num(rate),P=num(pay);
  if(B===null||a===null||P===null)return{error:'Enter balance, interest rate and monthly payment.'};
  if(B<=0||a<0||P<=0)return{error:'Balance and payment must be positive; rate cannot be negative.'};
  const i=a/100/12;if(P<=B*i)return{error:'Payment does not cover the monthly interest — the balance would never fall.'};
  let b=B,interest=0,months=0;while(b>0.005&&months<1200){const intr=b*i;interest+=intr;b=b+intr-Math.min(P,b+intr);months++;}
  const d=new Date();d.setMonth(d.getMonth()+months);
  return{error:null,months,interest,total:B+interest,date:d.toLocaleDateString('en-US',{month:'long',year:'numeric'})};},[bal,rate,pay]);
 return(<div className="space-y-5"><div className="panel space-y-4"><div className={grid3}>
  <NumField label="Loan balance" value={bal} onChange={setBal} min="0"/><NumField label="Interest rate (annual)" value={rate} onChange={setRate} suffix="%" min="0"/>
  <NumField label="Monthly payment" value={pay} onChange={setPay} min="0"/></div><CalcError message={r.error}/></div>
  {!r.error&&r.months!==undefined&&(<ResultPanel copyText={`Student loan payoff: ${r.months} months, total interest ${fmt(r.interest!)}, debt-free ${r.date}`}>
   <div className={grid3}><Stat hero label="Time to pay off" value={`${r.months} months`} sub={`${fmt(r.months!/12,1)} years — debt-free ${r.date}`}/>
   <Stat label="Total interest" value={fmt(r.interest!)}/><Stat label="Total paid" value={fmt(r.total!)}/></div>
   <p className="text-xs opacity-60">Assumes a fixed rate and the same payment every month, with no fees or forbearance.</p></ResultPanel>)}</div>);

}
