import { useMemo, useState } from 'react';
import { CalcError, fmt, grid2, grid3, num, NumField, ResultPanel, SelectField, Stat } from '../../components/calc';

export default function CdCalculator() {

 const [principal,setPrincipal]=useState('10000');const [rate,setRate]=useState('4.5');const [years,setYears]=useState('3');const [freq,setFreq]=useState('12');
 const r=useMemo(()=>{const P=num(principal),a=num(rate),Y=num(years),f=Number(freq);
  if(P===null||a===null||Y===null)return{error:'Enter deposit, rate and term.'};
  if(P<=0||a<0||Y<=0||Y>50)return{error:'Deposit and term must be positive (max 50 years).'};
  const maturity=P*Math.pow(1+a/100/f,Y*f);
  const apy=(Math.pow(1+a/100/f,f)-1)*100;
  return{error:null,maturity,interest:maturity-P,apy};},[principal,rate,years,freq]);
 return(<div className="space-y-5"><div className="panel space-y-4"><div className={grid2}>
  <NumField label="Deposit amount" value={principal} onChange={setPrincipal} min="0"/><NumField label="Nominal interest rate" value={rate} onChange={setRate} suffix="%" min="0"/>
  <NumField label="Term" value={years} onChange={setYears} suffix="years" min="0"/>
  <SelectField label="Compounding" value={freq} onChange={setFreq} options={[{value:'365',label:'Daily'},{value:'12',label:'Monthly'},{value:'4',label:'Quarterly'},{value:'1',label:'Yearly'}]}/>
  </div><CalcError message={r.error}/></div>
  {!r.error&&r.maturity!==undefined&&(<ResultPanel copyText={`CD maturity ${fmt(r.maturity)}, interest ${fmt(r.interest!)}, APY ${fmt(r.apy!)}%`}>
   <div className={grid3}><Stat hero label="Value at maturity" value={fmt(r.maturity)}/><Stat label="Interest earned" value={fmt(r.interest!)}/>
   <Stat label="APY" value={`${fmt(r.apy!)}%`} sub="effective annual yield"/></div>
   <p className="text-xs opacity-60">Assumes the deposit is held to maturity; early-withdrawal penalties and taxes are not included.</p></ResultPanel>)}</div>);

}
