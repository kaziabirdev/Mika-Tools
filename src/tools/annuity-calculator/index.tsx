import { useMemo, useState } from 'react';
import { CalcError, fmt, grid2, grid3, num, NumField, ResultPanel, SelectField, Stat } from '../../components/calc';

export default function AnnuityCalculator() {

 const [pay,setPay]=useState('1000');const [rate,setRate]=useState('5');const [years,setYears]=useState('20');const [freq,setFreq]=useState('12');
 const r=useMemo(()=>{const P=num(pay),a=num(rate),Y=num(years),f=Number(freq);
  if(P===null||a===null||Y===null)return{error:'Enter payment, rate and years.'};
  if(P<=0||a<0||Y<=0||Y>100)return{error:'Payment and years must be positive (max 100 years).'};
  const i=a/100/f,n=Math.round(Y*f);
  const pv=i===0?P*n:P*(1-Math.pow(1+i,-n))/i;
  const fv=i===0?P*n:P*(Math.pow(1+i,n)-1)/i;
  return{error:null,pv,fv,paid:P*n,n};},[pay,rate,years,freq]);
 return(<div className="space-y-5"><div className="panel space-y-4"><div className={grid2}>
  <NumField label="Payment per period" value={pay} onChange={setPay} min="0"/><NumField label="Annual interest rate" value={rate} onChange={setRate} suffix="%" min="0"/>
  <NumField label="Duration" value={years} onChange={setYears} suffix="years" min="1"/>
  <SelectField label="Payment frequency" value={freq} onChange={setFreq} options={[{value:'12',label:'Monthly'},{value:'4',label:'Quarterly'},{value:'2',label:'Semi-annual'},{value:'1',label:'Yearly'}]}/>
  </div><CalcError message={r.error}/></div>
  {!r.error&&r.pv!==undefined&&(<ResultPanel copyText={`Annuity: present value ${fmt(r.pv)}, future value ${fmt(r.fv!)}, total payments ${fmt(r.paid!)}`}>
   <div className={grid3}><Stat hero label="Present value" value={fmt(r.pv)} sub="lump sum today worth the same stream"/>
   <Stat label="Future value" value={fmt(r.fv!)} sub="value at the end if invested"/>
   <Stat label="Total payments" value={fmt(r.paid!)} sub={`${r.n} payments`}/></div>
   <p className="text-xs opacity-60">Ordinary annuity (payment at the end of each period), fixed rate, before taxes and fees.</p></ResultPanel>)}</div>);

}
