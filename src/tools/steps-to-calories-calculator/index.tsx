import { useMemo, useState } from 'react';
import { CalcError, fmt, fmtTrim, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
export default function StepsToCaloriesCalculator() {
  const [steps,setSteps]=useState('10000'); const [weight,setWeight]=useState('70'); const [stride,setStride]=useState('0.75');
  const r = useMemo(() => {
    const S=num(steps),W=num(weight),L=num(stride);
    if(S===null||W===null||L===null) return {error:'Enter steps, body weight and stride length.'};
    if(S<0||W<=0||L<=0) return {error:'Weight and stride must be more than 0.'};
    const km=S*L/1000; const hours=km/5; const kcal=3.5*W*hours;
    return {error:null,km,kcal,hours,perStep:S>0?kcal/S:0};
  }, [steps, weight, stride]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid3}>
          <NumField label="Steps" value={steps} onChange={setSteps} min="0" />
          <NumField label="Body weight" value={weight} onChange={setWeight} suffix="kg" min="0" />
          <NumField label="Stride length" value={stride} onChange={setStride} suffix="m" min="0" />
        </div>
        <CalcError message={r.error} />
      </div>
      {!r.error && r.kcal!==undefined && (
        <ResultPanel copyText={`${steps} steps ≈ ${fmt(r.km!,2)} km, about ${fmt(r.kcal,0)} kcal`}>
          <div className={grid3}>
            <Stat hero label="Calories burned (estimate)" value={`${fmt(r.kcal,0)} kcal`} sub={`${fmtTrim(r.perStep!,3)} kcal per step`} />
            <Stat label="Distance" value={`${fmt(r.km!,2)} km`} sub={`${fmt(r.km!*0.621371,2)} miles`} />
            <Stat label="Walking time" value={`${fmtTrim(r.hours!,2)} h`} sub="at about 5 km/h" />
          </div>
          <p className="text-xs opacity-60">Estimate using MET 3.5 for moderate walking. Hills, pace and fitness change the real number.</p>
        </ResultPanel>)}
    </div>
  );
}
