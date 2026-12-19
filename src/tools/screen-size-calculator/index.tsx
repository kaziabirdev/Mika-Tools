import { useMemo, useState } from 'react';
import { CalcError, fmt, grid3, num, NumField, ResultPanel, SelectField, Stat } from '../../components/calc';
const RATIOS: Record<string,[number,number]> = {'16:9':[16,9],'16:10':[16,10],'21:9':[21,9],'32:9':[32,9],'4:3':[4,3],'3:2':[3,2],'1:1':[1,1]};
export default function ScreenSizeCalculator(){
 const [diag,setDiag]=useState('55'); const [ratio,setRatio]=useState('16:9');
 const r=useMemo(()=>{const d=num(diag); if(d===null) return {error:'Enter the diagonal size.'};
  if(d<=0) return {error:'Diagonal must be greater than zero.'};
  const [a,b]=RATIOS[ratio]; const k=d/Math.hypot(a,b); const w=a*k,h=b*k;
  return {error:null,w,h,area:w*h,areaM2:w*h*0.00064516};},[diag,ratio]);
 return <div className="space-y-5"><div className="panel space-y-4"><div className={grid3}>
  <NumField label="Diagonal size" value={diag} onChange={setDiag} suffix="in" min="0"/>
  <SelectField label="Aspect ratio" value={ratio} onChange={setRatio} options={Object.keys(RATIOS).map(x=>({value:x,label:x}))}/>
 </div><CalcError message={r.error}/></div>
 {!r.error&&r.w!==undefined&&<ResultPanel copyText={`${diag}" ${ratio} screen: ${fmt(r.w)} × ${fmt(r.h)} in`}>
  <div className={grid3}>
   <Stat hero label="Width × height" value={`${fmt(r.w)} × ${fmt(r.h)} in`} sub={`${fmt(r.w*2.54,1)} × ${fmt(r.h*2.54,1)} cm`}/>
   <Stat label="Screen area" value={`${fmt(r.area!,0)} in²`} sub={`${fmt(r.areaM2!,3)} m²`}/>
   <Stat label="Diagonal" value={`${fmt(num(diag)!*2.54,1)} cm`} sub={ratio}/>
  </div><p className="text-xs opacity-60">Viewable picture area only — bezels and stand are not included, so measure the cabinet separately before fitting furniture.</p>
 </ResultPanel>}</div>;
}
