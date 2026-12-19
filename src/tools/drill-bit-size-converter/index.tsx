import { useMemo, useState } from 'react';
import { CalcError, fmt, grid3, num, NumField, ResultPanel, SelectField, Stat } from '../../components/calc';
const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;
const FRACS: {label:string;inch:number}[]=[];
for(let n=1;n<=32;n++){const d=64/gcd(n,64);FRACS.push({label:`${n/gcd(n,64)}/${d}`,inch:n/64});}
const NUMDRILLS: Record<string,number>={'#1':0.228,'#10':0.1935,'#20':0.161,'#30':0.1285,'#40':0.098,'#50':0.07,'#60':0.04,'#80':0.0135,'A':0.234,'F':0.257,'I':0.272,'Q':0.332,'Z':0.413};
export default function DrillBitSizeConverter(){
 const [frac,setFrac]=useState('1/4'); const [mm,setMm]=useState('6.35'); const [nd,setNd]=useState('#10');
 const sel=FRACS.find(f=>f.label===frac)??FRACS[15];
 const r=useMemo(()=>{const m=num(mm); if(m===null||m<=0) return {error:'Diameter must be greater than zero.'};
  const inch=m/25.4; const nearest=FRACS.reduce((p,c)=>Math.abs(c.inch-inch)<Math.abs(p.inch-inch)?c:p);
  return {error:null,nearest};},[mm]);
 return <div className="space-y-5"><div className="panel space-y-4"><div className={grid3}>
  <SelectField label="Fractional size" value={frac} onChange={setFrac} options={FRACS.map(f=>({value:f.label,label:`${f.label} in`}))}/>
  <SelectField label="Number / letter drill" value={nd} onChange={setNd} options={Object.keys(NUMDRILLS).map(x=>({value:x,label:x}))}/>
  <NumField label="Or diameter" value={mm} onChange={setMm} suffix="mm" min="0"/>
 </div><CalcError message={r.error}/></div>
 <ResultPanel copyText={`${frac} in = ${fmt(sel.inch*25.4,3)} mm`}>
  <div className={grid3}>
   <Stat hero label={`${frac} inch drill`} value={`${fmt(sel.inch*25.4,3)} mm`} sub={`${fmt(sel.inch,4)} inches`}/>
   <Stat label={`${nd} drill`} value={`${fmt(NUMDRILLS[nd]*25.4,3)} mm`} sub={`${NUMDRILLS[nd]} inches`}/>
   {!r.error&&r.nearest&&<Stat label="Nearest fraction" value={`${r.nearest.label} in`} sub={`${fmt(r.nearest.inch*25.4,3)} mm`}/>}
  </div><p className="text-xs opacity-60">Standard fractional (1/64 steps) and common number/letter drill reference sizes. 1/4 in = 6.35 mm exactly.</p>
 </ResultPanel></div>;
}
