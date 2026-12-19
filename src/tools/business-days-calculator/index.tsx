import { useMemo, useState } from 'react';
import { CalcError, DateField, grid2, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
const fmtDate = (d: Date) => d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
export default function BusinessDaysCalculator() {
  const [start, setStart] = useState('2026-12-18'); const [days, setDays] = useState('5'); const [holidays, setHolidays] = useState('');
  const res = useMemo(() => {
    const n = num(days);
    if (!start || n === null || !Number.isInteger(n)) return { error: 'Pick a start date and a whole number of business days to add (negative to go back).' };
    const hol = new Set(holidays.split(/[\s,]+/).map((s) => s.trim()).filter(Boolean));
    for (const h of hol) if (!/^\d{4}-\d{2}-\d{2}$/.test(h)) return { error: `Holiday "${h}" is not in YYYY-MM-DD format.` };
    const d = new Date(`${start}T00:00:00Z`);
    if (Number.isNaN(d.getTime())) return { error: 'Invalid start date.' };
    const step = n >= 0 ? 1 : -1; let remaining = Math.abs(n); let skipped = 0;
    while (remaining > 0) {
      d.setUTCDate(d.getUTCDate() + step);
      const dow = d.getUTCDay(); const iso = d.toISOString().slice(0, 10);
      if (dow === 0 || dow === 6 || hol.has(iso)) skipped++; else remaining--;
    }
    return { error: null, result: d, skipped, holidays: hol.size };
  }, [start, days, holidays]);
  return (<div className="space-y-5">
    <div className="panel space-y-4">
      <div className={grid2}>
        <DateField label="Start date" value={start} onChange={setStart} />
        <NumField label="Business days to add (negative = back)" value={days} onChange={setDays} step="1" />
      </div>
      <label className="block"><span className="label">Holidays to skip (optional, YYYY-MM-DD, comma or space separated)</span>
        <input aria-label="Holidays to skip" value={holidays} onChange={(e) => setHolidays(e.target.value)} className="input w-full" placeholder="2026-12-25, 2027-01-01" /></label>
      <CalcError message={res.error} /></div>
    {!res.error && res.result && (
      <ResultPanel copyText={`${days} business days from ${start} = ${res.result.toISOString().slice(0, 10)}`}>
        <div className={grid3}>
          <Stat hero label="Result date" value={res.result.toISOString().slice(0, 10)} sub={fmtDate(res.result)} />
          <Stat label="Weekend/holiday days skipped" value={String(res.skipped)} />
          <Stat label="Holidays listed" value={String(res.holidays)} />
        </div>
        <p className="text-xs opacity-60">Business days are Monday–Friday excluding your listed holidays. The start date itself is not counted.</p>
      </ResultPanel>)}
  </div>);
}
