import { useMemo, useState } from 'react';
import { CalcError, DateField, grid3, ResultPanel, Stat } from '../../components/calc';
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export default function DayOfWeekCalculator() {
  const [date, setDate] = useState('2026-12-19');
  const res = useMemo(() => {
    if (!date) return { error: 'Pick a date.' };
    const d = new Date(`${date}T00:00:00Z`);
    if (Number.isNaN(d.getTime())) return { error: 'Invalid date.' };
    const start = new Date(Date.UTC(d.getUTCFullYear(), 0, 0));
    const dayOfYear = Math.floor((d.getTime() - start.getTime()) / 86400000);
    const leap = (d.getUTCFullYear() % 4 === 0 && d.getUTCFullYear() % 100 !== 0) || d.getUTCFullYear() % 400 === 0;
    return { error: null, day: DAYS[d.getUTCDay()], dayOfYear, leap, year: d.getUTCFullYear() };
  }, [date]);
  return (<div className="space-y-5">
    <div className="panel space-y-4"><DateField label="Date" value={date} onChange={setDate} /><CalcError message={res.error} /></div>
    {!res.error && res.day && (
      <ResultPanel copyText={`${date} is a ${res.day}`}>
        <div className={grid3}>
          <Stat hero label="Day of week" value={res.day} sub={date} />
          <Stat label="Day of year" value={String(res.dayOfYear)} sub={`of ${res.leap ? 366 : 365} days`} />
          <Stat label="Leap year" value={res.leap ? 'Yes' : 'No'} sub={String(res.year)} />
        </div>
        <p className="text-xs opacity-60">Proleptic Gregorian calendar. Mental shortcut (Doomsday rule): 4/4, 6/6, 8/8, 10/10, 12/12 always fall on the same weekday each year.</p>
      </ResultPanel>)}
  </div>);
}
