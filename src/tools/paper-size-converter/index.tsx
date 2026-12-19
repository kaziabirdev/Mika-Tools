import { useMemo, useState } from 'react';
import { CalcError, fmt, grid3, num, NumField, ResultPanel, SelectField, Stat } from '../../components/calc';
const SIZES: Record<string,[number,number]> = {
 'A0':[841,1189],'A1':[594,841],'A2':[420,594],'A3':[297,420],'A4':[210,297],'A5':[148,210],'A6':[105,148],
 'B4':[250,353],'B5':[176,250],'Letter':[215.9,279.4],'Legal':[215.9,355.6],'Tabloid / Ledger':[279.4,431.8],'Executive':[184.2,266.7],'Foolscap':[215.9,330.2]};
export default function PaperSizeConverter(){
 const [size,setSize]=useState('A4'); const [cw,setCw]=useState('210'); const [ch,setCh]=useState('297');
 const [w,h]=SIZES[size];
 const r=useMemo(()=>{const a=num(cw),b=num(ch); if(a===null||b===null||a<=0||b<=0) return {error:'Custom width and height must be greater than zero.'};
  return {error:null,a,b};},[cw,ch]);
 return <div className="space-y-5"><div className="panel space-y-4"><div className={grid3}>
  <SelectField label="Paper size" value={size} onChange={setSize} options={Object.keys(SIZES).map(x=>({value:x,label:x}))}/>
  <NumField label="Custom width" value={cw} onChange={setCw} suffix="mm" min="0"/>
  <NumField label="Custom height" value={ch} onChange={setCh} suffix="mm" min="0"/>
 </div><CalcError message={r.error}/></div>
 <ResultPanel copyText={`${size}: ${w} × ${h} mm (${fmt(w/25.4)} × ${fmt(h/25.4)} in)`}>
  <div className={grid3}>
   <Stat hero label={`${size} size`} value={`${w} × ${h} mm`} sub={`${fmt(w/25.4)} × ${fmt(h/25.4)} inches`}/>
   <Stat label="Area" value={`${fmt(w*h/10000,1)} cm²`} sub={`${fmt(w*h/645.16,1)} in²`}/>
   {!r.error&&r.a!==undefined&&<Stat label="Custom size" value={`${fmt(r.a/25.4)} × ${fmt(r.b!/25.4)} in`} sub={`${fmt(r.a*r.b!/10000,1)} cm²`}/>}
  </div><p className="text-xs opacity-60">ISO 216 A/B series and common North American sizes. A4 (210 × 297 mm) area is 1/16 m² by design.</p>
 </ResultPanel></div>;
}
