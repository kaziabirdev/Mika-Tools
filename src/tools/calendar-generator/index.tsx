import { useMemo, useState } from 'react';
import { CalcError, ModeTabs, NumField, num } from '../../components/calc';
import { btnRow } from '../../components/edu';

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
export default function CalendarGenerator() {
  const today = new Date();
  const [monthS, setMonth] = useState(String(today.getMonth() + 1));
  const [yearS, setYear] = useState(String(today.getFullYear()));
  const [start, setStart] = useState<'sun' | 'mon'>('sun');
  const r = useMemo(() => {
    const month = num(monthS), year = num(yearS);
    if (month === null || year === null || !Number.isInteger(month) || !Number.isInteger(year) || month < 1 || month > 12 || year < 1 || year > 9999)
      return { error: 'Enter a month 1–12 and a year 1–9999.' };
    const daysInMonth = new Date(year, month, 0).getDate();
    const firstDow = new Date(year, month - 1, 1).getDay(); // 0=Sunday
    const offset = start === 'sun' ? firstDow : (firstDow + 6) % 7;
    const cells: (number | null)[] = [...Array(offset).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
    while (cells.length % 7) cells.push(null);
    return { error: null as string | null, month, year, daysInMonth, cells };
  }, [monthS, yearS, start]);
  const dow = start === 'sun' ? ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'] : ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const isToday = (d: number | null) => d !== null && !r.error && r.year === today.getFullYear() && r.month === today.getMonth() + 1 && d === today.getDate();
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="block"><span className="label">Month</span>
            <select aria-label="Month" value={monthS} onChange={(e) => setMonth(e.target.value)} className="input w-full">
              {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
            </select></label>
          <NumField label="Year" value={yearS} onChange={setYear} />
          <div><span className="label">Week starts on</span>
            <ModeTabs value={start} onChange={setStart} options={[{ value: 'sun', label: 'Sunday' }, { value: 'mon', label: 'Monday' }]} /></div>
        </div>
        <div className={btnRow}>
          <button type="button" className="btn-primary" onClick={() => window.print()}>Print calendar</button>
          {!r.error && <span className="text-sm opacity-70">{MONTHS[r.month! - 1]} {r.year} has {r.daysInMonth} days.</span>}
        </div>
      </div>
      <CalcError message={r.error} />
      {!r.error && (
        <div className="panel">
          <h3 className="mb-3 text-center text-2xl font-extrabold">{MONTHS[r.month! - 1]} {r.year}</h3>
          <div className="grid grid-cols-7 gap-1 text-center">
            {dow.map((d) => <div key={d} className="py-1 text-xs font-bold uppercase tracking-wide opacity-60">{d}</div>)}
            {r.cells!.map((d, i) => (
              <div key={i} className={`flex aspect-square items-center justify-center rounded-lg text-sm tabular-nums sm:text-base ${d === null ? '' : 'border border-neutral-200 dark:border-neutral-800'} ${isToday(d) ? 'bg-gradient-to-br from-pink-600 to-violet-600 font-bold text-white' : ''}`}>
                {d ?? ''}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
