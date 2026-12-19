import { useMemo, useState } from 'react';
import { CalcError, fmt, grid2, num, NumField, ResultPanel, Stat } from '../../components/calc';
export default function HeartRateZoneCalculator() {
  const [age,setAge]=useState('30'); const [rest,setRest]=useState('60');
  const r = useMemo(() => {
    const A=num(age),R=num(rest);
    if(A===null||R===null) return {error:'Enter age and resting heart rate.'};
    if(A<=0||A>120||R<30||R>120) return {error:'Enter a realistic age and resting heart rate (30–120 bpm).'};
    const max=220-A, reserve=max-R;
    const zones=[[.5,.6,'Zone 1 · Recovery'],[.6,.7,'Zone 2 · Endurance'],[.7,.8,'Zone 3 · Tempo'],[.8,.9,'Zone 4 · Threshold'],[.9,1,'Zone 5 · Max']].map(([lo,hi,name])=>({name:typeof name==='string'?name:'',lo:R+reserve*(lo as number),hi:R+reserve*(hi as number),plo:max*(lo as number),phi:max*(hi as number)}));
    return {error:null,max,reserve,zones};
  }, [age, rest]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid2}>
          <NumField label="Age" value={age} onChange={setAge} suffix="years" min="0" />
          <NumField label="Resting heart rate" value={rest} onChange={setRest} suffix="bpm" min="0" />
        </div>
        <CalcError message={r.error} />
      </div>
      {!r.error && r.zones!==undefined && (
        <ResultPanel copyText={`Max HR ${r.max} bpm; Zone 2 ${fmt(r.zones[1].lo,0)}–${fmt(r.zones[1].hi,0)} bpm (Karvonen)`}>
          <div className={grid2}>
            <Stat hero label="Estimated max heart rate" value={`${r.max} bpm`} sub="220 − age estimate" />
            <Stat label="Heart rate reserve" value={`${r.reserve} bpm`} sub="max − resting" />
          </div>
          <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left opacity-60"><th className="py-1">Zone</th><th>Karvonen (reserve)</th><th>% of max</th></tr></thead>
          <tbody>{r.zones.map(z=>(<tr key={z.name} className="border-t border-neutral-200 dark:border-neutral-800"><td className="py-1.5 font-medium">{z.name}</td><td>{fmt(z.lo,0)}–{fmt(z.hi,0)} bpm</td><td>{fmt(z.plo,0)}–{fmt(z.phi,0)} bpm</td></tr>))}</tbody></table></div>
          <p className="text-xs opacity-60">220 − age is a population estimate; your true max can differ by 10+ bpm. Stop exercising if you feel unwell.</p>
        </ResultPanel>)}
    </div>
  );
}
