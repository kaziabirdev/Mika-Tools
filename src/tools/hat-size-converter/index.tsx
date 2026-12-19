import { useMemo, useState } from 'react';
import { CalcError, fmt, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
const frac=(x:number)=>{const w=Math.floor(x);const e=Math.round((x-w)*8);if(e===0)return String(w);if(e===8)return String(w+1);
 const g=[0,1,1,3,1,5,3,7][e];const d=[0,8,4,8,2,8,4,8][e];return `${w} ${g}/${d}`;};
export default function HatSizeConverter(){
 const [cm,setCm]=useState('57');
 const r=useMemo(()=>{const c=num(cm); if(c===null||c<40||c>70) return {error:'Head circumference should be between 40 and 70 cm.'};
  const inches=c/2.54; const size=inches/Math.PI;
  const label=c<55?'XS':c<57?'S':c<59?'M':c<61?'L':c<63?'XL':'XXL';
  return {error:null,inches,size,label};},[cm]);
 return <div className="space-y-5"><div className="panel"><NumField label="Head circumference" value={cm} onChange={setCm} suffix="cm" min="0"/>
 <CalcError message={r.error}/></div>
 {!r.error&&r.size!==undefined&&<ResultPanel copyText={`${cm} cm head = hat size ${frac(r.size)} (${r.label})`}>
  <div className={grid3}>
   <Stat hero label="Hat size (US/UK)" value={frac(r.size)} sub={`EU ${cm} · letter ${r.label}`}/>
   <Stat label="Circumference" value={`${fmt(r.inches!,2)} in`} sub={`${cm} cm`}/>
   <Stat label="Size decimal" value={fmt(r.size,3)} sub="circumference ÷ π"/>
  </div><p className="text-xs opacity-60">Measure around your head just above the ears and eyebrows. Letter sizes are a common reference; brands vary.</p>
 </ResultPanel>}</div>;
}
