import { useMemo, useState } from 'react';
import { CalcError, fmt, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';

export default function AutoLoanCalculator() {

 const [price,setPrice]=useState('30000');const [down,setDown]=useState('5000');const [trade,setTrade]=useState('2000');
 const [taxRate,setTaxRate]=useState('6');const [fees,setFees]=useState('500');const [apr,setApr]=useState('6');const [months,setMonths]=useState('60');
 const r=useMemo(()=>{const P=num(price),D=num(down),Tr=num(trade),tx=num(taxRate),F=num(fees),a=num(apr),n=num(months);
  if([P,D,Tr,tx,F,a,n].some(v=>v===null))return{error:'Fill in every field.'};
  if(P!<=0||D!<0||Tr!<0||tx!<0||F!<0||a!<0)return{error:'Amounts and rates cannot be negative.'};
  if(n!<1||n!>120)return{error:'Term must be 1–120 months.'};
  const tax=Math.max(0,P!-Tr!)*tx!/100;const loan=P!-D!-Tr!+tax+F!;
  if(loan<=0)return{error:'Down payment and trade-in already cover the price — no loan needed.'};
  const i=a!/100/12;const pay=i===0?loan/n!:(loan*i)/(1-Math.pow(1+i,-n!));
  return{error:null,tax,loan,pay,interest:pay*n!-loan,totalCost:D!+Tr!+pay*n!};},[price,down,trade,taxRate,fees,apr,months]);
 return(<div className="space-y-5"><div className="panel space-y-4"><div className={grid3}>
  <NumField label="Vehicle price" value={price} onChange={setPrice} min="0"/><NumField label="Down payment" value={down} onChange={setDown} min="0"/>
  <NumField label="Trade-in value" value={trade} onChange={setTrade} min="0"/><NumField label="Sales tax rate" value={taxRate} onChange={setTaxRate} suffix="%" min="0"/>
  <NumField label="Fees (title, dealer, etc.)" value={fees} onChange={setFees} min="0"/><NumField label="APR" value={apr} onChange={setApr} suffix="%" min="0"/>
  <NumField label="Loan term" value={months} onChange={setMonths} suffix="months" min="1"/></div><CalcError message={r.error}/></div>
  {!r.error&&r.pay!==undefined&&(<ResultPanel copyText={`Auto loan: amount financed ${fmt(r.loan!)}, payment ${fmt(r.pay)}/mo, total interest ${fmt(r.interest!)}`}>
   <div className={grid3}><Stat hero label="Monthly payment" value={fmt(r.pay)}/><Stat label="Amount financed" value={fmt(r.loan!)} sub={`incl. sales tax ${fmt(r.tax!)}`}/>
   <Stat label="Total interest" value={fmt(r.interest!)}/></div>
   <p className="text-xs opacity-60">Sales tax is calculated on price minus trade-in (rules vary by region). Estimate only — excludes insurance and any lender add-ons.</p></ResultPanel>)}</div>);

}
