import { useMemo, useState } from 'react';
import { CalcError, NumField, ResultPanel, Stat, fmtTrim, grid2, num } from '../../components/calc';

export default function SlopeCalculator() {
  const [v, setV] = useState({ x1: '1', y1: '2', x2: '4', y2: '8' });
  const set = (k: keyof typeof v) => (val: string) => setV((s) => ({ ...s, [k]: val }));
  const r = useMemo(() => {
    const n: Record<string, number> = {};
    for (const k of Object.keys(v)) { const val = num(v[k as keyof typeof v]); if (val === null) return { error: 'Enter numbers for both points.' }; n[k] = val; }
    if (n.x1 === n.x2 && n.y1 === n.y2) return { error: 'The two points are identical — no unique line.' };
    const dx = n.x2 - n.x1, dy = n.y2 - n.y1;
    if (dx === 0) return { error: null as string | null, vertical: true, equation: `x = ${fmtTrim(n.x1, 4)}`, dx, dy };
    const m = dy / dx, b = n.y1 - m * n.x1;
    const angle = (Math.atan(m) * 180) / Math.PI;
    const eq = `y = ${fmtTrim(m, 6)}x ${b >= 0 ? '+' : '−'} ${fmtTrim(Math.abs(b), 6)}`;
    return { error: null as string | null, vertical: false, m, b, angle, equation: eq, dx, dy,
      dist: Math.sqrt(dx * dx + dy * dy) };
  }, [v]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid2}>
          <NumField label="x₁" value={v.x1} onChange={set('x1')} /><NumField label="y₁" value={v.y1} onChange={set('y1')} />
          <NumField label="x₂" value={v.x2} onChange={set('x2')} /><NumField label="y₂" value={v.y2} onChange={set('y2')} />
        </div>
      </div>
      <CalcError message={r.error} />
      {!r.error && (
        <ResultPanel copyText={r.vertical ? `Vertical line ${r.equation}, slope undefined` : `Slope m=${fmtTrim(r.m!, 6)}, ${r.equation}`}>
          <div className={grid2}>
            <Stat hero label="Slope (m = Δy/Δx)" value={r.vertical ? 'undefined' : fmtTrim(r.m!, 6)}
              sub={`Δy=${fmtTrim(r.dy!, 4)}, Δx=${fmtTrim(r.dx!, 4)}`} />
            <Stat label="Line equation" value={r.equation!} />
            {!r.vertical && <Stat label="y-intercept (b)" value={fmtTrim(r.b!, 6)} />}
            {!r.vertical && <Stat label="Angle to x-axis" value={`${fmtTrim(r.angle!, 4)}°`} sub={`Distance between points: ${fmtTrim(r.dist!, 6)}`} />}
          </div>
        </ResultPanel>
      )}
    </div>
  );
}
