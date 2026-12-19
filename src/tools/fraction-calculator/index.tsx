import { useMemo, useState } from 'react';
import { CalcError, NumField, ResultPanel, Stat, fmtTrim, num } from '../../components/calc';

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
function simplify(n: number, d: number): [number, number] {
  if (d < 0) { n = -n; d = -d; }
  const g = gcd(n, d) || 1;
  return [n / g, d / g];
}
type Op = '+' | '−' | '×' | '÷';

export default function FractionCalculator() {
  const [n1, setN1] = useState('3'); const [d1, setD1] = useState('4');
  const [n2, setN2] = useState('2'); const [d2, setD2] = useState('5');
  const [op, setOp] = useState<Op>('+');
  const r = useMemo(() => {
    const [a, b, c, d] = [num(n1), num(d1), num(n2), num(d2)];
    if ([a, b, c, d].some((x) => x === null || !Number.isInteger(x))) return { error: 'Enter whole numbers in all four boxes.' as string | null };
    if (b === 0 || d === 0) return { error: 'A denominator cannot be zero.' as string | null };
    if (op === '÷' && c === 0) return { error: 'Cannot divide by a zero fraction.' as string | null };
    let rn: number; let rd: number;
    if (op === '+') { rn = a! * d! + c! * b!; rd = b! * d!; }
    else if (op === '−') { rn = a! * d! - c! * b!; rd = b! * d!; }
    else if (op === '×') { rn = a! * c!; rd = b! * d!; }
    else { rn = a! * d!; rd = b! * c!; }
    const [sn, sd] = simplify(rn, rd);
    const whole = Math.trunc(sn / sd); const rem = Math.abs(sn % sd);
    const mixed = sd !== 1 && whole !== 0 && rem !== 0 ? `${whole} ${rem}/${sd}` : null;
    return { error: null as string | null, sn, sd, mixed, decimal: sn / sd };
  }, [n1, d1, n2, d2, op]);
  const fracInput = (n: string, setN: (v: string) => void, d: string, setD: (v: string) => void, label: string) => (
    <div className="w-28 space-y-2">
      <NumField label={`${label} numerator`} value={n} onChange={setN} step="1" />
      <div className="border-t-2 border-neutral-400 dark:border-neutral-600" />
      <NumField label={`${label} denominator`} value={d} onChange={setD} step="1" />
    </div>
  );
  return (
    <div className="space-y-5">
      <div className="panel">
        <div className="flex flex-wrap items-center gap-5">
          {fracInput(n1, setN1, d1, setD1, 'First')}
          <div className="flex gap-2" role="group" aria-label="Operation">
            {(['+', '−', '×', '÷'] as Op[]).map((o) => (
              <button key={o} type="button" aria-pressed={op === o} onClick={() => setOp(o)} className={`chip text-lg ${op === o ? 'chip-active' : ''}`}>{o}</button>
            ))}
          </div>
          {fracInput(n2, setN2, d2, setD2, 'Second')}
        </div>
      </div>
      <CalcError message={r.error} />
      {!r.error && (
        <ResultPanel copyText={`${n1}/${d1} ${op} ${n2}/${d2} = ${r.sd === 1 ? r.sn : `${r.sn}/${r.sd}`}${r.mixed ? ` = ${r.mixed}` : ''} ≈ ${fmtTrim(r.decimal!, 6)}`}>
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat hero label="Simplified result" value={r.sd === 1 ? String(r.sn) : `${r.sn}/${r.sd}`} />
            <Stat label="Mixed number" value={r.mixed ?? '—'} />
            <Stat label="Decimal" value={fmtTrim(r.decimal!, 6)} />
          </div>
        </ResultPanel>
      )}
    </div>
  );
}
