import { useMemo, useState } from 'react';
import { CalcError, NumField, ResultPanel, Stat, fmtTrim, grid2, num } from '../../components/calc';

const gcd2 = (a: number, b: number): number => (b === 0 ? a : gcd2(b, a % b));
export default function RatioCalculator() {
  const [aS, setA] = useState('12'); const [bS, setB] = useState('18');
  const [cS, setC] = useState('8'); const [totalS, setTotal] = useState('100');
  const r = useMemo(() => {
    const [a, b, c, total] = [num(aS), num(bS), num(cS), num(totalS)];
    if (a === null || b === null || c === null || total === null) return { error: 'Enter all values.' as string | null };
    if (a <= 0 || b <= 0) return { error: 'Ratio parts must be positive.' as string | null };
    const bothInt = Number.isInteger(a) && Number.isInteger(b);
    const g = bothInt ? gcd2(a, b) : 1;
    const simpleA = a / g, simpleB = b / g;
    const x = (b * c) / a; // a : b = c : x
    const shareA = (total * a) / (a + b), shareB = total - shareA;
    return { error: null as string | null, simple: `${fmtTrim(simpleA, 4)} : ${fmtTrim(simpleB, 4)}`,
      decimal: a / b, percentA: (a / (a + b)) * 100, x, shareA, shareB, a, b, c };
  }, [aS, bS, cS, totalS]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid2}>
          <NumField label="Ratio part A" value={aS} onChange={setA} />
          <NumField label="Ratio part B" value={bS} onChange={setB} />
          <NumField label="Proportion: A : B = C : x — enter C" value={cS} onChange={setC} />
          <NumField label="Split this total in the ratio" value={totalS} onChange={setTotal} />
        </div>
      </div>
      <CalcError message={r.error} />
      {!r.error && (
        <ResultPanel copyText={`Simplified ${r.simple}, x = ${fmtTrim(r.x!, 6)}`}>
          <Stat hero label="Simplified ratio" value={r.simple!} sub={`A is ${fmtTrim(r.percentA!, 2)}% of the total parts`} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label={`x in ${fmtTrim(r.a!, 4)} : ${fmtTrim(r.b!, 4)} = ${fmtTrim(r.c!, 4)} : x`} value={fmtTrim(r.x!, 6)} />
            <Stat label="A ÷ B" value={fmtTrim(r.decimal!, 6)} />
            <Stat label="Share for A" value={fmtTrim(r.shareA!, 4)} />
            <Stat label="Share for B" value={fmtTrim(r.shareB!, 4)} />
          </div>
        </ResultPanel>
      )}
    </div>
  );
}
