import { useMemo, useState } from 'react';
import { CalcError, fmt, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
function loan(p:number,annual:number,years:number,fees:number){const n=Math.round(years*12),r=annual/100/12;
 const pay=r===0?p/n:p*r/(1-Math.pow(1+r,-n));const total=pay*n+fees;return{pay,total,interest:pay*n-p,cost:total-p};}
export default function LoanComparisonCalculator(){
 const [pa,setPa]=useState('20000');const[ra,setRa]=useState('5');const[ya,setYa]=useState('5');const[fa,setFa]=useState('0');
 const [pb,setPb]=useState('20000');const[rb,setRb]=useState('4.5');const[yb,setYb]=useState('5');const[fb,setFb]=useState('500');
 const r=useMemo(()=>{const vals=[pa,ra,ya,fa,pb,rb,yb,fb].map(num);if(vals.some(v=>v===null))return{error:'Enter both loans completely.'};
 const [PA,RA,YA,FA,PB,RB,YB,FB]=vals as number[];
 if(PA<=0||PB<=0||YA<=0||YB<=0)return{error:'Principal and term must be above 0.'};
 if(RA<0||RB<0||FA<0||FB<0)return{error:'Rates and fees cannot be negative.'};
 const A=loan(PA,RA,YA,FA),B=loan(PB,RB,YB,FB);const diff=Math.abs(A.total-B.total);
 const winner=A.total===B.total?'Tie':A.total<B.total?'Loan A':'Loan B';
 return{error:null,A,B,diff,winner};},[pa,ra,ya,fa,pb,rb,yb,fb]);
 const fields=(title:string,p:string,setP:(v:string)=>void,rate:string,setRate:(v:string)=>void,y:string,setY:(v:string)=>void,f:string,setF:(v:string)=>void)=>(
  <div className="space-y-4"><h3 className="font-bold">{title}</h3>
  <NumField label={`${title} principal`} value={p} onChange={setP} min="0"/>
  <NumField label={`${title} annual rate`} value={rate} onChange={setRate} suffix="%" min="0"/>
  <NumField label={`${title} term`} value={y} onChange={setY} suffix="years" min="0"/>
  <NumField label={`${title} upfront fees`} value={f} onChange={setF} min="0"/></div>);
 return <div className="space-y-5"><div className="panel space-y-4"><div className="grid gap-6 sm:grid-cols-2">
 {fields('Loan A',pa,setPa,ra,setRa,ya,setYa,fa,setFa)}
 {fields('Loan B',pb,setPb,rb,setRb,yb,setYb,fb,setFb)}
 </div><CalcError message={r.error}/></div>
 {!r.error&&r.A&&r.B&&<ResultPanel copyText={`${r.winner} cheaper by ${fmt(r.diff!)}; A total ${fmt(r.A.total)}, B total ${fmt(r.B.total)}`}><div className={grid3}>
 <Stat hero label="Cheaper overall" value={r.winner!} sub={`saves ${fmt(r.diff!)} in total cost`}/>
 <Stat label="Loan A" value={`${fmt(r.A.pay)} / month`} sub={`total ${fmt(r.A.total)} · interest ${fmt(r.A.interest)}`}/>
 <Stat label="Loan B" value={`${fmt(r.B.pay)} / month`} sub={`total ${fmt(r.B.total)} · interest ${fmt(r.B.interest)}`}/>
 </div><p className="text-sm opacity-70">Total includes upfront fees. A lower monthly payment over a longer term can still cost more overall.</p></ResultPanel>}</div>;
}
