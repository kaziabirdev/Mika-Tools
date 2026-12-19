import { useMemo, useState } from 'react';
import { CalcError, fmt, grid2, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';

export default function RefinanceCalculator() {

 const [bal,setBal]=useState('250000');const [oldRate,setOldRate]=useState('7');const [oldYears,setOldYears]=useState('25');
 const [newRate,setNewRate]=useState('5.5');const [newYears,setNewYears]=useState('30');const [closing,setClosing]=useState('4000');
 const r=useMemo(()=>{const B=num(bal),o=num(oldRate),oy=num(oldYears),nw=num(newRate),ny=num(newYears),C=num(closing);
  if([B,o,oy,nw,ny,C].some(v=>v===null))return{error:'Fill in every field.'};
  if(B!<=0||o!<0||nw!<0||C!<0||oy!<=0||ny!<=0)return{error:'Balance and terms must be positive; rates and costs cannot be negative.'};
  const pmt=(P:number,a:number,n:number)=>{const i=a/100/12;return i===0?P/n:(P*i)/(1-Math.pow(1+i,-n));};
  const oldPay=pmt(B!,o!,Math.round(oy!*12)),newPay=pmt(B!,nw!,Math.round(ny!*12));
  const saving=oldPay-newPay;const breakEven=saving>0?C!/saving:null;
  return{error:null,oldPay,newPay,saving,breakEven,oldInterest:oldPay*Math.round(oy!*12)-B!,newInterest:newPay*Math.round(ny!*12)-B!};},
  [bal,oldRate,oldYears,newRate,newYears,closing]);
 return(<div className="space-y-5"><div className="panel space-y-4"><div className={grid3}>
  <NumField label="Remaining balance" value={bal} onChange={setBal} min="0"/><NumField label="Current rate" value={oldRate} onChange={setOldRate} suffix="%" min="0"/>
  <NumField label="Years left on current loan" value={oldYears} onChange={setOldYears} suffix="years" min="1"/>
  <NumField label="New rate" value={newRate} onChange={setNewRate} suffix="%" min="0"/><NumField label="New term" value={newYears} onChange={setNewYears} suffix="years" min="1"/>
  <NumField label="Closing costs" value={closing} onChange={setClosing} min="0"/></div><CalcError message={r.error}/></div>
  {!r.error&&r.newPay!==undefined&&(<ResultPanel copyText={`Refinance: ${fmt(r.oldPay!)}/mo → ${fmt(r.newPay)}/mo, saving ${fmt(r.saving!)}/mo`}>
   <div className={grid3}><Stat hero label="New monthly payment" value={fmt(r.newPay)} sub={`was ${fmt(r.oldPay!)}`}/>
   <Stat label="Monthly saving" value={fmt(r.saving!)}/>
   <Stat label="Break-even" value={r.breakEven===null||r.breakEven===undefined?'Never':`${fmt(r.breakEven,1)} months`} sub="closing costs ÷ monthly saving"/></div>
   <div className={grid2}><Stat label="Interest left on old loan" value={fmt(r.oldInterest!)}/><Stat label="Interest on new loan (full term)" value={fmt(r.newInterest!)}/></div>
   <p className="text-xs opacity-60">A longer new term can lower the payment while raising total interest — compare both figures. Excludes taxes, insurance and PMI.</p></ResultPanel>)}</div>);

}
