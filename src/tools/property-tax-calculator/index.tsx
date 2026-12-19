import { useMemo, useState } from 'react';
import { CalcError, fmt, grid2, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';

export default function PropertyTaxCalculator() {

 const [value,setValue]=useState('400000');const [assessedPct,setAssessedPct]=useState('80');const [exemption,setExemption]=useState('25000');const [rate,setRate]=useState('1.25');
 const r=useMemo(()=>{const V=num(value),ap=num(assessedPct),E=num(exemption),a=num(rate);
  if([V,ap,E,a].some(v=>v===null))return{error:'Fill in every field.'};
  if(V!<=0||ap!<0||ap!>200||E!<0||a!<0)return{error:'Check the values — assessed ratio is typically 0–100%.'};
  const assessed=V!*ap!/100,taxable=Math.max(0,assessed-E!),tax=taxable*a!/100;
  return{error:null,assessed,taxable,tax,monthly:tax/12,effective:tax/V!*100};},[value,assessedPct,exemption,rate]);
 return(<div className="space-y-5"><div className="panel space-y-4"><div className={grid2}>
  <NumField label="Market value of property" value={value} onChange={setValue} min="0"/><NumField label="Assessed value ratio" value={assessedPct} onChange={setAssessedPct} suffix="%" min="0"/>
  <NumField label="Exemption amount" value={exemption} onChange={setExemption} min="0"/><NumField label="Tax rate" value={rate} onChange={setRate} suffix="%" min="0"/>
  </div><CalcError message={r.error}/></div>
  {!r.error&&r.tax!==undefined&&(<ResultPanel copyText={`Property tax ${fmt(r.tax)}/year (${fmt(r.monthly!)}/month), taxable value ${fmt(r.taxable!)}`}>
   <div className={grid3}><Stat hero label="Annual property tax" value={fmt(r.tax)} sub={`${fmt(r.monthly!)} per month`}/>
   <Stat label="Taxable value" value={fmt(r.taxable!)} sub={`assessed ${fmt(r.assessed!)} minus exemption`}/>
   <Stat label="Effective rate" value={`${fmt(r.effective!,3)}%`} sub="of market value"/></div>
   <p className="text-xs opacity-60">Simplified estimate using your own assessment ratio, exemption and rate — actual bills may include multiple levies and caps.</p></ResultPanel>)}</div>);

}
