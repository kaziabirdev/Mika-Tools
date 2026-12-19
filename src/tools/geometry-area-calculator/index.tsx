import { useMemo, useState } from 'react';
import { CalcError, ModeTabs, NumField, ResultPanel, Stat, fmtTrim, grid2, num } from '../../components/calc';

type Shape = 'rectangle' | 'triangle' | 'circle' | 'trapezoid' | 'parallelogram' | 'ellipse' | 'regular-polygon';
const FIELDS: Record<Shape, [string, string][]> = {
  rectangle: [['length', 'Length'], ['width', 'Width']],
  triangle: [['base', 'Base'], ['height', 'Height'], ['sideB', 'Side b (optional, for perimeter)'], ['sideC', 'Side c (optional, for perimeter)']],
  circle: [['radius', 'Radius']],
  trapezoid: [['a', 'Parallel side a'], ['b', 'Parallel side b'], ['height', 'Height']],
  parallelogram: [['base', 'Base'], ['height', 'Height'], ['side', 'Slanted side (optional, for perimeter)']],
  ellipse: [['a', 'Semi-axis a'], ['b', 'Semi-axis b']],
  'regular-polygon': [['sides', 'Number of sides'], ['side', 'Side length']],
};
export default function GeometryArea() {
  const [shape, setShape] = useState<Shape>('rectangle');
  const [vals, setVals] = useState<Record<string, string>>({ length: '8', width: '5', base: '10', height: '6', radius: '5', a: '7', b: '4', side: '6', sides: '6', sideB: '', sideC: '' });
  const set = (k: string) => (v: string) => setVals((s) => ({ ...s, [k]: v }));
  const r = useMemo(() => {
    const g = (k: string) => num(vals[k] ?? '');
    const req = FIELDS[shape].filter(([k]) => !k.startsWith('side') || shape === 'regular-polygon');
    for (const [k, label] of req) { const v = g(k); if (v === null || v <= 0) return { error: `Enter a positive ${label.toLowerCase()}.` }; }
    let area = 0, perimeter: number | null = null, formula = '';
    if (shape === 'rectangle') { area = g('length')! * g('width')!; perimeter = 2 * (g('length')! + g('width')!); formula = 'A = length × width'; }
    if (shape === 'triangle') {
      area = 0.5 * g('base')! * g('height')!; formula = 'A = ½ × base × height';
      if (g('sideB') && g('sideC')) perimeter = g('base')! + g('sideB')! + g('sideC')!;
    }
    if (shape === 'circle') { area = Math.PI * g('radius')! ** 2; perimeter = 2 * Math.PI * g('radius')!; formula = 'A = πr², C = 2πr'; }
    if (shape === 'trapezoid') { area = 0.5 * (g('a')! + g('b')!) * g('height')!; formula = 'A = ½(a + b) × height'; }
    if (shape === 'parallelogram') {
      area = g('base')! * g('height')!; formula = 'A = base × height';
      if (g('side')) perimeter = 2 * (g('base')! + g('side')!);
    }
    if (shape === 'ellipse') {
      area = Math.PI * g('a')! * g('b')!; formula = 'A = πab; perimeter is Ramanujan’s approximation (labelled)';
      const a = g('a')!, b = g('b')!;
      perimeter = Math.PI * (3 * (a + b) - Math.sqrt((3 * a + b) * (a + 3 * b)));
    }
    if (shape === 'regular-polygon') {
      const n = g('sides')!, s = g('side')!;
      if (!Number.isInteger(n) || n < 3) return { error: 'A polygon needs at least 3 whole sides.' };
      area = (n * s * s) / (4 * Math.tan(Math.PI / n)); perimeter = n * s;
      formula = 'A = n·s² / (4·tan(π/n))';
    }
    return { error: null as string | null, area, perimeter, formula };
  }, [shape, vals]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <ModeTabs value={shape} onChange={setShape} options={[
          { value: 'rectangle', label: 'Rectangle' }, { value: 'triangle', label: 'Triangle' }, { value: 'circle', label: 'Circle' },
          { value: 'trapezoid', label: 'Trapezoid' }, { value: 'parallelogram', label: 'Parallelogram' },
          { value: 'ellipse', label: 'Ellipse' }, { value: 'regular-polygon', label: 'Regular polygon' }]} />
        <div className={grid2}>
          {FIELDS[shape].map(([k, label]) => (
            <NumField key={k} label={label} value={vals[k] ?? ''} onChange={set(k)} />
          ))}
        </div>
        <p className="text-sm opacity-70">Use any unit — area is in square units, perimeter in the same unit.</p>
      </div>
      <CalcError message={r.error} />
      {!r.error && (
        <ResultPanel copyText={`${shape}: area=${fmtTrim(r.area!, 6)}${r.perimeter !== null && r.perimeter !== undefined ? `, perimeter=${fmtTrim(r.perimeter, 6)}` : ''} (${r.formula})`}>
          <div className={grid2}>
            <Stat hero label="Area" value={fmtTrim(r.area!, 4)} sub={r.formula} />
            <Stat label={shape === 'circle' ? 'Circumference' : 'Perimeter'}
              value={r.perimeter !== null && r.perimeter !== undefined ? fmtTrim(r.perimeter, 4) : '—'}
              sub={r.perimeter === null ? 'Add the side lengths to compute it' : shape === 'ellipse' ? 'Approximate (Ramanujan)' : undefined} />
          </div>
        </ResultPanel>
      )}
    </div>
  );
}
