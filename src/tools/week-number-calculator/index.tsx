import { useMemo, useState } from 'react';
import { CalcError, DateField, grid2, grid3, ModeTabs, num, NumField, ResultPanel, Stat } from '../../components/calc';
function isoWeek(d: Date) {
  const date = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const day = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  return { week: Math.ceil(((date.getTime() - yearStart.getTime()) / 86400000 + 1) / 7), isoYear: date.getUTCFullYear() };
}
function mondayOfWeek(year: number, week: number) {
  const jan4 = new Date(Date.UTC(year, 0, 4));
  const day = jan4.getUTCDay() || 7;
  const monday = new Date(jan4); monday.setUTCDate(jan4.getUTCDate() - day + 1 + (week - 1) * 7);
  return monday;
}
const iso = (d: Date) => d.toISOString().slice(0, 10);
export default function WeekNumberCalculator() {
  const [mode, setMode] = useState<'date' | 'week'>('date');
  const [date, setDate] = useState('2026-12-19'); const [year, setYear] = useState('2026'); const [week, setWeek] = useState('51');
  const res = useMemo(() => {
    if (mode === 'date') {
      if (!date) return { error: 'Pick a date.' };
      const d = new Date(`${date}T00:00:00Z`);
      if (Number.isNaN(d.getTime())) return { error: 'Invalid date.' };
      const { week: w, isoYear } = isoWeek(d); const monday = mondayOfWeek(isoYear, w);
      const sunday = new Date(monday); sunday.setUTCDate(monday.getUTCDate() + 6);
      return { error: null, week: w, isoYear, monday, sunday };
    }
    const y = num(year), w = num(week);
    if (y === null || w === null || !Number.isInteger(y) || !Number.isInteger(w) || w < 1 || w > 53) return { error: 'Enter a year and an ISO week number 1–53.' };
    const monday = mondayOfWeek(y, w);
    if (isoWeek(monday).isoYear !== y || isoWeek(monday).week !== w) return { error: `${y} has no ISO week ${w} (it has 52 weeks).` };
    const sunday = new Date(monday); sunday.setUTCDate(monday.getUTCDate() + 6);
    return { error: null, week: w, isoYear: y, monday, sunday };
  }, [mode, date, year, week]);
  return (<div className="space-y-5">
    <div className="panel space-y-4">
      <ModeTabs value={mode} onChange={setMode} options={[{ value: 'date', label: 'Date → week number' }, { value: 'week', label: 'Week number → dates' }]} />
      <div className={grid2}>
        {mode === 'date'
          ? <DateField label="Date" value={date} onChange={setDate} />
          : <><NumField label="ISO year" value={year} onChange={setYear} step="1" /><NumField label="ISO week" value={week} onChange={setWeek} step="1" /></>}
      </div><CalcError message={res.error} /></div>
    {!res.error && res.week !== undefined && (
      <ResultPanel copyText={`ISO week ${res.week} of ${res.isoYear}: ${iso(res.monday!)} to ${iso(res.sunday!)}`}>
        <div className={grid3}>
          <Stat hero label="ISO week" value={`Week ${res.week}`} sub={`of ISO year ${res.isoYear}`} />
          <Stat label="Monday" value={iso(res.monday!)} />
          <Stat label="Sunday" value={iso(res.sunday!)} />
        </div>
        <p className="text-xs opacity-60">ISO 8601: weeks start Monday; week 1 contains the year's first Thursday.</p>
      </ResultPanel>)}
  </div>);
}
