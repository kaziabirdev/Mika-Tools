import { useMemo, useState } from 'react';
import { CalcError, fmtTrim, grid3, ModeTabs, num, NumField, ResultPanel, Stat } from '../../components/calc';
import { Note } from '../../components/batch27';
export default function CurveGradeCalculator() {
  const [mode, setMode] = useState<'shift' | 'sqrt'>('shift');
  const [score, setScore] = useState('68');
  const [mean, setMean] = useState('62');
  const [target, setTarget] = useState('75');
  const r = useMemo(() => {
    const S = num(score), M = num(mean), T = num(target);
    if (S === null || (mode === 'shift' && (M === null || T === null))) return { error: 'Fill in the score fields.' };
    if (S < 0 || S > 100) return { error: 'Score must be 0–100.' };
    const curved = mode === 'sqrt' ? 10 * Math.sqrt(S) : Math.min(100, Math.max(0, S + (T! - M!)));
    return { error: null, curved, gain: curved - S };
  }, [mode, score, mean, target]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <ModeTabs value={mode} onChange={setMode} options={[{ value: 'shift', label: 'Shift to target mean' }, { value: 'sqrt', label: 'Square-root curve' }]} />
        <div className={grid3}>
          <NumField label="Your raw score" value={score} onChange={setScore} suffix="%" min="0" />
          {mode === 'shift' && <NumField label="Class mean" value={mean} onChange={setMean} suffix="%" min="0" />}
          {mode === 'shift' && <NumField label="Target mean" value={target} onChange={setTarget} suffix="%" min="0" />}
        </div>
        <CalcError message={r.error} />
      </div>
      {!r.error && r.curved !== undefined && (
        <ResultPanel copyText={`Curved grade ${fmtTrim(r.curved, 1)}% (raw ${score}%, +${fmtTrim(r.gain!, 1)} points)`}>
          <div className={grid3}>
            <Stat hero label="Curved grade" value={`${fmtTrim(r.curved, 1)}%`} sub={`raw ${score}%`} />
            <Stat label="Points gained" value={`+${fmtTrim(r.gain!, 1)}`} />
            <Stat label="Method" value={mode === 'sqrt' ? '10 × √score' : 'Mean shift'} />
          </div>
          <Note>Curving policies vary by teacher — this shows the two most common methods. A shift curve adds the same points to everyone (capped at 100); a square-root curve helps low scores most.</Note>
        </ResultPanel>
      )}
    </div>
  );
}
