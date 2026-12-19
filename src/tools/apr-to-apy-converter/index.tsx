import { useMemo, useState } from 'react';
import { CalcError, fmt, grid2, num, NumField, ResultPanel, SelectField, Stat } from '../../components/calc';

export default function AprToApyConverter() {

 const [mode,setMode]=useState<'apr'|'apy'>('apr');const [value,setValue]=useState('5');const [freq,setFreq]=useState('12');
 const r=useMemo(()=>{const v=num(value),f=Number(freq);
  if(v===null)return{error:'Enter a rate.'};if(v<0||v>100)return{error:'Rate must be 0–100%.'};
  const out=mode==='apr'?(Math.pow(1+v/100/f,f)-1)*100:f*(Math.pow(1+v/100,1/f)-1)*100;
  return{error:null,out};},[mode,value,freq]);
 return(<div className="space-y-5"><div className="panel space-y-4">
  <div className="flex flex-wrap gap-2">{(['apr','apy'] as const).map(m=>(
   <button key={m} type="button" onClick={()=>setMode(m)} className={`chip ${mode===m?'chip-active':''}`}>{m==='apr'?'APR → APY':'APY → APR'}</button>))}</div>
  <div className={grid2}><NumField label={mode==='apr'?'Nominal APR':'APY'} value={value} onChange={setValue} suffix="%" min="0"/>
  <SelectField label="Compounding frequency" value={freq} onChange={setFreq} options={[{value:'365',label:'Daily'},{value:'12',label:'Monthly'},{value:'4',label:'Quarterly'},{value:'2',label:'Semi-annual'},{value:'1',label:'Yearly'}]}/>
  </div><CalcError message={r.error}/></div>
  {!r.error&&r.out!==undefined&&(<ResultPanel copyText={`${mode==='apr'?'APY':'APR'} = ${fmt(r.out,4)}%`}>
   <Stat hero label={mode==='apr'?'APY (effective annual yield)':'Nominal APR'} value={`${fmt(r.out,4)}%`}/>
   <p className="text-xs opacity-60">APY includes compounding; APR here is the nominal rate before compounding. Loan APRs may also include fees.</p></ResultPanel>)}</div>);

}
