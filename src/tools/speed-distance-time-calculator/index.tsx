import { useMemo, useState } from 'react';
import { CalcError, fmt, fmtTrim, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
export default function SpeedDistanceTimeCalculator() {
  const [dist, setDist] = useState('120'); const [time, setTime] = useState('2'); const [speed, setSpeed] = useState('');
  const res = useMemo(() => {
    const D = num(dist), T = num(time), S = num(speed);
    const known = [D, T, S].filter((x) => x !== null).length;
    if (known !== 2) return { error: 'Enter exactly two of distance, time and speed.' };
    if ([D, T, S].some((x) => x !== null && x <= 0)) return { error: 'Entered values must be more than 0.' };
    const distance = D ?? S! * T!; const t = T ?? D! / S!; const s = S ?? D! / T!;
    return { error: null, distance, t, s };
  }, [dist, time, speed]);
  const hms = (h: number) => { const sec = Math.round(h * 3600); return `${Math.floor(sec / 3600)}h ${Math.floor((sec % 3600) / 60)}m ${sec % 60}s`; };
  return (<div className="space-y-5">
    <div className="panel space-y-4"><div className={grid3}>
      <NumField label="Distance" value={dist} onChange={setDist} suffix="km" min="0" />
      <NumField label="Time" value={time} onChange={setTime} suffix="h" min="0" />
      <NumField label="Speed" value={speed} onChange={setSpeed} suffix="km/h" min="0" />
    </div><CalcError message={res.error} /></div>
    {!res.error && res.s !== undefined && (
      <ResultPanel copyText={`Speed ${fmt(res.s)} km/h, distance ${fmtTrim(res.distance!, 4)} km, time ${hms(res.t!)}`}>
        <div className={grid3}>
          <Stat hero label="Speed" value={`${fmt(res.s)} km/h`} sub={`${fmt(res.s / 3.6)} m/s · ${fmt(res.s * 0.621371)} mph`} />
          <Stat label="Distance" value={`${fmtTrim(res.distance!, 4)} km`} />
          <Stat label="Time" value={hms(res.t!)} sub={`${fmtTrim(res.t!, 4)} hours`} />
        </div>
        <p className="text-xs opacity-60">Speed = distance ÷ time (average speed over the whole trip).</p>
      </ResultPanel>)}
  </div>);
}
