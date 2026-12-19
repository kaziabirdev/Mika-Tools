import { useMemo, useState } from 'react';
import { CalcError, fmt, grid3, num, NumField, ResultPanel, SelectField, Stat } from '../../components/calc';
const diaMm=(awg:number)=>0.127*Math.pow(92,(36-awg)/39);
export default function WireGaugeConverter(){
 const [awg,setAwg]=useState('12'); const [mm,setMm]=useState('2.05');
 const r=useMemo(()=>{const a=num(awg),m=num(mm);
  if(a===null||a<-3||a>40) return {error:'AWG must be between -3 (0000) and 40.'};
  if(m===null||m<=0) return {error:'Diameter must be greater than zero.'};
  const d=diaMm(a); const nearest=Math.round(36-39*Math.log(m/0.127)/Math.log(92));
  return {error:null,d,area:Math.PI*d*d/4,nearest,nearestD:diaMm(nearest)};},[awg,mm]);
 const opts=Array.from({length:44},(_,i)=>i-3).map(n=>({value:String(n),label:n<0?'0'.repeat(1-n)+' ('+n+')':String(n)}));
 return <div className="space-y-5"><div className="panel space-y-4"><div className={grid3}>
  <SelectField label="Wire gauge (AWG)" value={awg} onChange={setAwg} options={opts}/>
  <NumField label="Or diameter" value={mm} onChange={setMm} suffix="mm" min="0"/>
 </div><CalcError message={r.error}/></div>
 {!r.error&&r.d!==undefined&&<ResultPanel copyText={`AWG ${awg}: ${fmt(r.d,3)} mm diameter, ${fmt(r.area!,2)} mm²`}>
  <div className={grid3}>
   <Stat hero label={`AWG ${awg} diameter`} value={`${fmt(r.d,3)} mm`} sub={`${fmt(r.d/25.4,4)} inches`}/>
   <Stat label="Cross-section area" value={`${fmt(r.area!,2)} mm²`} sub={`${fmt(r.area!/0.0005067,0)} kcmil`}/>
   <Stat label="Nearest AWG to diameter" value={`AWG ${r.nearest}`} sub={`${fmt(r.nearestD!,3)} mm`}/>
  </div><p className="text-xs opacity-60">Solid round conductor, standard AWG formula d = 0.127 × 92^((36−AWG)/39) mm. Stranded wire overall diameter is larger; ampacity depends on insulation and installation — check local electrical code.</p>
 </ResultPanel>}</div>;
}
