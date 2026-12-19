import { useMemo, useState } from 'react';
import { CalcError, ModeTabs, NumField, ResultPanel, Stat, fmtTrim, grid2, num } from '../../components/calc';

type Shape = 'cube' | 'box' | 'sphere' | 'cylinder' | 'cone' | 'pyramid' | 'prism';
const FIELDS: Record<Shape, [string, string][]> = {
  cube: [['side', 'Side length']],
  box: [['length', 'Length'], ['width', 'Width'], ['height', 'Height']],
  sphere: [['radius', 'Radius']],
  cylinder: [['radius', 'Radius'], ['height', 'Height']],
  cone: [['radius', 'Radius'], ['height', 'Height']],
  pyramid: [['baseArea', 'Base area'], ['height', 'Height']],
  prism: [['baseArea', 'Base (cross-section) area'], ['length', 'Length']],
};
export default function Volume3d() {
  const [shape, setShape] = useState<Shape>('cylinder');
  const [vals, setVals] = useState<Record<string, string>>({ side: '4', length: '8', width: '5', height: '10', radius: '3', baseArea: '20' });
  const set = (k: string) => (v: string) => setVals((s) => ({ ...s, [k]: v }));
  const r = useMemo(() => {
    const g = (k: string) => num(vals[k] ?? '');
    for (const [k, label] of FIELDS[shape]) { const v = g(k); if (v === null || v <= 0) return { error: `Enter a positive ${label.toLowerCase()}.` }; }
    let volume = 0, formula = '';
    if (shape === 'cube') { volume = g('side')! ** 3; formula = 'V = s³'; }
    if (shape === 'box') { volume = g('length')! * g('width')! * g('height')!; formula = 'V = l × w × h'; }
    if (shape === 'sphere') { volume = (4 / 3) * Math.PI * g('radius')! ** 3; formula = 'V = 4⁄3πr³'; }
    if (shape === 'cylinder') { volume = Math.PI * g('radius')! ** 2 * g('height')!; formula = 'V = πr²h'; }
    if (shape === 'cone') { volume = (1 / 3) * Math.PI * g('radius')! ** 2 * g('height')!; formula = 'V = ⅓πr²h'; }
    if (shape === 'pyramid') { volume = (1 / 3) * g('baseArea')! * g('height')!; formula = 'V = ⅓ × base area × height'; }
    if (shape === 'prism') { volume = g('baseArea')! * g('length')!; formula = 'V = cross-section area × length'; }
    return { error: null as string | null, volume, formula, litres: volume / 1000 };
  }, [shape, vals]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <ModeTabs value={shape} onChange={setShape} options={[
          { value: 'cube', label: 'Cube' }, { value: 'box', label: 'Box / cuboid' }, { value: 'sphere', label: 'Sphere' },
          { value: 'cylinder', label: 'Cylinder' }, { value: 'cone', label: 'Cone' },
          { value: 'pyramid', label: 'Pyramid' }, { value: 'prism', label: 'Prism' }]} />
        <div className={grid2}>
          {FIELDS[shape].map(([k, label]) => <NumField key={k} label={label} value={vals[k] ?? ''} onChange={set(k)} />)}
        </div>
        <p className="text-sm opacity-70">If your lengths are in centimetres, the litre figure below is exact (1000 cm³ = 1 L).</p>
      </div>
      <CalcError message={r.error} />
      {!r.error && (
        <ResultPanel copyText={`${shape} volume = ${fmtTrim(r.volume!, 6)} cubic units (${r.formula})`}>
          <div className={grid2}>
            <Stat hero label="Volume" value={`${fmtTrim(r.volume!, 4)} unit³`} sub={r.formula} />
            <Stat label="If units are cm" value={`${fmtTrim(r.litres!, 4)} litres`} sub={`${fmtTrim(r.volume!, 2)} cm³ = ${fmtTrim(r.volume!, 2)} mL`} />
          </div>
        </ResultPanel>
      )}
    </div>
  );
}
