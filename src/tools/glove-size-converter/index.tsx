import { useState } from 'react';
import { ResultPanel, SelectField, Stat, grid3, fmt } from '../../components/calc';
const ROWS: Record<string,[number,number,number]>={ // letter: [size number, hand circ in low, high]
 'XS':[6,6,6.5],'S':[7,7,7.5],'M':[8,8,8.5],'L':[9,9,9.5],'XL':[10,10,10.5],'XXL':[11,11,11.5]};
export default function GloveSizeConverter(){
 const [size,setSize]=useState('M'); const [n,lo,hi]=ROWS[size];
 return <div className="space-y-5"><div className="panel"><SelectField label="Glove size" value={size} onChange={setSize} options={Object.keys(ROWS).map(x=>({value:x,label:x}))}/></div>
 <ResultPanel copyText={`Glove ${size} (size ${n}): hand ${lo}–${hi} in`}>
  <div className={grid3}>
   <Stat hero label="Numeric size" value={String(n)} sub={`letter ${size}`}/>
   <Stat label="Hand circumference" value={`${lo}–${hi} in`} sub="around knuckles, thumb excluded"/>
   <Stat label="In centimetres" value={`${fmt(lo*2.54,1)}–${fmt(hi*2.54,1)} cm`} sub="reference range"/>
  </div><p className="text-xs opacity-60">Standard adult glove reference. Measure your dominant hand around the knuckles; if between sizes, most brands suggest sizing up for winter gloves.</p>
 </ResultPanel></div>;
}
