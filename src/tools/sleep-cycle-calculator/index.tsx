import { useMemo, useState } from 'react';
import { CalcError, ModeTabs, ResultPanel, Stat } from '../../components/calc';

const fmtClock = (mins: number) => {
  const m = ((mins % 1440) + 1440) % 1440;
  const h24 = Math.floor(m / 60), mm = Math.floor(m % 60);
  const ap = h24 >= 12 ? 'PM' : 'AM';
  const h = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h}:${String(mm).padStart(2, '0')} ${ap}`;
};
export default function SleepCycleCalculator() {
  const [mode, setMode] = useState<'wake' | 'bed'>('wake');
  const [time, setTime] = useState('07:00');
  const r = useMemo(() => {
    const m = /^(\d{1,2}):(\d{2})$/.exec(time);
    if (!m) return { error: 'Enter a time.' };
    const base = Number(m[1]) * 60 + Number(m[2]);
    const rows = [6, 5, 4, 3].map((cycles) => {
      const sleep = cycles * 90;
      const t = mode === 'wake' ? base - sleep - 15 : base + 15 + sleep;
      return { cycles, hours: sleep / 60, time: fmtClock(t) };
    });
    return { error: null, rows };
  }, [mode, time]);

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <ModeTabs value={mode} onChange={setMode} options={[
          { value: 'wake', label: 'I want to wake up at…' }, { value: 'bed', label: 'I am going to bed at…' }]} />
        <label className="block max-w-xs"><span className="label">{mode === 'wake' ? 'Wake-up time' : 'Bedtime'}</span>
          <input type="time" aria-label={mode === 'wake' ? 'Wake-up time' : 'Bedtime'} value={time}
            onChange={(e) => setTime(e.target.value)} className="input w-full" /></label>
        <CalcError message={r.error} />
      </div>
      {!r.error && r.rows && (
        <ResultPanel copyText={r.rows.map((x) => `${x.cycles} cycles (${x.hours}h sleep): ${x.time}`).join('\n')}>
          <div className="grid gap-4 sm:grid-cols-2">
            {r.rows.map((x, i) => (
              <Stat key={x.cycles} hero={i === 0}
                label={`${mode === 'wake' ? 'Go to bed at' : 'Wake up at'} · ${x.cycles} cycles`}
                value={x.time} sub={`${x.hours} hours of sleep${i === 0 ? ' — recommended' : ''}`} />
            ))}
          </div>
          <p className="text-xs opacity-60">
            Guideline only: based on ~90-minute sleep cycles plus 15 minutes to fall asleep.
            Real cycles vary (about 70–120 min) and adults generally need 7–9 hours — waking between cycles
            may feel easier, but total sleep matters most.
          </p>
        </ResultPanel>
      )}
    </div>
  );
}
