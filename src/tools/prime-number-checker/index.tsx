import { useMemo, useState } from 'react';
import { CalcError, NumField, ResultPanel, Stat, grid2, num } from '../../components/calc';

function isPrime(n: number): boolean {
  if (n < 2) return false;
  if (n % 2 === 0) return n === 2;
  for (let i = 3; i * i <= n; i += 2) if (n % i === 0) return false;
  return true;
}
function factors(n: number): number[] {
  const out: number[] = [];
  for (let i = 1; i * i <= n; i++) if (n % i === 0) { out.push(i); if (i * i !== n) out.push(n / i); }
  return out.sort((a, b) => a - b);
}
function primesInRange(lo: number, hi: number): number[] {
  if (hi < 2 || hi - lo > 100000) return [];
  const sieve = new Array(hi + 1).fill(true); sieve[0] = sieve[1] = false;
  for (let i = 2; i * i <= hi; i++) if (sieve[i]) for (let j = i * i; j <= hi; j += i) sieve[j] = false;
  const out: number[] = [];
  for (let i = Math.max(2, lo); i <= hi; i++) if (sieve[i]) out.push(i);
  return out;
}

export default function PrimeNumberChecker() {
  const [value, setValue] = useState('97');
  const [lo, setLo] = useState('1');
  const [hi, setHi] = useState('100');
  const r = useMemo(() => {
    const n = num(value);
    if (n === null || !Number.isInteger(n) || n < 0) return { error: 'Enter a whole number (0 or greater).' as string | null };
    if (n > 1e12) return { error: 'Please keep it under 1 trillion for an instant exact check.' as string | null };
    const prime = isPrime(n);
    const fac = n > 0 ? factors(n) : [];
    const a = num(lo); const b = num(hi);
    const range = a !== null && b !== null && b >= a && b - a <= 100000 ? primesInRange(Math.floor(a), Math.floor(b)) : null;
    return { error: null as string | null, n, prime, fac, range };
  }, [value, lo, hi]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <NumField label="Number to check" value={value} onChange={setValue} step="1" min="0" />
        <div className={grid2}>
          <NumField label="Primes from" value={lo} onChange={setLo} step="1" />
          <NumField label="Primes to" value={hi} onChange={setHi} step="1" />
        </div>
      </div>
      <CalcError message={r.error} />
      {!r.error && (
        <ResultPanel copyText={`${r.n} is ${r.prime ? 'prime' : 'not prime'}. Factors: ${r.fac!.join(', ')}`}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Stat hero label={`${r.n!.toLocaleString()} is`} value={r.prime ? 'Prime ✓' : 'Not prime'} sub={r.n === 1 ? '1 is neither prime nor composite' : undefined} />
            <Stat label="All factors" value={r.fac!.length ? r.fac!.join(', ') : '—'} sub={`${r.fac!.length} factor${r.fac!.length === 1 ? '' : 's'}`} />
          </div>
          {r.range && (
            <div>
              <p className="label">Primes in range ({r.range.length})</p>
              <p className="break-words font-mono text-sm leading-relaxed">{r.range.join(', ') || 'None'}</p>
            </div>
          )}
        </ResultPanel>
      )}
    </div>
  );
}
