import { useMemo, useState } from 'react';
import { CalcError, fmt, fmtTrim, grid2, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
export default function LensEquationCalculator() {
  const [f, setF] = useState('10'); const [obj, setObj] = useState('30');
  const res = useMemo(() => {
    const F = num(f), Do = num(obj);
    if (F === null || Do === null) return { error: 'Enter focal length and object distance (cm).' };
    if (F === 0 || Do <= 0) return { error: 'Object distance must be more than 0; focal length cannot be 0 (negative = diverging lens).' };
    if (Do === F) return { error: 'Object at the focal point: image forms at infinity — no finite image distance.' };
    const di = 1 / (1 / F - 1 / Do); const m = -di / Do;
    return { error: null, di, m };
  }, [f, obj]);
  return (<div className="space-y-5">
    <div className="panel space-y-4"><div className={grid2}>
      <NumField label="Focal length (negative = diverging)" value={f} onChange={setF} suffix="cm" />
      <NumField label="Object distance" value={obj} onChange={setObj} suffix="cm" min="0" />
    </div><CalcError message={res.error} /></div>
    {!res.error && res.di !== undefined && (
      <ResultPanel copyText={`Image distance ${fmt(res.di)} cm, magnification ${fmt(res.m!)}×`}>
        <div className={grid3}>
          <Stat hero label="Image distance" value={`${fmt(res.di)} cm`} sub={res.di > 0 ? 'real image, opposite side' : 'virtual image, same side'} />
          <Stat label="Magnification" value={`${fmt(res.m!)}×`} sub={res.m! < 0 ? 'inverted' : 'upright'} />
          <Stat label="Image size" value={Math.abs(res.m!) > 1 ? 'Magnified' : Math.abs(res.m!) < 1 ? 'Reduced' : 'Same size'} sub={`${fmtTrim(Math.abs(res.m!) * 100, 2)}% of object`} />
        </div>
        <p className="text-xs opacity-60">Thin-lens equation 1/f = 1/dₒ + 1/dᵢ, magnification m = −dᵢ/dₒ.</p>
      </ResultPanel>)}
  </div>);
}
