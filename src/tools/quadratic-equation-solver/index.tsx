import { useMemo, useState } from 'react';
import { CalcError, NumField, ResultPanel, Stat, fmtTrim, grid3, num } from '../../components/calc';

export default function QuadraticEquationSolver() {
  const [aS, setA] = useState('1'); const [bS, setB] = useState('-5'); const [cS, setC] = useState('6');
  const r = useMemo(() => {
    const [a, b, c] = [num(aS), num(bS), num(cS)];
    if (a === null || b === null || c === null) return { error: 'Enter all three coefficients.' as string | null };
    if (a === 0) return { error: 'a cannot be zero — that would be a linear equation, not quadratic.' as string | null };
    const disc = b * b - 4 * a * c;
    const vertexX = -b / (2 * a);
    const vertexY = a * vertexX * vertexX + b * vertexX + c;
    let roots: string; let kind: string;
    if (disc > 0) {
      const s = Math.sqrt(disc);
      roots = `x = ${fmtTrim((-b + s) / (2 * a), 6)}  or  x = ${fmtTrim((-b - s) / (2 * a), 6)}`;
      kind = 'Two distinct real roots';
    } else if (disc === 0) {
      roots = `x = ${fmtTrim(vertexX, 6)} (repeated root)`;
      kind = 'One repeated real root';
    } else {
      const real = -b / (2 * a); const imag = Math.sqrt(-disc) / (2 * Math.abs(a));
      roots = `x = ${fmtTrim(real, 6)} ± ${fmtTrim(imag, 6)}i`;
      kind = 'Two complex roots (no real solutions)';
    }
    const eq = `${fmtTrim(a)}x² ${b < 0 ? '−' : '+'} ${fmtTrim(Math.abs(b))}x ${c < 0 ? '−' : '+'} ${fmtTrim(Math.abs(c))} = 0`;
    return { error: null as string | null, disc, roots, kind, vertexX, vertexY, eq, a, b, c };
  }, [aS, bS, cS]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <p className="font-mono text-lg">ax² + bx + c = 0</p>
        <div className={grid3}>
          <NumField label="a" value={aS} onChange={setA} />
          <NumField label="b" value={bS} onChange={setB} />
          <NumField label="c" value={cS} onChange={setC} />
        </div>
      </div>
      <CalcError message={r.error} />
      {!r.error && (
        <ResultPanel copyText={`${r.eq} → ${r.roots}`}>
          <Stat hero label={r.eq!} value={r.roots!} sub={r.kind} />
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat label="Discriminant (b² − 4ac)" value={fmtTrim(r.disc!, 6)} />
            <Stat label="Vertex" value={`(${fmtTrim(r.vertexX!, 4)}, ${fmtTrim(r.vertexY!, 4)})`} />
            <Stat label="Opens" value={r.a! > 0 ? 'Upward ∪' : 'Downward ∩'} sub={`axis of symmetry x = ${fmtTrim(r.vertexX!, 4)}`} />
          </div>
          <ol className="list-decimal space-y-1 pl-5 text-sm opacity-80">
            <li>Discriminant: ({fmtTrim(r.b!)})² − 4({fmtTrim(r.a!)})({fmtTrim(r.c!)}) = {fmtTrim(r.disc!, 6)}</li>
            <li>Quadratic formula: x = (−b ± √discriminant) / 2a</li>
            <li>{r.roots}</li>
          </ol>
        </ResultPanel>
      )}
    </div>
  );
}
