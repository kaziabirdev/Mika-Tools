import { useMemo, useState } from 'react';
import { CalcError, fmtTrim, grid3, num, NumField, ResultPanel, SelectField, Stat } from '../../components/calc';
import { Note } from '../../components/batch27';
export default function SugarIntakeChecker() {
  const [grams, setGrams] = useState('50');
  const [who, setWho] = useState<'women' | 'men' | 'children'>('men');
  const LIMIT = { women: 25, men: 36, children: 25 } as const;
  const r = useMemo(() => {
    const G = num(grams);
    if (G === null) return { error: 'Enter added sugar in grams.' };
    if (G < 0) return { error: 'Grams cannot be negative.' };
    return { error: null, tsp: G / 4, kcal: G * 4, pct: (G / LIMIT[who]) * 100, limit: LIMIT[who] };
  }, [grams, who]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid3}>
          <NumField label="Added sugar / day" value={grams} onChange={setGrams} suffix="g" min="0" />
          <SelectField label="Guideline for" value={who} onChange={setWho} options={[
            { value: 'women', label: 'Women (25 g)' }, { value: 'men', label: 'Men (36 g)' }, { value: 'children', label: 'Children (25 g)' },
          ]} />
        </div>
        <CalcError message={r.error} />
      </div>
      {!r.error && r.tsp !== undefined && (
        <ResultPanel copyText={`Added sugar ${grams} g = ${fmtTrim(r.tsp, 1)} teaspoons, ${fmtTrim(r.pct!, 0)}% of the ${r.limit} g guideline`}>
          <div className={grid3}>
            <Stat hero label="Of daily guideline" value={`${fmtTrim(r.pct!, 0)}%`} sub={r.pct! > 100 ? 'over the guideline' : 'within the guideline'} />
            <Stat label="Teaspoons" value={`${fmtTrim(r.tsp, 1)} tsp`} sub="4 g per teaspoon" />
            <Stat label="Calories" value={`${fmtTrim(r.kcal!, 0)} kcal`} />
          </div>
          <Note>Guideline (American Heart Association): added sugar ≤25 g/day for women and children, ≤36 g/day for men. Sugar naturally in whole fruit and milk is not "added sugar". General information, not medical advice.</Note>
        </ResultPanel>
      )}
    </div>
  );
}
