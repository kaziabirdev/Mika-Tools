import { useMemo, useState } from 'react';
import { CalcError, ModeTabs, NumField, ResultPanel, Stat, fmtTrim, grid2, num } from '../../components/calc';

type Missing = 'c' | 'a' | 'b';
export default function PythagoreanTheoremCalculator() {
  const [missing, setMissing] = useState<Missing>('c');
  const [aS, setA] = useState('3'); const [bS, setB] = useState('4'); const [cS, setC] = useState('5');
  const r = useMemo(() => {
    const [a, b, c] = [num(aS), num(bS), num(cS)];
    const known = missing === 'c' ? [a, b] : missing === 'a' ? [b, c] : [a, c];
    if (known.some((v) => v === null || v <= 0)) return { error: 'Enter positive values for the two known sides.' as string | null };
    let A = a ?? 0, B = b ?? 0, C = c ?? 0;
    if (missing === 'c') C = Math.sqrt(A * A + B * B);
    else if (missing === 'a') { if (C <= B) return { error: 'Hypotenuse c must be longer than leg b.' as string | null }; A = Math.sqrt(C * C - B * B); }
    else { if (C <= A) return { error: 'Hypotenuse c must be longer than leg a.' as string | null }; B = Math.sqrt(C * C - A * A); }
    const angleA = (Math.asin(A / C) * 180) / Math.PI;
    return { error: null as string | null, A, B, C, area: (A * B) / 2, perimeter: A + B + C, angleA, angleB: 90 - angleA };
  }, [missing, aS, bS, cS]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <p className="font-mono text-lg">a² + b² = c²</p>
        <ModeTabs value={missing} onChange={setMissing} options={[
          { value: 'c', label: 'Find hypotenuse c' }, { value: 'a', label: 'Find leg a' }, { value: 'b', label: 'Find leg b' }]} />
        <div className={grid2}>
          {missing !== 'a' && <NumField label="Leg a" value={aS} onChange={setA} />}
          {missing !== 'b' && <NumField label="Leg b" value={bS} onChange={setB} />}
          {missing !== 'c' && <NumField label="Hypotenuse c" value={cS} onChange={setC} />}
        </div>
      </div>
      <CalcError message={r.error} />
      {!r.error && (
        <ResultPanel copyText={`a=${fmtTrim(r.A!, 6)}, b=${fmtTrim(r.B!, 6)}, c=${fmtTrim(r.C!, 6)}`}>
          <Stat hero label={missing === 'c' ? 'Hypotenuse c' : `Leg ${missing}`}
            value={fmtTrim(missing === 'c' ? r.C! : missing === 'a' ? r.A! : r.B!, 6)} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="Area" value={fmtTrim(r.area!, 6)} />
            <Stat label="Perimeter" value={fmtTrim(r.perimeter!, 6)} />
            <Stat label="Angle opposite a" value={`${fmtTrim(r.angleA!, 2)}°`} />
            <Stat label="Angle opposite b" value={`${fmtTrim(r.angleB!, 2)}°`} />
          </div>
        </ResultPanel>
      )}
    </div>
  );
}
