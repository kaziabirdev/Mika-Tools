import { useMemo, useState } from 'react';
import { CalcError, fmt, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';

export default function LeaseCalculator() {

 const [price,setPrice]=useState('35000');const [residPct,setResidPct]=useState('55');const [down,setDown]=useState('2000');
 const [months,setMonths]=useState('36');const [mf,setMf]=useState('0.00125');const [taxRate,setTaxRate]=useState('6');
 const r=useMemo(()=>{const P=num(price),rp=num(residPct),D=num(down),n=num(months),m=num(mf),tx=num(taxRate);
  if([P,rp,D,n,m,tx].some(v=>v===null))return{error:'Fill in every field.'};
  if(P!<=0||rp!<0||rp!>100||D!<0||m!<0||tx!<0)return{error:'Check the values — residual must be 0–100%.'};
  if(n!<1||n!>96)return{error:'Lease term must be 1–96 months.'};
  const residual=P!*rp!/100,cap=P!-D!;
  if(cap<=residual)return{error:'Capitalized cost is at or below the residual — lower the down payment.'};
  const dep=(cap-residual)/n!,rent=(cap+residual)*m!,pre=dep+rent,total=pre*(1+tx!/100);
  return{error:null,residual,dep,rent,total,due:D!+total,aprEquiv:m!*2400};},[price,residPct,down,months,mf,taxRate]);
 return(<div className="space-y-5"><div className="panel space-y-4"><div className={grid3}>
  <NumField label="Vehicle price (MSRP)" value={price} onChange={setPrice} min="0"/><NumField label="Residual value" value={residPct} onChange={setResidPct} suffix="% of price" min="0"/>
  <NumField label="Down payment / cap reduction" value={down} onChange={setDown} min="0"/><NumField label="Lease term" value={months} onChange={setMonths} suffix="months" min="1"/>
  <NumField label="Money factor" value={mf} onChange={setMf} min="0" step="0.00001"/><NumField label="Sales tax on payment" value={taxRate} onChange={setTaxRate} suffix="%" min="0"/>
  </div><CalcError message={r.error}/></div>
  {!r.error&&r.total!==undefined&&(<ResultPanel copyText={`Lease payment ${fmt(r.total)}/mo incl. tax; residual ${fmt(r.residual!)}`}>
   <div className={grid3}><Stat hero label="Monthly lease payment" value={fmt(r.total)} sub={`depreciation ${fmt(r.dep!)} + finance charge ${fmt(r.rent!)} + tax`}/>
   <Stat label="Residual value" value={fmt(r.residual!)}/><Stat label="Due at signing (est.)" value={fmt(r.due!)} sub={`down payment + first month · money factor ≈ ${fmt(r.aprEquiv!,2)}% APR`}/></div>
   <p className="text-xs opacity-60">Standard lease formula. Excludes acquisition/disposition fees, excess mileage and wear charges; tax treatment varies by region.</p></ResultPanel>)}</div>);

}
