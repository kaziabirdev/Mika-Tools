import { useMemo, useState } from 'react';
import { CalcError, NumField, ResultPanel, Stat, fmtTrim, grid2, num } from '../../components/calc';

export default function ExponentCalculator() {
  const [baseS, setBase] = useState('2'); const [expS, setExp] = useState('10');
  const [rootS, setRoot] = useState('2');
  const r = useMemo(() => {
    const [base, exp, root] = [num(baseS), num(expS), num(rootS)];
    if (base === null || exp === null || root === null) return { error: 'Enter base, exponent and root index.' as string | null };
    if (root === 0) return { error: 'Root index cannot be zero.' as string | null };
    if (base < 0 && !Number.isInteger(exp)) return { error: 'A negative base with a fractional exponent is not a real number.' as string | null };
    if (base < 0 && Number.isInteger(root) && root % 2 === 0) return { error: 'Even root of a negative number is not a real number.' as string | null };
    const power = Math.pow(base, exp);
    const rootVal = base < 0 ? -Math.pow(-base, 1 / root) : Math.pow(base, 1 / root);
    if (!Number.isFinite(power) || !Number.isFinite(rootVal)) return { error: 'Result is too large or undefined.' as string | null };
    return { error: null as string | null, power, rootVal, square: base * base, cube: base * base * base,
      reciprocal: exp === 0 ? 1 : Math.pow(base, -exp), base, exp, root };
  }, [baseS, expS, rootS]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid2}>
          <NumField label="Base" value={baseS} onChange={setBase} />
          <NumField label="Exponent" value={expS} onChange={setExp} />
        </div>
        <NumField label="Root index (for nth root of base)" value={rootS} onChange={setRoot} />
      </div>
      <CalcError message={r.error} />
      {!r.error && (
        <ResultPanel copyText={`${r.base}^${r.exp} = ${fmtTrim(r.power!, 8)}`}>
          <Stat hero label={`${fmtTrim(r.base!, 4)} ^ ${fmtTrim(r.exp!, 4)}`} value={fmtTrim(r.power!, 8)} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label={`${fmtTrim(r.root!, 4)}th root of base`} value={fmtTrim(r.rootVal!, 8)} />
            <Stat label="Square (base²)" value={fmtTrim(r.square!, 8)} />
            <Stat label="Cube (base³)" value={fmtTrim(r.cube!, 8)} />
            <Stat label="Base ^ (−exponent)" value={fmtTrim(r.reciprocal!, 8)} />
          </div>
        </ResultPanel>
      )}
    </div>
  );
}
