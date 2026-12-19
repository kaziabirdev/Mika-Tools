import { useMemo, useState } from 'react';
import { CalcError, fmt, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
export default function AquariumVolumeCalculator(){
 const [l,setL]=useState('120');const [w,setW]=useState('40');const [h,setH]=useState('50');const [fill,setFill]=useState('90');
 const r=useMemo(()=>{const v=[l,w,h,fill].map(num);
  if(v.some(x=>x===null))return{error:'Fill in every field.'};
  const [L,W,H,f]=v as number[];
  if(L<=0||W<=0||H<=0)return{error:'Tank dimensions must be greater than zero.'};
  if(f<=0||f>100)return{error:'Fill level should be 1–100%.'};
  const gross=L*W*H/1000; const liters=gross*f/100;
  return{error:null,gross,liters,gal:liters/3.78541,weight:liters};},[l,w,h,fill]);
 return <div className="space-y-5"><div className="panel space-y-4"><div className={grid3}>
  <NumField label="Tank length" value={l} onChange={setL} suffix="cm" min="0"/>
  <NumField label="Tank width" value={w} onChange={setW} suffix="cm" min="0"/>
  <NumField label="Tank height" value={h} onChange={setH} suffix="cm" min="0"/>
  <NumField label="Fill level" value={fill} onChange={setFill} suffix="%" min="0"/>
 </div><CalcError message={r.error}/></div>
 {!r.error&&r.liters!==undefined&&<ResultPanel copyText={`Aquarium: ${fmt(r.liters,0)} L (${fmt(r.gal!,1)} US gal)`}>
  <div className={grid3}>
   <Stat hero label="Water volume" value={`${fmt(r.liters,0)} L`} sub={`${fmt(r.gal!,1)} US gallons`}/>
   <Stat label="Gross volume" value={`${fmt(r.gross!,0)} L`} sub="filled to the brim"/>
   <Stat label="Water weight" value={`${fmt(r.weight!,0)} kg`} sub="plus glass, substrate & decor"/>
  </div><p className="text-xs opacity-60">Outside dimensions overstate volume slightly (glass thickness, substrate). Use actual water volume for dosing conditioner and medication.</p>
 </ResultPanel>}</div>;
}
