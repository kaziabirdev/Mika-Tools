import { useMemo, useState } from 'react';
import { CalcError, fmt, grid2, ModeTabs, num, NumField, ResultPanel, Stat } from '../../components/calc';
export default function Vo2MaxEstimator() {
  const [mode,setMode]=useState('cooper'); const [dist,setDist]=useState('2400'); const [time,setTime]=useState('12');
  const r = useMemo(() => {
    let vo2:number|null=null;
    if(mode==='cooper'){const D=num(dist); if(D===null||D<=0) return {error:'Enter the distance covered in 12 minutes.'}; vo2=(D-504.9)/44.73;}
    else {const T=num(time); if(T===null||T<=0) return {error:'Enter your 1.5-mile time in minutes.'}; vo2=483/T+3.5;}
    if(vo2<=0) return {error:'That result is outside the test range — check the input.'};
    const level=vo2>=50?'Excellent (general adult scale)':vo2>=42?'Good':vo2>=35?'Average':'Below average';
    return {error:null,vo2,level};
  }, [mode, dist, time]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <ModeTabs value={mode} onChange={setMode} options={[{value:'cooper',label:'Cooper 12-minute run'},{value:'mile',label:'1.5-mile run'}]} />
        {mode==='cooper'
          ? <NumField label="Distance in 12 minutes" value={dist} onChange={setDist} suffix="m" min="0" />
          : <NumField label="Time for 1.5 miles" value={time} onChange={setTime} suffix="min" min="0" />}
        <CalcError message={r.error} />
      </div>
      {!r.error && r.vo2!==undefined && (
        <ResultPanel copyText={`Estimated VO2 max ${fmt(r.vo2)} ml/kg/min`}>
          <div className={grid2}>
            <Stat hero label="Estimated VO2 max" value={`${fmt(r.vo2)} ml/kg/min`} />
            <Stat label="Fitness level" value={r.level!} sub="rough general scale, age/sex dependent" />
          </div>
          <p className="text-xs opacity-60">Field-test estimate only — a lab test with gas analysis is the accurate measurement. Warm up and only test if fit to run hard.</p>
        </ResultPanel>)}
    </div>
  );
}
