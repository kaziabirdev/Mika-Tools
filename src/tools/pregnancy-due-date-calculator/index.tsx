import { useMemo, useState } from 'react';
import { CalcError, DateField, fmt, grid2, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';

const DAY = 86400000;
const fmtDate = (d: Date) => d.toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
export default function PregnancyDueDateCalculator() {
  const [lmp, setLmp] = useState('2026-01-01');
  const [cycle, setCycle] = useState('28');
  const r = useMemo(() => {
    const start = new Date(lmp + 'T00:00:00Z');
    const c = num(cycle);
    if (isNaN(start.getTime())) return { error: 'Enter the first day of your last period.' };
    if (c === null || c < 20 || c > 45) return { error: 'Cycle length must be between 20 and 45 days.' };
    // Naegele's rule: LMP + 280 days, adjusted for cycle length vs 28.
    const edd = new Date(start.getTime() + (280 + (c - 28)) * DAY);
    const conception = new Date(start.getTime() + (c - 14) * DAY);
    const t1End = new Date(start.getTime() + 13 * 7 * DAY);
    const t2End = new Date(start.getTime() + 27 * 7 * DAY);
    const today = new Date(); today.setUTCHours(0, 0, 0, 0);
    const gaDays = Math.floor((today.getTime() - start.getTime()) / DAY);
    return { error: null, edd, conception, t1End, t2End, gaDays };
  }, [lmp, cycle]);

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid2}>
          <DateField label="First day of last period (LMP)" value={lmp} onChange={setLmp} />
          <NumField label="Average cycle length" value={cycle} onChange={setCycle} suffix="days" min="20" />
        </div>
        <CalcError message={r.error} />
      </div>
      {!r.error && r.edd && (
        <ResultPanel copyText={`Estimated due date: ${fmtDate(r.edd)}`}>
          <div className={grid2}>
            <Stat hero label="Estimated due date" value={fmtDate(r.edd)} sub="40 weeks from LMP (Naegele's rule)" />
            <Stat label="Estimated conception" value={fmtDate(r.conception!)} sub="about 14 days before the next expected period" />
          </div>
          <div className={grid3}>
            <Stat label="1st trimester ends" value={fmtDate(r.t1End!)} sub="13 weeks" />
            <Stat label="2nd trimester ends" value={fmtDate(r.t2End!)} sub="27 weeks" />
            <Stat label="Gestational age today" value={r.gaDays! >= 0 && r.gaDays! <= 320 ? `${Math.floor(r.gaDays! / 7)}w ${r.gaDays! % 7}d` : '—'}
              sub={r.gaDays! >= 0 ? `${fmt(Math.max(0, Math.round((280 - r.gaDays!) / 7)), 0)} weeks to due date` : 'LMP is in the future'} />
          </div>
          <p className="text-xs opacity-60">
            Estimate only — only about 1 in 20 babies arrive on the exact due date, and ultrasound dating is
            more accurate. This is not medical advice; confirm dates and care with your clinician.
          </p>
        </ResultPanel>
      )}
    </div>
  );
}
