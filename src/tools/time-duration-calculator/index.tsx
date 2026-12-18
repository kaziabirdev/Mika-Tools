import { useMemo, useState } from 'react';
import { CalcError, ModeTabs, NumField, ResultPanel, Stat, fmt, grid2, grid3, num } from '../../components/calc';

const pad = (n: number) => String(n).padStart(2, '0');
const clock = (totalSeconds: number) => {
  const s = ((totalSeconds % 86400) + 86400) % 86400;
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
};
const parseClock = (v: string) => {
  const [h, m] = v.split(':').map(Number);
  return Number.isFinite(h) && Number.isFinite(m) ? h * 3600 + m * 60 : null;
};
const human = (seconds: number) => {
  const sign = seconds < 0 ? '−' : '';
  const s = Math.abs(seconds);
  return `${sign}${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m ${s % 60}s`;
};

export default function TimeDurationCalculator() {
  const [mode, setMode] = useState<'addsub' | 'between'>('addsub');
  const [startTime, setStartTime] = useState('09:30');
  const [endTime, setEndTime] = useState('17:45');
  const [op, setOp] = useState<'add' | 'subtract'>('add');
  const [dh, setDh] = useState('2'); const [dm, setDm] = useState('45'); const [ds, setDs] = useState('0');
  const [nextDay, setNextDay] = useState(false);

  const r = useMemo(() => {
    const start = parseClock(startTime);
    if (start === null) return { error: 'Enter a valid start time.' as string | null };
    if (mode === 'addsub') {
      const h = num(dh); const m = num(dm); const s = num(ds);
      if (h === null || m === null || s === null) return { error: 'Enter the duration hours, minutes and seconds.' as string | null };
      if (h < 0 || m < 0 || s < 0) return { error: 'Duration values cannot be negative.' as string | null };
      const duration = h * 3600 + m * 60 + s;
      const result = op === 'add' ? start + duration : start - duration;
      const dayOffset = Math.floor(result / 86400);
      return { error: null as string | null, kind: 'addsub' as const, result, dayOffset, duration };
    }
    const end = parseClock(endTime);
    if (end === null) return { error: 'Enter a valid end time.' as string | null };
    let diff = end - start;
    if (diff < 0 && nextDay) diff += 86400;
    return { error: null as string | null, kind: 'between' as const, diff };
  }, [mode, startTime, endTime, op, dh, dm, ds, nextDay]);

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <ModeTabs value={mode} onChange={setMode} options={[
          { value: 'addsub', label: 'Add / subtract duration' },
          { value: 'between', label: 'Between two times' },
        ]} />
        {mode === 'addsub' ? (
          <>
            <div className={grid2}>
              <label className="block">
                <span className="label">Start time</span>
                <input type="time" aria-label="Start time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="input w-full" />
              </label>
              <ModeTabs value={op} onChange={setOp} options={[
                { value: 'add', label: 'Add' }, { value: 'subtract', label: 'Subtract' },
              ]} />
            </div>
            <div className={grid3}>
              <NumField label="Duration hours" value={dh} onChange={setDh} suffix="h" step="1" min="0" />
              <NumField label="Duration minutes" value={dm} onChange={setDm} suffix="m" step="1" min="0" />
              <NumField label="Duration seconds" value={ds} onChange={setDs} suffix="s" step="1" min="0" />
            </div>
          </>
        ) : (
          <>
            <div className={grid2}>
              <label className="block">
                <span className="label">Start time</span>
                <input type="time" aria-label="Start time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="input w-full" />
              </label>
              <label className="block">
                <span className="label">End time</span>
                <input type="time" aria-label="End time" value={endTime} onChange={(e) => setEndTime(e.target.value)} className="input w-full" />
              </label>
            </div>
            <label className="flex items-center gap-2 text-sm font-medium">
              <input type="checkbox" checked={nextDay} onChange={(e) => setNextDay(e.target.checked)} className="h-4 w-4 accent-violet-600" />
              End time is on the next day (overnight)
            </label>
          </>
        )}
      </div>
      <CalcError message={r.error} />
      {!r.error && r.kind === 'addsub' && (
        <ResultPanel copyText={`${startTime} ${op === 'add' ? '+' : '−'} ${human(r.duration!)} = ${clock(r.result!)}${r.dayOffset ? ` (${r.dayOffset > 0 ? '+' : ''}${r.dayOffset} day)` : ''}.`}>
          <Stat hero label="Resulting time" value={clock(r.result!)}
            sub={r.dayOffset === 0 ? 'Same day' : r.dayOffset === 1 ? 'Next day' : r.dayOffset === -1 ? 'Previous day' : `${r.dayOffset! > 0 ? '+' : ''}${r.dayOffset} days`} />
          <div className={grid3}>
            <Stat label="Duration" value={human(r.duration!)} />
            <Stat label="Total minutes" value={fmt(r.duration! / 60, r.duration! % 60 ? 2 : 0)} />
            <Stat label="Decimal hours" value={fmt(r.duration! / 3600, 4)} />
          </div>
        </ResultPanel>
      )}
      {!r.error && r.kind === 'between' && (
        <ResultPanel copyText={`Duration from ${startTime} to ${endTime}: ${human(r.diff!)} (${fmt(r.diff! / 60, 0)} minutes).`}>
          <Stat hero label="Duration" value={human(r.diff!)}
            sub={r.diff! < 0 ? 'End is before start — tick “next day” for overnight shifts' : undefined} />
          <div className={grid3}>
            <Stat label="Total minutes" value={fmt(r.diff! / 60, 0)} />
            <Stat label="Total seconds" value={fmt(r.diff!, 0)} />
            <Stat label="Decimal hours" value={fmt(r.diff! / 3600, 4)} />
          </div>
        </ResultPanel>
      )}
    </div>
  );
}
