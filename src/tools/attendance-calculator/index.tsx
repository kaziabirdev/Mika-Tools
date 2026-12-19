import { useMemo, useState } from 'react';
import { NumField, Stat, ResultPanel, CalcError, num, fmt, grid2, grid3 } from '../../components/calc';

export default function AttendanceCalculator() {
  const [attended, setAttended] = useState('42');
  const [total, setTotal] = useState('50');
  const [target, setTarget] = useState('90');
  const [remaining, setRemaining] = useState('');

  const calc = useMemo(() => {
    const a = num(attended), t = num(total), tg = num(target), rem = num(remaining);
    if (a === null || t === null || tg === null) return { error: 'Enter classes attended, total classes, and a target percentage.' };
    if (t <= 0) return { error: 'Total classes must be above 0.' };
    if (a < 0 || a > t) return { error: 'Attended classes cannot be negative or more than the total.' };
    if (tg <= 0 || tg > 100) return { error: 'Target must be between 1 and 100%.' };
    const pct = a / t * 100;
    // Classes to attend in a row (future classes added to both) to reach target:
    // (a+x)/(t+x) >= tg/100  =>  x >= (tg*t - 100a)/(100-tg)
    let needAttend: number | null = null;
    if (pct < tg) needAttend = tg >= 100 ? null : Math.ceil((tg * t - 100 * a) / (100 - tg));
    // Classes that can be missed while staying at/above target: a/(t+x) >= tg/100
    let canMiss: number | null = null;
    if (pct >= tg) canMiss = Math.floor(100 * a / tg - t);
    // With a known number of remaining classes:
    let needOfRemaining: number | null = null;
    if (rem !== null && rem >= 0) {
      needOfRemaining = Math.ceil(tg / 100 * (t + rem) - a);
    }
    return { error: null, pct, needAttend, canMiss, needOfRemaining, rem, tg, a, t };
  }, [attended, total, target, remaining]);

  return (
    <div className="space-y-5">
      <div className="panel">
        <div className={grid2}>
          <NumField label="Classes attended" value={attended} onChange={setAttended} min="0" step="1" />
          <NumField label="Total classes held" value={total} onChange={setTotal} min="0" step="1" />
          <NumField label="Target attendance" value={target} onChange={setTarget} suffix="%" min="0" />
          <NumField label="Classes remaining (optional)" value={remaining} onChange={setRemaining} min="0" step="1" placeholder="e.g. 20" />
        </div>
      </div>
      <CalcError message={calc.error} />
      {!calc.error && calc.pct !== undefined && (
        <ResultPanel copyText={`Attendance: ${fmt(calc.pct)}% (${calc.a}/${calc.t}), target ${calc.tg}%`}>
          <div className={grid3}>
            <Stat label="Current attendance" value={`${fmt(calc.pct)}%`} sub={`${calc.a} of ${calc.t} classes`} hero />
            {calc.needAttend !== null && calc.needAttend !== undefined && (
              <Stat label="Attend next" value={`${calc.needAttend} classes`} sub={`in a row to reach ${calc.tg}%`} />
            )}
            {calc.canMiss !== null && calc.canMiss !== undefined && (
              <Stat label="Can still miss" value={`${calc.canMiss} classes`} sub={`and stay at or above ${calc.tg}%`} />
            )}
            {calc.needOfRemaining !== null && calc.needOfRemaining !== undefined && calc.rem !== null && (
              <Stat label="Of remaining classes" value={calc.needOfRemaining <= 0 ? '0 needed' : `${calc.needOfRemaining} of ${calc.rem}`}
                sub={calc.needOfRemaining > (calc.rem ?? 0) ? 'Target no longer reachable' : `must attend to finish at ${calc.tg}%`} />
            )}
          </div>
          {calc.pct < (calc.tg ?? 0) && calc.tg === 100 && (
            <p className="text-sm opacity-70">100% is no longer reachable after a missed class — every future class keeps you below 100%.</p>
          )}
        </ResultPanel>
      )}
    </div>
  );
}
