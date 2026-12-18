import { useMemo, useState } from 'react';
import { CalcError, DateField, ResultPanel, Stat, fmt, grid2, grid3 } from '../../components/calc';

const parseDate = (s: string) => {
  const [y, m, d] = s.split('-').map(Number);
  return y && m && d ? new Date(y, m - 1, d) : null;
};
const DAY = 86_400_000;

export default function DateDifferenceCalculator() {
  const [start, setStart] = useState('2026-01-01');
  const [end, setEnd] = useState('2026-12-31');
  const [inclusive, setInclusive] = useState(false);

  const r = useMemo(() => {
    const a = parseDate(start); const b = parseDate(end);
    if (!a || !b) return { error: 'Enter both dates.' as string | null };
    const swapped = b < a;
    const from = swapped ? b : a;
    const to = swapped ? a : b;
    const totalDays = Math.round((to.getTime() - from.getTime()) / DAY) + (inclusive ? 1 : 0);

    // Exact years/months/days breakdown (from → to, exclusive of end day).
    let years = to.getFullYear() - from.getFullYear();
    let months = to.getMonth() - from.getMonth();
    let days = to.getDate() - from.getDate();
    if (days < 0) { months -= 1; days += new Date(to.getFullYear(), to.getMonth(), 0).getDate(); }
    if (months < 0) { years -= 1; months += 12; }

    // Business days (Mon–Fri) in [from, to), plus end day if inclusive.
    let business = 0;
    const cursor = new Date(from);
    const limit = new Date(to.getTime() + (inclusive ? DAY : 0));
    while (cursor < limit) {
      const dow = cursor.getDay();
      if (dow >= 1 && dow <= 5) business += 1;
      cursor.setDate(cursor.getDate() + 1);
    }
    return { error: null as string | null, totalDays, years, months, days, business, swapped };
  }, [start, end, inclusive]);

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid2}>
          <DateField label="Start date" value={start} onChange={setStart} />
          <DateField label="End date" value={end} onChange={setEnd} />
        </div>
        <label className="flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" checked={inclusive} onChange={(e) => setInclusive(e.target.checked)} className="h-4 w-4 accent-violet-600" />
          Include the end date in the count
        </label>
      </div>
      <CalcError message={r.error} />
      {!r.error && r.totalDays !== undefined && (
        <ResultPanel copyText={`Difference: ${fmt(r.totalDays, 0)} days (${r.years} years, ${r.months} months, ${r.days} days; ${fmt(r.business!, 0)} business days).`}>
          <Stat hero label="Total days" value={fmt(r.totalDays, 0)}
            sub={r.swapped ? 'End date was before start date — showing the absolute difference' : undefined} />
          <div className={grid3}>
            <Stat label="Years, months, days" value={`${r.years}y ${r.months}m ${r.days}d`} />
            <Stat label="Weeks" value={`${fmt(Math.floor(r.totalDays / 7), 0)} wks ${r.totalDays % 7} days`} />
            <Stat label="Business days (Mon–Fri)" value={fmt(r.business!, 0)} />
            <Stat label="Total months" value={fmt(r.years! * 12 + r.months!, 0)} sub={`plus ${r.days} days`} />
            <Stat label="Total hours" value={fmt(r.totalDays * 24, 0)} />
            <Stat label="Total minutes" value={fmt(r.totalDays * 24 * 60, 0)} />
          </div>
        </ResultPanel>
      )}
    </div>
  );
}
