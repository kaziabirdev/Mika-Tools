import { useMemo, useState } from 'react';
import { CalcError, fmtTrim, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
import { Note } from '../../components/batch27';
export default function FiberIntakeCalculator() {
  const [calories, setCalories] = useState('2000');
  const [current, setCurrent] = useState('18');
  const r = useMemo(() => {
    const C = num(calories), F = num(current);
    if (C === null || F === null) return { error: 'Enter daily calories and current fiber.' };
    if (C <= 0 || F < 0) return { error: 'Calories must be more than 0; fiber cannot be negative.' };
    const target = (C / 1000) * 14;
    return { error: null, target, diff: target - F, pct: (F / target) * 100 };
  }, [calories, current]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid3}>
          <NumField label="Daily calories" value={calories} onChange={setCalories} suffix="kcal" min="0" />
          <NumField label="Fiber you eat now" value={current} onChange={setCurrent} suffix="g/day" min="0" />
        </div>
        <CalcError message={r.error} />
      </div>
      {!r.error && r.target !== undefined && (
        <ResultPanel copyText={`Fiber target ${fmtTrim(r.target, 0)} g/day; currently ${fmtTrim(r.pct!, 0)}% of target`}>
          <div className={grid3}>
            <Stat hero label="Fiber target" value={`${fmtTrim(r.target, 0)} g/day`} sub="14 g per 1,000 kcal guideline" />
            <Stat label="You are at" value={`${fmtTrim(r.pct!, 0)}%`} sub={`${current} g/day now`} />
            <Stat label={r.diff! > 0 ? 'Shortfall' : 'Above target'} value={`${fmtTrim(Math.abs(r.diff!), 0)} g`} />
          </div>
          <Note>Guideline: about 14 g of fiber per 1,000 kcal (roughly 25 g/day for women and 38 g/day for men under 50). Increase gradually and drink water. General information, not medical advice.</Note>
        </ResultPanel>
      )}
    </div>
  );
}
