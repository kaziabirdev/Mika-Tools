import { useMemo, useState } from 'react';
import { CalcError, fmt, fmtTrim, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
import { Note } from '../../components/batch27';
export default function SodiumIntakeChecker() {
  const [mg, setMg] = useState('3400');
  const r = useMemo(() => {
    const M = num(mg);
    if (M === null) return { error: 'Enter sodium in milligrams.' };
    if (M < 0) return { error: 'Sodium cannot be negative.' };
    return { error: null, salt: (M * 2.54) / 1000, pct: (M / 2300) * 100, excess: M - 2300 };
  }, [mg]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid3}>
          <NumField label="Sodium / day" value={mg} onChange={setMg} suffix="mg" min="0" />
        </div>
        <CalcError message={r.error} />
      </div>
      {!r.error && r.salt !== undefined && (
        <ResultPanel copyText={`Sodium ${fmt(Number(mg), 0)} mg = ${fmtTrim(r.salt, 2)} g of salt, ${fmtTrim(r.pct!, 0)}% of the 2,300 mg guideline`}>
          <div className={grid3}>
            <Stat hero label="Of daily guideline" value={`${fmtTrim(r.pct!, 0)}%`} sub={r.excess! > 0 ? `${fmt(r.excess!, 0)} mg over 2,300 mg` : 'within 2,300 mg'} />
            <Stat label="Equivalent salt" value={`${fmtTrim(r.salt, 2)} g`} sub="sodium × 2.54" />
            <Stat label="Ideal limit (AHA)" value="1,500 mg" sub={`${fmtTrim((Number(mg) / 1500) * 100, 0)}% of ideal`} />
          </div>
          <Note>Guideline: under 2,300 mg sodium/day for most adults (about 1 teaspoon of salt), ideally 1,500 mg. Food labels list sodium, not salt — multiply by 2.54 to get salt grams. General information, not medical advice.</Note>
        </ResultPanel>
      )}
    </div>
  );
}
