import { useMemo, useState } from 'react';
import { CalcError, fmt, fmtTrim, grid2, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
export default function KineticEnergyCalculator() {
  const [m, setM] = useState('2'); const [v, setV] = useState('10'); const [h, setH] = useState('5');
  const res = useMemo(() => {
    const M = num(m), V = num(v), H = num(h);
    if (M === null || V === null || H === null) return { error: 'Enter mass, velocity and height.' };
    if (M <= 0 || V < 0 || H < 0) return { error: 'Mass must be more than 0; velocity and height cannot be negative.' };
    const ke = 0.5 * M * V * V; const pe = M * 9.81 * H;
    return { error: null, ke, pe, total: ke + pe };
  }, [m, v, h]);
  return (<div className="space-y-5">
    <div className="panel space-y-4"><div className={grid3}>
      <NumField label="Mass" value={m} onChange={setM} suffix="kg" min="0" />
      <NumField label="Velocity" value={v} onChange={setV} suffix="m/s" min="0" />
      <NumField label="Height (for potential energy)" value={h} onChange={setH} suffix="m" min="0" />
    </div><CalcError message={res.error} /></div>
    {!res.error && res.ke !== undefined && (
      <ResultPanel copyText={`Kinetic energy ${fmt(res.ke)} J, potential energy ${fmt(res.pe!)} J`}>
        <div className={grid3}>
          <Stat hero label="Kinetic energy ½mv²" value={`${fmt(res.ke)} J`} />
          <Stat label="Potential energy mgh" value={`${fmt(res.pe!)} J`} sub="g = 9.81 m/s²" />
          <Stat label="Combined" value={`${fmt(res.total!)} J`} sub={`${fmtTrim(res.total! / 1000, 4)} kJ`} />
        </div>
        <div className={grid2}><p className="text-xs opacity-60">Doubling velocity quadruples kinetic energy; doubling mass only doubles it.</p></div>
      </ResultPanel>)}
  </div>);
}
