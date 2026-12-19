import { useMemo, useState } from 'react';
import { CalcError, fmt, fmtTrim, grid2, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
export default function ForceCalculator() {
  const [m, setM] = useState('10'); const [a, setA] = useState('3');
  const res = useMemo(() => {
    const M = num(m), A = num(a);
    if (M === null || A === null) return { error: 'Enter mass and acceleration.' };
    if (M <= 0 || A < 0) return { error: 'Mass must be more than 0 and acceleration cannot be negative.' };
    return { error: null, f: M * A, weight: M * 9.81 };
  }, [m, a]);
  return (<div className="space-y-5">
    <div className="panel space-y-4"><div className={grid2}>
      <NumField label="Mass" value={m} onChange={setM} suffix="kg" min="0" />
      <NumField label="Acceleration" value={a} onChange={setA} suffix="m/s²" min="0" />
    </div><CalcError message={res.error} /></div>
    {!res.error && res.f !== undefined && (
      <ResultPanel copyText={`Force ${fmt(res.f)} N (F = ma), weight ${fmt(res.weight!)} N`}>
        <div className={grid3}>
          <Stat hero label="Force F = ma" value={`${fmt(res.f)} N`} />
          <Stat label="Weight on Earth" value={`${fmt(res.weight!)} N`} sub="mass × 9.81 m/s²" />
          <Stat label="In kilonewtons" value={`${fmtTrim(res.f / 1000, 5)} kN`} />
        </div>
        <p className="text-xs opacity-60">Newton's second law. 1 newton accelerates 1 kg at 1 m/s².</p>
      </ResultPanel>)}
  </div>);
}
