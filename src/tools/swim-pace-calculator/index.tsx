import { useMemo, useState } from 'react';
import { CalcError, fmt, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
export default function SwimPaceCalculator() {
  const [dist,setDist]=useState('1500'); const [mins,setMins]=useState('30'); const [secs,setSecs]=useState('0');
  const r = useMemo(() => {
    const D=num(dist),M=num(mins)??0,S=num(secs)??0;
    if(D===null) return {error:'Enter swim distance.'};
    const total=M*60+S;
    if(D<=0||total<=0||M<0||S<0) return {error:'Distance and time must be more than 0.'};
    const pace100=total/(D/100);
    const fmtPace=(s:number)=>`${Math.floor(s/60)}:${String(Math.round(s%60)).padStart(2,'0')}`;
    return {error:null,pace100,pace50:pace100/2,speed:D/total*3.6,fmtPace};
  }, [dist, mins, secs]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid3}>
          <NumField label="Distance" value={dist} onChange={setDist} suffix="m" min="0" />
          <NumField label="Time — minutes" value={mins} onChange={setMins} suffix="min" min="0" />
          <NumField label="Time — seconds" value={secs} onChange={setSecs} suffix="s" min="0" />
        </div>
        <CalcError message={r.error} />
      </div>
      {!r.error && r.pace100!==undefined && (
        <ResultPanel copyText={`Swim pace ${r.fmtPace!(r.pace100)} per 100 m`}>
          <div className={grid3}>
            <Stat hero label="Pace per 100 m" value={r.fmtPace!(r.pace100)} sub="minutes:seconds" />
            <Stat label="Pace per 50 m" value={r.fmtPace!(r.pace50!)} />
            <Stat label="Average speed" value={`${fmt(r.speed!)} km/h`} />
          </div>
        </ResultPanel>)}
    </div>
  );
}
