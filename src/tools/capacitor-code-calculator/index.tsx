import { useMemo, useState } from 'react';
import { CalcError, fmtTrim, grid3, ResultPanel, Stat } from '../../components/calc';
export default function CapacitorCodeCalculator() {
  const [code, setCode] = useState('104');
  const res = useMemo(() => {
    const c = code.trim();
    if (!/^\d{3}$/.test(c)) return { error: 'Enter the 3-digit code printed on the capacitor, e.g. 104.' };
    const sig = Number(c.slice(0, 2)); const mult = Number(c[2]);
    const pf = mult === 9 ? sig * 0.1 : sig * 10 ** mult;
    return { error: null, pf, nf: pf / 1000, uf: pf / 1e6 };
  }, [code]);
  return (<div className="space-y-5">
    <div className="panel space-y-4">
      <label className="block"><span className="label">3-digit capacitor code</span>
        <input aria-label="3-digit capacitor code" value={code} onChange={(e) => setCode(e.target.value)} inputMode="numeric" className="input w-full" placeholder="104" /></label>
      <CalcError message={res.error} /></div>
    {!res.error && res.pf !== undefined && (
      <ResultPanel copyText={`${code} = ${fmtTrim(res.pf, 6)} pF = ${fmtTrim(res.nf!, 6)} nF = ${fmtTrim(res.uf!, 6)} µF`}>
        <div className={grid3}>
          <Stat hero label="Microfarads" value={`${fmtTrim(res.uf!, 6)} µF`} />
          <Stat label="Nanofarads" value={`${fmtTrim(res.nf!, 6)} nF`} />
          <Stat label="Picofarads" value={`${fmtTrim(res.pf, 6)} pF`} />
        </div>
        <p className="text-xs opacity-60">First two digits are the value, third is the multiplier (number of zeros), result in picofarads. A letter after the code (J/K/M) is tolerance.</p>
      </ResultPanel>)}
  </div>);
}
