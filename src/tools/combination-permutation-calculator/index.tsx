import { useMemo, useState } from 'react';
import { CalcError, NumField, ResultPanel, Stat, grid2, num } from '../../components/calc';

function factorialBig(n: number): bigint { let r = 1n; for (let i = 2; i <= n; i++) r *= BigInt(i); return r; }
export default function CombinationPermutation() {
  const [nS, setN] = useState('10'); const [rS, setR] = useState('3');
  const r = useMemo(() => {
    const n = num(nS), k = num(rS);
    if (n === null || k === null || !Number.isInteger(n) || !Number.isInteger(k) || n < 0 || k < 0)
      return { error: 'n and r must be whole numbers, 0 or more.' };
    if (k > n) return { error: 'r cannot be larger than n.' };
    if (n > 1000) return { error: 'n is capped at 1000 (results have thousands of digits).' };
    const comb = factorialBig(n) / (factorialBig(k) * factorialBig(n - k));
    const perm = factorialBig(n) / factorialBig(n - k);
    const rep = BigInt(n) ** BigInt(k);
    return { error: null as string | null, n, k, comb: comb.toString(), perm: perm.toString(), rep: rep.toString() };
  }, [nS, rS]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid2}>
          <NumField label="n (items to choose from)" value={nS} onChange={setN} />
          <NumField label="r (items chosen)" value={rS} onChange={setR} />
        </div>
        <p className="text-sm opacity-70">Computed exactly with BigInt factorials — no floating-point rounding, even for huge results.</p>
      </div>
      <CalcError message={r.error} />
      {!r.error && (
        <ResultPanel copyText={`C(${r.n},${r.k})=${r.comb}, P(${r.n},${r.k})=${r.perm}, ${r.n}^${r.k}=${r.rep}`}>
          <div className="grid gap-4">
            <Stat hero label={`Combinations C(${r.n}, ${r.k}) — order doesn't matter`} value={r.comb!} />
            <div className={grid2}>
              <Stat label={`Permutations P(${r.n}, ${r.k}) — order matters`} value={r.perm!} />
              <Stat label={`With repetition ${r.n}^${r.k}`} value={r.rep!} />
            </div>
          </div>
        </ResultPanel>
      )}
    </div>
  );
}
