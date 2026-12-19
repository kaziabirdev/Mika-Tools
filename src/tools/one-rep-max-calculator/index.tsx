import { useMemo, useState } from 'react';
import { CalcError, fmt, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
export default function OneRepMaxCalculator(){
 const [weight,setWeight]=useState('100');const[reps,setReps]=useState('5');
 const r=useMemo(()=>{const W=num(weight),R=num(reps);if(W===null||R===null)return{error:'Enter weight lifted and reps completed.'};
 if(W<=0)return{error:'Weight must be above 0.'};if(!Number.isInteger(R)||R<1||R>30)return{error:'Reps must be a whole number from 1 to 30.'};
 const epley=R===1?W:W*(1+R/30);const brzycki=R===1?W:W*36/(37-R);const avg=(epley+brzycki)/2;
 return{error:null,epley,brzycki,avg};},[weight,reps]);
 return <div className="space-y-5"><div className="panel space-y-4"><div className="grid gap-4 sm:grid-cols-2">
 <NumField label="Weight lifted" value={weight} onChange={setWeight} min="0"/><NumField label="Reps completed" value={reps} onChange={setReps} suffix="reps" min="0"/>
 </div><CalcError message={r.error}/><p className="text-sm opacity-70">Epley and Brzycki are estimates, most reliable under 10 reps. Test a true max only with a spotter and good form.</p></div>
 {!r.error&&r.avg!==undefined&&<ResultPanel copyText={`Estimated 1RM ${fmt(r.avg,1)} (Epley ${fmt(r.epley!,1)}, Brzycki ${fmt(r.brzycki!,1)})`}><div className={grid3}>
 <Stat hero label="Estimated 1RM (average)" value={fmt(r.avg,1)} sub="same unit as weight entered"/>
 <Stat label="Epley formula" value={fmt(r.epley!,1)} sub="weight × (1 + reps/30)"/>
 <Stat label="Brzycki formula" value={fmt(r.brzycki!,1)} sub="weight × 36/(37 − reps)"/>
 </div><div className="grid gap-4 sm:grid-cols-5">{[95,90,85,80,70].map(p=><Stat key={p} label={`${p}% of 1RM`} value={fmt(r.avg!*p/100,1)}/>)}</div>
 </ResultPanel>}</div>;
}
