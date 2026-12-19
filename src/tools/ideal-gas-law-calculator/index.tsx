import { useMemo, useState } from 'react';
import { CalcError, fmt, fmtTrim, grid2, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
const R = 0.082057; // L·atm/(mol·K)
export default function IdealGasLawCalculator() {
  const [p, setP] = useState(''); const [vol, setVol] = useState('22.414'); const [n, setN] = useState('1'); const [t, setT] = useState('273.15');
  const res = useMemo(() => {
    const P = num(p), V = num(vol), N = num(n), T = num(t);
    const known = [P, V, N, T].filter((x) => x !== null).length;
    if (known !== 3) return { error: 'Leave exactly one field empty — it will be solved from PV = nRT.' };
    if ([P, V, N, T].some((x) => x !== null && x <= 0)) return { error: 'Entered values must be more than 0 (temperature in kelvin).' };
    const pressure = P ?? (N! * R * T!) / V!;
    const volume = V ?? (N! * R * T!) / P!;
    const moles = N ?? (P! * V!) / (R * T!);
    const temp = T ?? (P! * V!) / (N! * R);
    return { error: null, pressure, volume, moles, temp };
  }, [p, vol, n, t]);
  return (<div className="space-y-5">
    <div className="panel space-y-4"><div className={grid2}>
      <NumField label="Pressure (leave empty to solve)" value={p} onChange={setP} suffix="atm" min="0" />
      <NumField label="Volume" value={vol} onChange={setVol} suffix="L" min="0" />
      <NumField label="Amount of gas" value={n} onChange={setN} suffix="mol" min="0" />
      <NumField label="Temperature" value={t} onChange={setT} suffix="K" min="0" />
    </div><CalcError message={res.error} /></div>
    {!res.error && res.pressure !== undefined && (
      <ResultPanel copyText={`P=${fmtTrim(res.pressure, 6)} atm, V=${fmtTrim(res.volume!, 6)} L, n=${fmtTrim(res.moles!, 6)} mol, T=${fmtTrim(res.temp!, 4)} K`}>
        <div className={grid3}>
          <Stat hero label="Pressure" value={`${fmt(res.pressure, 4)} atm`} sub={`${fmt(res.pressure * 101.325)} kPa`} />
          <Stat label="Volume / amount" value={`${fmtTrim(res.volume!, 4)} L`} sub={`${fmtTrim(res.moles!, 6)} mol`} />
          <Stat label="Temperature" value={`${fmtTrim(res.temp!, 4)} K`} sub={`${fmt(res.temp! - 273.15)} °C`} />
        </div>
        <p className="text-xs opacity-60">PV = nRT with R = 0.082057 L·atm/(mol·K). Ideal-gas approximation — best at low pressure, high temperature.</p>
      </ResultPanel>)}
  </div>);
}
