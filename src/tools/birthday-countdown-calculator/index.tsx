import { useMemo, useState } from 'react';
import { CalcError, DateField, ResultPanel, Stat, grid2 } from '../../components/calc';

export default function BirthdayCountdown() {
  const [birth, setBirth] = useState('2000-06-15');
  const r = useMemo(() => {
    if (!birth) return { error: 'Pick your date of birth.' };
    const [y, m, d] = birth.split('-').map(Number);
    const born = new Date(y, m - 1, d);
    if (Number.isNaN(born.getTime()) || born.getFullYear() !== y) return { error: 'Enter a valid date of birth.' };
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (born > today) return { error: 'Date of birth is in the future.' };
    const birthdayIn = (year: number) => {
      // Feb 29 birthdays are celebrated on Feb 28 in non-leap years (labelled).
      const leap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
      return new Date(year, m - 1, m === 2 && d === 29 && !leap ? 28 : d);
    };
    let next = birthdayIn(today.getFullYear());
    if (next < today) next = birthdayIn(today.getFullYear() + 1);
    const days = Math.round((next.getTime() - today.getTime()) / 86400000);
    const turning = next.getFullYear() - y;
    const ageNow = today.getFullYear() - y - (birthdayIn(today.getFullYear()) > today ? 1 : 0);
    const weekday = next.toLocaleDateString('en-US', { weekday: 'long' });
    const dateStr = next.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    return { error: null as string | null, days, turning, ageNow, weekday, dateStr, isToday: days === 0,
      weeks: Math.floor(days / 7), remDays: days % 7 };
  }, [birth]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <DateField label="Date of birth" value={birth} onChange={setBirth} />
        <p className="text-sm opacity-70">February 29 birthdays count on February 28 in non-leap years.</p>
      </div>
      <CalcError message={r.error} />
      {!r.error && (
        <ResultPanel copyText={r.isToday ? `Happy ${r.turning}th birthday today!` : `${r.days} days until turning ${r.turning} on ${r.dateStr} (${r.weekday})`}>
          <div className={grid2}>
            <Stat hero label={r.isToday ? '🎂 Happy birthday!' : 'Days to go'}
              value={r.isToday ? `Turning ${r.turning} today` : `${r.days} days`}
              sub={r.isToday ? r.dateStr : `${r.weeks} weeks and ${r.remDays} days`} />
            <Stat label="Next birthday" value={r.dateStr!} sub={`${r.weekday} — turning ${r.turning}`} />
            <Stat label="Current age" value={`${r.ageNow} years`} />
            <Stat label="Milestone check" value={r.turning! % 10 === 0 ? `${r.turning} — a decade milestone! 🎉` : `Turning ${r.turning}`} />
          </div>
        </ResultPanel>
      )}
    </div>
  );
}
