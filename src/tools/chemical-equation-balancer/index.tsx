import { useMemo, useState } from 'react';
import { CalcError, ResultPanel } from '../../components/calc';
import { parseFormula } from '../../components/elements';

// Exact rational arithmetic for the nullspace solve.
type Frac = [number, number];
const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const frac = (n: number, d = 1): Frac => { const g = gcd(n, d) || 1; const s = d < 0 ? -1 : 1; return [(s * n) / g, (s * d) / g]; };
const fsub = (a: Frac, b: Frac): Frac => frac(a[0] * b[1] - b[0] * a[1], a[1] * b[1]);
const fmul = (a: Frac, b: Frac): Frac => frac(a[0] * b[0], a[1] * b[1]);
const fdiv = (a: Frac, b: Frac): Frac => frac(a[0] * b[1], a[1] * b[0]);

function balance(input: string): string {
  const sides = input.split(/->|→|=/);
  if (sides.length !== 2) throw new Error('Write the equation with -> between reactants and products, e.g. H2 + O2 -> H2O.');
  const parseSide = (s: string) => s.split('+').map((part) => {
    const t = part.trim().replace(/^\d+\s*/, ''); // ignore any coefficients typed
    if (!t) throw new Error('Empty compound in equation.');
    return { formula: t, counts: parseFormula(t) };
  });
  const left = parseSide(sides[0]), right = parseSide(sides[1]);
  const compounds = [...left, ...right];
  const elements = [...new Set(compounds.flatMap((c) => [...c.counts.keys()]))];
  // Matrix: rows = elements, cols = compounds (right side negative). Solve M x = 0.
  const M: Frac[][] = elements.map((el) => compounds.map((c, j) =>
    frac((c.counts.get(el) ?? 0) * (j < left.length ? 1 : -1))));
  const rows = M.length, cols = compounds.length;
  const pivotCol: number[] = []; let r = 0;
  for (let c = 0; c < cols && r < rows; c++) {
    const piv = M.findIndex((row, i) => i >= r && row[c][0] !== 0);
    if (piv === -1) continue;
    [M[r], M[piv]] = [M[piv], M[r]];
    const pv = M[r][c];
    M[r] = M[r].map((v) => fdiv(v, pv));
    for (let i = 0; i < rows; i++) {
      if (i !== r && M[i][c][0] !== 0) {
        const factor = M[i][c];
        M[i] = M[i].map((v, k) => fsub(v, fmul(factor, M[r][k])));
      }
    }
    pivotCol.push(c); r++;
  }
  const free = [...Array(cols).keys()].filter((c) => !pivotCol.includes(c));
  if (free.length !== 1) throw new Error('This equation has no unique balance (check the formulas — every element must appear on both sides).');
  const x: Frac[] = Array.from({ length: cols }, () => [0, 1] as Frac);
  x[free[0]] = [1, 1];
  pivotCol.forEach((c, i) => { x[c] = fmul([-1, 1], M[i][free[0]]); });
  if (x.some((v) => v[0] <= 0)) throw new Error('No positive balance exists for this equation as written.');
  const lcm = x.reduce((a, v) => (a * v[1]) / gcd(a, v[1]), 1);
  let coeffs = x.map((v) => (v[0] * lcm) / v[1]);
  const g = coeffs.reduce((a, v) => gcd(a, v), 0);
  coeffs = coeffs.map((v) => v / g);
  const fmtSide = (list: typeof left, offset: number) =>
    list.map((c, i) => `${coeffs[offset + i] > 1 ? coeffs[offset + i] + ' ' : ''}${c.formula}`).join(' + ');
  return `${fmtSide(left, 0)} → ${fmtSide(right, left.length)}`;
}

export default function EquationBalancer() {
  const [input, setInput] = useState('H2 + O2 -> H2O');
  const r = useMemo(() => {
    try { return { error: null as string | null, out: balance(input) }; }
    catch (e) { return { error: (e as Error).message }; }
  }, [input]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <label className="block"><span className="label">Chemical equation</span>
          <input aria-label="Chemical equation" value={input} onChange={(e) => setInput(e.target.value)}
            className="input w-full text-lg" placeholder="H2 + O2 -> H2O" autoCapitalize="none" /></label>
        <div className="flex flex-wrap gap-2">
          {['H2 + O2 -> H2O','CH4 + O2 -> CO2 + H2O','Fe + O2 -> Fe2O3','Ca(OH)2 + HCl -> CaCl2 + H2O','C6H12O6 + O2 -> CO2 + H2O'].map((f) => (
            <button key={f} type="button" className="chip" onClick={() => setInput(f)}>{f}</button>
          ))}
        </div>
        <p className="text-sm opacity-70">Scope: ordinary molecular equations with one unique balance. Ions, charges and redox half-reactions are not supported. Solved exactly with rational arithmetic — no rounding.</p>
      </div>
      <CalcError message={r.error} />
      {!r.error && (
        <ResultPanel copyText={r.out!}>
          <p className="text-center text-2xl font-extrabold" aria-live="polite">{r.out}</p>
        </ResultPanel>
      )}
    </div>
  );
}
