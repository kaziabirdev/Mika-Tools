import { useMemo, useState } from 'react';
import { CalcError, fmtTrim, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
export default function DensityMassVolumeCalculator() {
  const [m, setM] = useState('500'); const [vol, setVol] = useState('250'); const [d, setD] = useState('');
  const res = useMemo(() => {
    const M = num(m), V = num(vol), D = num(d);
    const known = [M, V, D].filter((x) => x !== null).length;
    if (known !== 2) return { error: 'Enter exactly two of mass, volume and density.' };
    if ([M, V, D].some((x) => x !== null && x <= 0)) return { error: 'Entered values must be more than 0.' };
    const mass = M ?? D! * V!; const volume = V ?? M! / D!; const density = D ?? M! / V!;
    return { error: null, mass, volume, density };
  }, [m, vol, d]);
  return (<div className="space-y-5">
    <div className="panel space-y-4"><div className={grid3}>
      <NumField label="Mass" value={m} onChange={setM} suffix="g" min="0" />
      <NumField label="Volume" value={vol} onChange={setVol} suffix="cm³" min="0" />
      <NumField label="Density" value={d} onChange={setD} suffix="g/cm³" min="0" />
    </div><CalcError message={res.error} /></div>
    {!res.error && res.density !== undefined && (
      <ResultPanel copyText={`Density ${fmtTrim(res.density, 6)} g/cm³, mass ${fmtTrim(res.mass!, 6)} g, volume ${fmtTrim(res.volume!, 6)} cm³`}>
        <div className={grid3}>
          <Stat hero label="Density" value={`${fmtTrim(res.density, 6)} g/cm³`} sub={`${fmtTrim(res.density * 1000, 4)} kg/m³`} />
          <Stat label="Mass" value={`${fmtTrim(res.mass!, 6)} g`} />
          <Stat label="Volume" value={`${fmtTrim(res.volume!, 6)} cm³`} sub={`${fmtTrim(res.volume! / 1000, 6)} L`} />
        </div>
        <p className="text-xs opacity-60">Density = mass ÷ volume. Water is about 1 g/cm³; objects less dense than water float.</p>
      </ResultPanel>)}
  </div>);
}
