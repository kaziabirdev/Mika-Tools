import { useMemo, useState } from 'react';
import { CalcError, ModeTabs, NumField, ResultPanel, Stat, fmtTrim, grid2, num } from '../../components/calc';

type Shape = 'cube' | 'box' | 'sphere' | 'cylinder' | 'cone';
const FIELDS: Record<Shape, [string, string][]> = {
  cube: [['side', 'Side length']],
  box: [['length', 'Length'], ['width', 'Width'], ['height', 'Height']],
  sphere: [['radius', 'Radius']],
  cylinder: [['radius', 'Radius'], ['height', 'Height']],
  cone: [['radius', 'Radius'], ['height', 'Height']],
};
export default function SurfaceArea() {
  const [shape, setShape] = useState<Shape>('cylinder');
  const [vals, setVals] = useState<Record<string, string>>({ side: '4', length: '8', width: '5', height: '10', radius: '3' });
  const set = (k: string) => (v: string) => setVals((s) => ({ ...s, [k]: v }));
  const r = useMemo(() => {
    const g = (k: string) => num(vals[k] ?? '');
    for (const [k, label] of FIELDS[shape]) { const v = g(k); if (v === null || v <= 0) return { error: `Enter a positive ${label.toLowerCase()}.` }; }
    let total = 0, lateral: number | null = null, formula = '';
    if (shape === 'cube') { total = 6 * g('side')! ** 2; lateral = 4 * g('side')! ** 2; formula = 'SA = 6s²'; }
    if (shape === 'box') { const l = g('length')!, w = g('width')!, h = g('height')!; total = 2 * (l * w + l * h + w * h); lateral = 2 * h * (l + w); formula = 'SA = 2(lw + lh + wh)'; }
    if (shape === 'sphere') { total = 4 * Math.PI * g('radius')! ** 2; formula = 'SA = 4πr²'; }
    if (shape === 'cylinder') { const rr = g('radius')!, h = g('height')!; lateral = 2 * Math.PI * rr * h; total = lateral + 2 * Math.PI * rr ** 2; formula = 'SA = 2πr(r + h)'; }
    if (shape === 'cone') { const rr = g('radius')!, h = g('height')!; const slant = Math.sqrt(rr ** 2 + h ** 2); lateral = Math.PI * rr * slant; total = lateral + Math.PI * rr ** 2; formula = `SA = πr(r + l), slant l = ${fmtTrim(slant, 4)}`; }
    return { error: null as string | null, total, lateral, formula };
  }, [shape, vals]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <ModeTabs value={shape} onChange={setShape} options={[
          { value: 'cube', label: 'Cube' }, { value: 'box', label: 'Box / cuboid' }, { value: 'sphere', label: 'Sphere' },
          { value: 'cylinder', label: 'Cylinder' }, { value: 'cone', label: 'Cone' }]} />
        <div className={grid2}>
          {FIELDS[shape].map(([k, label]) => <NumField key={k} label={label} value={vals[k] ?? ''} onChange={set(k)} />)}
        </div>
      </div>
      <CalcError message={r.error} />
      {!r.error && (
        <ResultPanel copyText={`${shape} surface area = ${fmtTrim(r.total!, 6)} square units (${r.formula})`}>
          <div className={grid2}>
            <Stat hero label="Total surface area" value={`${fmtTrim(r.total!, 4)} unit²`} sub={r.formula} />
            <Stat label="Lateral / curved area" value={r.lateral === null || r.lateral === undefined ? '—' : `${fmtTrim(r.lateral, 4)} unit²`}
              sub={r.lateral === null ? 'A sphere has no separate lateral area' : 'Excludes top and bottom faces'} />
          </div>
        </ResultPanel>
      )}
    </div>
  );
}
