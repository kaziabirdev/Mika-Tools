import { useMemo, useState } from 'react';
import { CalcError, fmtTrim, grid2, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
export default function OhmsLawCalculator() {
  const [v, setV] = useState('12'); const [i, setI] = useState(''); const [r, setR] = useState('4'); const [p, setP] = useState('');
  const res = useMemo(() => {
    const V = num(v), I = num(i), R = num(r), P = num(p);
    const known = [V, I, R, P].filter((x) => x !== null).length;
    if (known !== 2) return { error: 'Enter exactly two of voltage, current, resistance and power — the other two are calculated.' };
    if ([V, I, R, P].some((x) => x !== null && x <= 0)) return { error: 'All entered values must be more than 0.' };
    let v2 = V, i2 = I, r2 = R, p2 = P;
    if (V !== null && R !== null) { i2 = V / R; p2 = V * i2; }
    else if (V !== null && I !== null) { r2 = V / I; p2 = V * I; }
    else if (V !== null && P !== null) { i2 = P / V; r2 = V / i2; }
    else if (I !== null && R !== null) { v2 = I * R; p2 = v2 * I; }
    else if (I !== null && P !== null) { v2 = P / I; r2 = v2 / I; }
    else if (R !== null && P !== null) { i2 = Math.sqrt(P / R); v2 = i2 * R; }
    return { error: null, v: v2!, i: i2!, r: r2!, p: p2! };
  }, [v, i, r, p]);
  return (<div className="space-y-5">
    <div className="panel space-y-4"><div className={grid2}>
      <NumField label="Voltage" value={v} onChange={setV} suffix="V" min="0" />
      <NumField label="Current" value={i} onChange={setI} suffix="A" min="0" />
      <NumField label="Resistance" value={r} onChange={setR} suffix="Ω" min="0" />
      <NumField label="Power" value={p} onChange={setP} suffix="W" min="0" />
    </div><CalcError message={res.error} /></div>
    {!res.error && res.v !== undefined && (
      <ResultPanel copyText={`V=${fmtTrim(res.v, 6)} V, I=${fmtTrim(res.i!, 6)} A, R=${fmtTrim(res.r!, 6)} Ω, P=${fmtTrim(res.p!, 6)} W`}>
        <div className={grid3}>
          <Stat hero label="Current" value={`${fmtTrim(res.i!, 6)} A`} sub={`${fmtTrim(res.v, 6)} V ÷ ${fmtTrim(res.r!, 6)} Ω`} />
          <Stat label="Power" value={`${fmtTrim(res.p!, 6)} W`} />
          <Stat label="Voltage / Resistance" value={`${fmtTrim(res.v, 6)} V`} sub={`${fmtTrim(res.r!, 6)} Ω`} />
        </div>
        <p className="text-xs opacity-60">Ohm's law V = I × R and P = V × I, exact for ideal DC circuits.</p>
      </ResultPanel>)}
  </div>);
}
