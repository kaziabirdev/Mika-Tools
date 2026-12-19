import { useMemo, useState } from 'react';
import { CalcError, ResultPanel, Stat } from '../../components/calc';

const gcd2 = (a: number, b: number): number => (b === 0 ? a : gcd2(b, a % b));
function factorize(n: number): string {
  if (n === 1) return '1';
  const parts: string[] = []; let x = n;
  for (let p = 2; p * p <= x; p++) {
    let count = 0;
    while (x % p === 0) { x /= p; count++; }
    if (count) parts.push(count > 1 ? `${p}^${count}` : `${p}`);
  }
  if (x > 1) parts.push(`${x}`);
  return parts.join(' × ');
}

export default function GcdLcmCalculator() {
  const [input, setInput] = useState('12, 18, 30');
  const r = useMemo(() => {
    const parts = input.split(/[,\s]+/).filter(Boolean);
    const nums = parts.map(Number);
    if (nums.length < 2) return { error: 'Enter at least two whole numbers, separated by commas.' as string | null };
    if (nums.some((n) => !Number.isInteger(n) || n <= 0)) return { error: 'All values must be positive whole numbers.' as string | null };
    if (nums.some((n) => n > 1e12)) return { error: 'Keep numbers at or below 1,000,000,000,000 for exact factorization.' as string | null };
    const gcd = nums.reduce(gcd2);
    const lcm = nums.reduce((acc, n) => (acc / gcd2(acc, n)) * n, 1);
    if (!Number.isSafeInteger(lcm)) return { error: 'The LCM exceeds exact integer range for these numbers.' as string | null };
    return { error: null as string | null, gcd, lcm, nums };
  }, [input]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <label className="block">
          <span className="label">Numbers (comma separated)</span>
          <input aria-label="Numbers" value={input} onChange={(e) => setInput(e.target.value)} className="input w-full font-mono" />
        </label>
      </div>
      <CalcError message={r.error} />
      {!r.error && (
        <ResultPanel copyText={`GCD = ${r.gcd}, LCM = ${r.lcm}`}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Stat hero label="Greatest common divisor (GCD)" value={String(r.gcd)} />
            <Stat hero label="Least common multiple (LCM)" value={r.lcm!.toLocaleString('en-US')} />
          </div>
          <div className="space-y-1 text-sm">
            <p className="font-semibold">Prime factorization</p>
            {r.nums!.map((n, i) => <p key={i} className="font-mono">{n.toLocaleString('en-US')} = {factorize(n)}</p>)}
          </div>
        </ResultPanel>
      )}
    </div>
  );
}
