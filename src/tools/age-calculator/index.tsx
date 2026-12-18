import { useMemo, useState } from 'react';
import { CalcError, DateField, ResultPanel, Stat, fmt, grid2, grid3 } from '../../components/calc';

const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const parseDate = (s: string) => {
  const [y, m, d] = s.split('-').map(Number);
  return y && m && d ? new Date(y, m - 1, d) : null;
};
const DAY = 86_400_000;

export default function AgeCalculator() {
  const [dob, setDob] = useState('2000-01-15');
  const [asOf, setAsOf] = useState(todayStr());

  const r = useMemo(() => {
    const birth = parseDate(dob);
    const ref = parseDate(asOf);
    if (!birth || !ref) return { error: 'Enter both dates.' as string | null };
    if (birth > ref) return { error: 'Date of birth must be on or before the “age at” date.' as string | null };

    let years = ref.getFullYear() - birth.getFullYear();
    let months = ref.getMonth() - birth.getMonth();
    let days = ref.getDate() - birth.getDate();
    if (days < 0) {
      months -= 1;
      days += new Date(ref.getFullYear(), ref.getMonth(), 0).getDate();
    }
    if (months < 0) { years -= 1; months += 12; }

    const totalDays = Math.round((ref.getTime() - birth.getTime()) / DAY);
    // Next birthday (Feb 29 birthdays observed on Feb 28 in non-leap years).
    const birthdayIn = (year: number) => {
      const b = new Date(year, birth.getMonth(), birth.getDate());
      if (b.getMonth() !== birth.getMonth()) return new Date(year, birth.getMonth() + 1, 0);
      return b;
    };
    let next = birthdayIn(ref.getFullYear());
    if (next <= ref) next = birthdayIn(ref.getFullYear() + 1);
    const daysToNext = Math.round((next.getTime() - ref.getTime()) / DAY);
    const turning = next.getFullYear() - birth.getFullYear();

    return {
      error: null as string | null, years, months, days, totalDays, next, daysToNext, turning,
      totalMonths: years * 12 + months,
    };
  }, [dob, asOf]);

  return (
    <div className="space-y-5">
      <div className={`panel ${grid2}`}>
        <DateField label="Date of birth" value={dob} onChange={setDob} />
        <DateField label="Age at date" value={asOf} onChange={setAsOf} />
      </div>
      <CalcError message={r.error} />
      {!r.error && r.years !== undefined && (
        <ResultPanel copyText={`Age: ${r.years} years, ${r.months} months, ${r.days} days (${fmt(r.totalDays!, 0)} days total). Next birthday: ${r.next!.toDateString()} (turning ${r.turning}, in ${r.daysToNext} days).`}>
          <Stat hero label="Exact age" value={`${r.years} years, ${r.months} months, ${r.days} days`} />
          <div className={grid3}>
            <Stat label="Total days lived" value={fmt(r.totalDays!, 0)} sub={`${fmt(Math.floor(r.totalDays! / 7), 0)} weeks, ${r.totalDays! % 7} days`} />
            <Stat label="Total months" value={fmt(r.totalMonths!, 0)} sub={`${fmt(r.totalDays! * 24, 0)} hours`} />
            <Stat label="Next birthday" value={r.next!.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              sub={`Turning ${r.turning} · in ${r.daysToNext} day${r.daysToNext === 1 ? '' : 's'}`} />
          </div>
        </ResultPanel>
      )}
    </div>
  );
}
