import { useMemo, useState } from 'react';
import { CalcError, ModeTabs, NumField, ResultPanel, Stat, fmtTrim, grid2, num } from '../../components/calc';

export default function DistancePoints() {
  const [dim, setDim] = useState<'2d' | '3d'>('2d');
  const [v, setV] = useState({ x1: '1', y1: '2', z1: '0', x2: '4', y2: '6', z2: '0' });
  const set = (k: keyof typeof v) => (val: string) => setV((s) => ({ ...s, [k]: val }));
  const r = useMemo(() => {
    const keys = dim === '2d' ? ['x1', 'y1', 'x2', 'y2'] : ['x1', 'y1', 'z1', 'x2', 'y2', 'z2'];
    const n: Record<string, number> = {};
    for (const k of keys) { const val = num(v[k as keyof typeof v]); if (val === null) return { error: 'Enter numbers for every coordinate.' }; n[k] = val; }
    const dx = n.x2 - n.x1, dy = n.y2 - n.y1, dz = dim === '3d' ? n.z2 - n.z1 : 0;
    const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
    const mid = dim === '2d'
      ? `(${(n.x1 + n.x2) / 2}, ${(n.y1 + n.y2) / 2})`
      : `(${(n.x1 + n.x2) / 2}, ${(n.y1 + n.y2) / 2}, ${(n.z1 + n.z2) / 2})`;
    const slope = dim === '2d' ? (dx === 0 ? null : dy / dx) : undefined;
    return { error: null as string | null, dist, mid, dx, dy, dz, slope };
  }, [dim, v]);
  const fields: [keyof typeof v, string][] = dim === '2d'
    ? [['x1', 'x₁'], ['y1', 'y₁'], ['x2', 'x₂'], ['y2', 'y₂']]
    : [['x1', 'x₁'], ['y1', 'y₁'], ['z1', 'z₁'], ['x2', 'x₂'], ['y2', 'y₂'], ['z2', 'z₂']];
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <ModeTabs value={dim} onChange={setDim} options={[{ value: '2d', label: '2D points' }, { value: '3d', label: '3D points' }]} />
        <div className={grid2}>
          {fields.map(([k, label]) => <NumField key={k} label={label} value={v[k]} onChange={set(k)} />)}
        </div>
      </div>
      <CalcError message={r.error} />
      {!r.error && (
        <ResultPanel copyText={`Distance = ${fmtTrim(r.dist!, 6)}, midpoint = ${r.mid}`}>
          <div className={grid2}>
            <Stat hero label="Distance" value={fmtTrim(r.dist!, 6)} sub={`Δx=${fmtTrim(r.dx!, 4)}, Δy=${fmtTrim(r.dy!, 4)}${dim === '3d' ? `, Δz=${fmtTrim(r.dz!, 4)}` : ''}`} />
            <Stat label="Midpoint" value={r.mid!} />
            {dim === '2d' && <Stat label="Slope" value={r.slope === null ? 'undefined (vertical)' : fmtTrim(r.slope!, 6)} />}
            <Stat label="Manhattan distance" value={fmtTrim(Math.abs(r.dx!) + Math.abs(r.dy!) + Math.abs(r.dz!), 6)} sub="Grid / taxicab distance" />
          </div>
        </ResultPanel>
      )}
    </div>
  );
}
