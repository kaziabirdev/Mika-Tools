import { useMemo, useState } from 'react';
import { CalcError, ModeTabs, ResultPanel, Stat, fmtTrim } from '../../components/calc';

type Mat = number[][];
const det = (m: Mat): number => {
  const n = m.length;
  if (n === 1) return m[0][0];
  if (n === 2) return m[0][0] * m[1][1] - m[0][1] * m[1][0];
  let d = 0;
  for (let j = 0; j < n; j++) d += (j % 2 ? -1 : 1) * m[0][j] * det(m.slice(1).map((row) => row.filter((_, c) => c !== j)));
  return d;
};
const transpose = (m: Mat): Mat => m[0].map((_, j) => m.map((row) => row[j]));
const inverse = (m: Mat): Mat | null => {
  const d = det(m); if (d === 0) return null;
  const cof: Mat = m.map((row, i) => row.map((_, j) =>
    ((i + j) % 2 ? -1 : 1) * det(m.filter((_, r) => r !== i).map((r) => r.filter((_, c) => c !== j)))));
  return transpose(cof).map((row) => row.map((v) => v / d));
};
const show = (m: Mat) => m.map((row) => row.map((v) => fmtTrim(v, 6)).join('  ')).join('\n');

function Grid({ label, values, onChange }: { label: string; values: string[][]; onChange: (v: string[][]) => void }) {
  return (
    <div>
      <span className="label">{label}</span>
      <div className="space-y-2">
        {values.map((row, i) => (
          <div key={i} className="flex gap-2">
            {row.map((v, j) => (
              <input key={j} aria-label={`${label} row ${i + 1} column ${j + 1}`} type="number" step="any" value={v}
                onChange={(e) => { const next = values.map((r) => [...r]); next[i][j] = e.target.value; onChange(next); }}
                className="input w-full text-center" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function MatrixCalculator() {
  const [size, setSize] = useState<'2' | '3' | '4'>('2');
  const [op, setOp] = useState<'add' | 'subtract' | 'multiply' | 'transpose' | 'inverse'>('multiply');
  const [a, setA] = useState<string[][]>([['1', '2'], ['3', '4']]);
  const [b, setB] = useState<string[][]>([['5', '6'], ['7', '8']]);
  const resize = (s: '2' | '3' | '4') => {
    const n = Number(s); setSize(s);
    const fit = (m: string[][]) => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => m[i]?.[j] ?? (i === j ? '1' : '0')));
    setA(fit(a)); setB(fit(b));
  };
  const r = useMemo(() => {
    const parse = (m: string[][]): Mat | null => {
      const out = m.map((row) => row.map((v) => Number(v)));
      return out.flat().every((v) => Number.isFinite(v)) && m.flat().every((v) => v.trim() !== '') ? out : null;
    };
    const A = parse(a); const B = parse(b);
    if (!A || !B) return { error: 'Fill every matrix cell with a number.' as string | null };
    let result: Mat | null = null;
    if (op === 'add') result = A.map((row, i) => row.map((v, j) => v + B[i][j]));
    else if (op === 'subtract') result = A.map((row, i) => row.map((v, j) => v - B[i][j]));
    else if (op === 'multiply') result = A.map((row) => B[0].map((_, j) => row.reduce((sum, v, k) => sum + v * B[k][j], 0)));
    else if (op === 'transpose') result = transpose(A);
    else { result = inverse(A); if (!result) return { error: 'Matrix A is singular (determinant 0) — it has no inverse.' as string | null }; }
    return { error: null as string | null, result, detA: det(A), detB: det(B) };
  }, [a, b, op]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className="flex flex-wrap gap-4">
          <ModeTabs value={size} onChange={resize} options={[{ value: '2', label: '2×2' }, { value: '3', label: '3×3' }, { value: '4', label: '4×4' }]} />
          <ModeTabs value={op} onChange={setOp} options={[
            { value: 'add', label: 'A + B' }, { value: 'subtract', label: 'A − B' }, { value: 'multiply', label: 'A × B' },
            { value: 'transpose', label: 'Transpose A' }, { value: 'inverse', label: 'Inverse A⁻¹' }]} />
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <Grid label="Matrix A" values={a} onChange={setA} />
          <Grid label="Matrix B" values={b} onChange={setB} />
        </div>
      </div>
      <CalcError message={r.error} />
      {!r.error && r.result && (
        <ResultPanel copyText={show(r.result)}>
          <div className="rounded-2xl border border-transparent bg-gradient-to-r from-pink-600 to-violet-600 p-4 text-white">
            <p className="text-xs font-semibold uppercase tracking-wide text-white/80">Result</p>
            <pre className="mt-2 overflow-x-auto font-mono text-xl font-bold">{show(r.result)}</pre>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Stat label="Determinant of A" value={fmtTrim(r.detA!, 6)} />
            <Stat label="Determinant of B" value={fmtTrim(r.detB!, 6)} />
          </div>
        </ResultPanel>
      )}
    </div>
  );
}
