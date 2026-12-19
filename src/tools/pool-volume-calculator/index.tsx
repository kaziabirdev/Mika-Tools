import { useMemo, useState } from 'react';
import { CalcError, fmt, grid3, ModeTabs, num, NumField, ResultPanel, Stat } from '../../components/calc';
type Shape='rectangular'|'round'|'oval';
export default function PoolVolumeCalculator(){
 const [shape,setShape]=useState<Shape>('rectangular');
 const [l,setL]=useState('8');const [w,setW]=useState('4');const [d,setD]=useState('1.5');const [flow,setFlow]=useState('20');
 const r=useMemo(()=>{const v=[l,w,d,flow].map(num);
  if(v.some(x=>x===null))return{error:'Fill in every field.'};
  const [L,W,D,f]=v as number[];
  if(L<=0||D<=0||(shape!=='round'&&W<=0))return{error:'Pool dimensions must be greater than zero.'};
  if(f<=0)return{error:'Fill rate must be greater than zero.'};
  const area=shape==='rectangular'?L*W:shape==='round'?Math.PI*(L/2)**2:Math.PI*(L/2)*(W/2);
  const m3=area*D; const liters=m3*1000;
  return{error:null,m3,liters,gal:liters/3.78541,hours:liters/f/60};},[shape,l,w,d,flow]);
 return <div className="space-y-5"><div className="panel space-y-4">
  <ModeTabs value={shape} onChange={setShape} options={[{value:'rectangular',label:'Rectangular'},{value:'round',label:'Round'},{value:'oval',label:'Oval'}]}/>
  <div className={grid3}>
   <NumField label={shape==='round'?'Diameter':'Length'} value={l} onChange={setL} suffix="m" min="0"/>
   {shape!=='round'&&<NumField label="Width" value={w} onChange={setW} suffix="m" min="0"/>}
   <NumField label="Average depth" value={d} onChange={setD} suffix="m" min="0"/>
   <NumField label="Hose flow rate" value={flow} onChange={setFlow} suffix="L/min" min="0"/>
  </div><CalcError message={r.error}/></div>
 {!r.error&&r.m3!==undefined&&<ResultPanel copyText={`Pool volume: ${fmt(r.m3,1)} m³ (${fmt(r.liters!,0)} L)`}>
  <div className={grid3}>
   <Stat hero label="Pool volume" value={`${fmt(r.m3,1)} m³`} sub={`${fmt(r.liters!,0)} litres`}/>
   <Stat label="US gallons" value={fmt(r.gal!,0)} sub="for chemical dosing labels"/>
   <Stat label="Fill time" value={`${fmt(r.hours!,1)} hours`} sub={`at ${flow} L/min`}/>
  </div><p className="text-xs opacity-60">Use average depth for sloped floors. Dose chemicals by the product label for your volume and test water — this tool only computes volume and fill time.</p>
 </ResultPanel>}</div>;
}
