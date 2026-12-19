import { useMemo, useState } from 'react';
import { CalcError, NumField, ResultPanel, Stat, fmtTrim, grid2, num } from '../../components/calc';

export default function LogarithmCalculator() {
  const [xS, setX] = useState('1000'); const [baseS, setBase] = useState('10');
  const [expS, setExp] = useState('3');
  const r = useMemo(() => {
    const [x, base, exp] = [num(xS), num(baseS), num(expS)];
    if (x === null || base === null || exp === null) return { error: 'Enter value, base and exponent.' as string | null };
    if (x <= 0) return { error: 'Logarithm value must be positive.' as string | null };
    if (base <= 0 || base === 1) return { error: 'Base must be positive and not equal to 1.' as string | null };
    return {
      error: null as string | null,
      logBase: Math.log(x) / Math.log(base), ln: Math.log(x), log10: Math.log10(x), log2: Math.log2(x),
      antilog: Math.pow(base, exp), base, exp,
    };
  }, [xS, baseS, expS]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid2}>
          <NumField label="Value (x)" value={xS} onChange={setX} />
          <NumField label="Base" value={baseS} onChange={setBase} />
        </div>
        <NumField label="Exponent for antilog (base^exponent)" value={expS} onChange={setExp} />
      </div>
      <CalcError message={r.error} />
      {!r.error && (
        <ResultPanel copyText={`log base ${r.base} = ${fmtTrim(r.logBase!, 8)}, ln = ${fmtTrim(r.ln!, 8)}`}>
          <Stat hero label={`log base ${fmtTrim(r.base!, 4)}`} value={fmtTrim(r.logBase!, 8)} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="Natural log (ln)" value={fmtTrim(r.ln!, 8)} />
            <Stat label="Log base 10" value={fmtTrim(r.log10!, 8)} />
            <Stat label="Log base 2" value={fmtTrim(r.log2!, 8)} />
            <Stat label={`Antilog ${fmtTrim(r.base!, 4)}^${fmtTrim(r.exp!, 4)}`} value={fmtTrim(r.antilog!, 8)} />
          </div>
        </ResultPanel>
      )}
    </div>
  );
}
