import { useMemo, useState } from 'react';
import { CalcError, NumField, ResultPanel, Stat, fmtTrim, grid3, num } from '../../components/calc';

export default function TriangleCalculator() {
  const [aS, setA] = useState('3'); const [bS, setB] = useState('4'); const [cS, setC] = useState('5');
  const r = useMemo(() => {
    const [a, b, c] = [num(aS), num(bS), num(cS)];
    if (a === null || b === null || c === null) return { error: 'Enter all three side lengths.' as string | null };
    if (a <= 0 || b <= 0 || c <= 0) return { error: 'Sides must be positive.' as string | null };
    if (a + b <= c || a + c <= b || b + c <= a) return { error: 'These sides cannot form a triangle (triangle inequality fails).' as string | null };
    const s = (a + b + c) / 2;
    const area = Math.sqrt(s * (s - a) * (s - b) * (s - c));
    const ang = (x: number, y: number, z: number) => (Math.acos(Math.min(1, Math.max(-1, (y * y + z * z - x * x) / (2 * y * z)))) * 180) / Math.PI;
    const A = ang(a, b, c), B = ang(b, a, c), C = ang(c, a, b);
    const sides = [a, b, c].sort((x, y) => x - y);
    const pyth = sides[0] ** 2 + sides[1] ** 2 - sides[2] ** 2;
    const angleKind = Math.abs(pyth) < 1e-9 ? 'Right' : pyth > 0 ? 'Acute' : 'Obtuse';
    const sideKind = a === b && b === c ? 'Equilateral' : a === b || b === c || a === c ? 'Isosceles' : 'Scalene';
    return { error: null as string | null, area, perimeter: a + b + c, A, B, C, kind: `${angleKind} · ${sideKind}`, height: (2 * area) / a };
  }, [aS, bS, cS]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid3}>
          <NumField label="Side a" value={aS} onChange={setA} />
          <NumField label="Side b" value={bS} onChange={setB} />
          <NumField label="Side c" value={cS} onChange={setC} />
        </div>
        <p className="text-sm opacity-70">Angle A is opposite side a, and so on. Area uses Heron&apos;s formula.</p>
      </div>
      <CalcError message={r.error} />
      {!r.error && (
        <ResultPanel copyText={`Area ${fmtTrim(r.area!, 6)}, perimeter ${fmtTrim(r.perimeter!, 6)}, angles ${fmtTrim(r.A!, 2)}°, ${fmtTrim(r.B!, 2)}°, ${fmtTrim(r.C!, 2)}°`}>
          <Stat hero label="Area" value={fmtTrim(r.area!, 6)} sub={r.kind} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="Perimeter" value={fmtTrim(r.perimeter!, 6)} />
            <Stat label="Angle A" value={`${fmtTrim(r.A!, 2)}°`} />
            <Stat label="Angle B" value={`${fmtTrim(r.B!, 2)}°`} />
            <Stat label="Angle C" value={`${fmtTrim(r.C!, 2)}°`} />
          </div>
          <Stat label="Height on base a" value={fmtTrim(r.height!, 6)} />
        </ResultPanel>
      )}
    </div>
  );
}
