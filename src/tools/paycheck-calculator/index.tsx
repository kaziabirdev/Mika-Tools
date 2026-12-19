import { useMemo, useState } from 'react';
import { CalcError, fmt, grid3, num, NumField, ResultPanel, SelectField, Stat } from '../../components/calc';

export default function PaycheckCalculator() {

 const [salary,setSalary]=useState('72000');const [periods,setPeriods]=useState('26');const [taxPct,setTaxPct]=useState('18');
 const [otherPct,setOtherPct]=useState('5');const [fixed,setFixed]=useState('100');
 const r=useMemo(()=>{const S=num(salary),p=Number(periods),tx=num(taxPct),o=num(otherPct),F=num(fixed);
  if(S===null||tx===null||o===null||F===null)return{error:'Fill in every field.'};
  if(S<=0||tx<0||o<0||tx+o>=100||F<0)return{error:'Salary must be positive and total percentage deductions under 100%.'};
  const gross=S/p,tax=gross*tx/100,other=gross*o/100,net=gross-tax-other-F;
  if(net<0)return{error:'Deductions exceed gross pay.'};
  return{error:null,gross,tax,other,net,annualNet:net*p};},[salary,periods,taxPct,otherPct,fixed]);
 return(<div className="space-y-5"><div className="panel space-y-4"><div className={grid3}>
  <NumField label="Gross annual salary" value={salary} onChange={setSalary} min="0"/>
  <SelectField label="Pay frequency" value={periods} onChange={setPeriods} options={[{value:'52',label:'Weekly (52)'},{value:'26',label:'Biweekly (26)'},{value:'24',label:'Semi-monthly (24)'},{value:'12',label:'Monthly (12)'}]}/>
  <NumField label="Taxes withheld" value={taxPct} onChange={setTaxPct} suffix="% of gross" min="0"/>
  <NumField label="Other % deductions (pension etc.)" value={otherPct} onChange={setOtherPct} suffix="% of gross" min="0"/>
  <NumField label="Fixed deductions per paycheck" value={fixed} onChange={setFixed} min="0"/></div><CalcError message={r.error}/></div>
  {!r.error&&r.net!==undefined&&(<ResultPanel copyText={`Take-home pay ${fmt(r.net)} per paycheck (${fmt(r.annualNet!)}/year) from gross ${fmt(r.gross!)}/paycheck`}>
   <div className={grid3}><Stat hero label="Net pay per paycheck" value={fmt(r.net)} sub={`${fmt(r.annualNet!)} per year`}/>
   <Stat label="Gross per paycheck" value={fmt(r.gross!)}/><Stat label="Deductions" value={fmt(r.tax!+r.other!+ (num(fixed)??0))} sub={`tax ${fmt(r.tax!)} + other ${fmt(r.other!)} + fixed`}/></div>
   <p className="text-xs opacity-60">You supply the deduction percentages — this is a planning estimate, not a tax calculation for any specific country.</p></ResultPanel>)}</div>);

}
