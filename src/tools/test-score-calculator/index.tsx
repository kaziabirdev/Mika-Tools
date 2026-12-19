import { useMemo, useState } from 'react';
import { CalcError, fmtTrim, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
import { Note } from '../../components/batch27';
const grade = (p: number) => p >= 90 ? 'A' : p >= 80 ? 'B' : p >= 70 ? 'C' : p >= 60 ? 'D' : 'F';
export default function TestScoreCalculator() {
  const [correct, setCorrect] = useState('42');
  const [total, setTotal] = useState('50');
  const r = useMemo(() => {
    const C = num(correct), T = num(total);
    if (C === null || T === null) return { error: 'Enter correct answers and total questions.' };
    if (T <= 0 || C < 0 || C > T) return { error: 'Correct answers must be between 0 and the total.' };
    const pct = (C / T) * 100;
    return { error: null, pct, wrong: T - C, g: grade(pct),
      toNext: pct >= 90 ? 0 : Math.ceil(((Math.floor(pct / 10) + 1) * 10 * T) / 100) - C };
  }, [correct, total]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid3}>
          <NumField label="Correct answers" value={correct} onChange={setCorrect} min="0" />
          <NumField label="Total questions" value={total} onChange={setTotal} min="1" />
        </div>
        <CalcError message={r.error} />
      </div>
      {!r.error && r.pct !== undefined && (
        <ResultPanel copyText={`Test score ${fmtTrim(r.pct, 1)}% — grade ${r.g} (${correct}/${total} correct)`}>
          <div className={grid3}>
            <Stat hero label="Score" value={`${fmtTrim(r.pct, 1)}%`} sub={`grade ${r.g} on a 90/80/70/60 scale`} />
            <Stat label="Wrong answers" value={`${fmtTrim(r.wrong!, 0)}`} />
            <Stat label="To the next grade" value={r.toNext === 0 ? 'Top grade' : `${r.toNext} more correct`} />
          </div>
          <Note>Grade bands use the common 90/80/70/60 scale — your school may use different cut-offs.</Note>
        </ResultPanel>
      )}
    </div>
  );
}
