import { useMemo, useState } from 'react';
import { CalcError, fmt, fmtTrim, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
export default function PressureForceAreaCalculator() {
  const [f, setF] = useState('100'); const [a, setA] = useState('0.5'); const [p, setP] = useState('');
  const res = useMemo(() => {
    const F = num(f), A = num(a), P = num(p);
    const known = [F, A, P].filter((x) => x !== null).length;
    if (known !== 2) return { error: 'Enter exactly two of force, area and pressure.' };
    if ([F, A, P].some((x) => x !== null && x <= 0)) return { error: 'Entered values must be more than 0.' };
    const force = F ?? P! * A!; const area = A ?? F! / P!; const pressure = P ?? F! / A!;
    return { error: null, force, area, pressure };
  }, [f, a, p]);
  return (<div className="space-y-5">
    <div className="panel space-y-4"><div className={grid3}>
      <NumField label="Force" value={f} onChange={setF} suffix="N" min="0" />
      <NumField label="Area" value={a} onChange={setA} suffix="m²" min="0" />
      <NumField label="Pressure" value={p} onChange={setP} suffix="Pa" min="0" />
    </div><CalcError message={res.error} /></div>
    {!res.error && res.pressure !== undefined && (
      <ResultPanel copyText={`Pressure ${fmt(res.pressure)} Pa, force ${fmtTrim(res.force!, 4)} N, area ${fmtTrim(res.area!, 6)} m²`}>
        <div className={grid3}>
          <Stat hero label="Pressure P = F/A" value={`${fmt(res.pressure)} Pa`} sub={`${fmtTrim(res.pressure / 1000, 5)} kPa · ${fmtTrim(res.pressure / 101325, 6)} atm`} />
          <Stat label="Force" value={`${fmtTrim(res.force!, 4)} N`} />
          <Stat label="Area" value={`${fmtTrim(res.area!, 6)} m²`} />
        </div>
        <p className="text-xs opacity-60">Same force on a smaller area means higher pressure — why sharp knives cut.</p>
      </ResultPanel>)}
  </div>);
}
