import { useMemo, useState } from 'react';
import { CalcError, fmt, fmtTrim, grid2, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
export default function MolarityCalculator() {
  const [moles, setMoles] = useState('0.5'); const [vol, setVol] = useState('0.25'); const [mm, setMm] = useState('58.44');
  const res = useMemo(() => {
    const n = num(moles), V = num(vol), M = num(mm);
    if (n === null || V === null) return { error: 'Enter moles of solute and solution volume.' };
    if (n < 0 || V <= 0) return { error: 'Volume must be more than 0 and moles cannot be negative.' };
    if (M !== null && M <= 0) return { error: 'Molar mass must be more than 0, or leave it empty.' };
    return { error: null, molarity: n / V, mass: M !== null ? n * M : null, gramsPerL: M !== null ? (n / V) * M : null };
  }, [moles, vol, mm]);
  return (<div className="space-y-5">
    <div className="panel space-y-4"><div className={grid3}>
      <NumField label="Moles of solute" value={moles} onChange={setMoles} suffix="mol" min="0" />
      <NumField label="Solution volume" value={vol} onChange={setVol} suffix="L" min="0" />
      <NumField label="Molar mass (optional, NaCl = 58.44)" value={mm} onChange={setMm} suffix="g/mol" min="0" />
    </div><CalcError message={res.error} /></div>
    {!res.error && res.molarity !== undefined && (
      <ResultPanel copyText={`Molarity ${fmtTrim(res.molarity, 6)} mol/L`}>
        <div className={grid3}>
          <Stat hero label="Molarity" value={`${fmt(res.molarity)} mol/L`} sub={`${fmtTrim(res.molarity, 6)} M`} />
          <Stat label="Mass of solute" value={res.mass !== null && res.mass !== undefined ? `${fmt(res.mass!)} g` : '—'} sub={res.mass == null ? 'enter molar mass' : undefined} />
          <Stat label="Concentration" value={res.gramsPerL != null ? `${fmt(res.gramsPerL)} g/L` : '—'} />
        </div>
        <div className={grid2}><p className="text-xs opacity-60">Molarity = moles ÷ litres of solution (not solvent).</p></div>
      </ResultPanel>)}
  </div>);
}
