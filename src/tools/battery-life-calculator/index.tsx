import { useMemo, useState } from 'react';
import { CalcError, fmt, grid2, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';

export default function BatteryLifeCalculator() {

 const [cap,setCap]=useState('10000');const [volt,setVolt]=useState('3.7');const [load,setLoad]=useState('500');const [eff,setEff]=useState('85');
 const r=useMemo(()=>{const C=num(cap),V=num(volt),L=num(load),e=num(eff);
  if([C,V,L,e].some(v=>v===null))return{error:'Fill in every field.'};
  if(C!<=0||V!<=0||L!<=0||e!<=0||e!>100)return{error:'Capacity, voltage and load must be positive; efficiency 0–100%.'};
  const hours=C!/L!*e!/100,wh=C!/1000*V!;
  return{error:null,hours,wh,loadW:V!*L!/1000,days:hours/24};},[cap,volt,load,eff]);
 return(<div className="space-y-5"><div className="panel space-y-4"><div className={grid2}>
  <NumField label="Battery capacity" value={cap} onChange={setCap} suffix="mAh" min="0"/><NumField label="Battery voltage" value={volt} onChange={setVolt} suffix="V" min="0"/>
  <NumField label="Load current" value={load} onChange={setLoad} suffix="mA" min="0"/><NumField label="Usable capacity / efficiency" value={eff} onChange={setEff} suffix="%" min="0"/>
  </div><CalcError message={r.error}/></div>
  {!r.error&&r.hours!==undefined&&(<ResultPanel copyText={`Battery runtime ~${fmt(r.hours,1)} hours (${fmt(r.wh!,1)} Wh battery)`}>
   <div className={grid3}><Stat hero label="Estimated runtime" value={`${fmt(r.hours,1)} hours`} sub={`${fmt(r.days!,2)} days`}/>
   <Stat label="Battery energy" value={`${fmt(r.wh!,1)} Wh`}/><Stat label="Load power" value={`${fmt(r.loadW!,2)} W`}/></div>
   <p className="text-xs opacity-60">Estimate — real runtime varies with temperature, discharge rate, battery age and cutoff voltage.</p></ResultPanel>)}</div>);

}
