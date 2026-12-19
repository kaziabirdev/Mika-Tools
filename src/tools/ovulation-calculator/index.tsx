import { useMemo, useState } from 'react';
import { CalcError, DateField, grid2, num, NumField, ResultPanel, Stat } from '../../components/calc';

const DAY = 86400000;
const fmtDate = (d: Date) => d.toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
export default function OvulationCalculator() {
  const [lmp, setLmp] = useState('2026-01-01');
  const [cycle, setCycle] = useState('28');
  const r = useMemo(() => {
    const start = new Date(lmp + 'T00:00:00Z');
    const c = num(cycle);
    if (isNaN(start.getTime())) return { error: 'Enter the first day of your last period.' };
    if (c === null || c < 20 || c > 45) return { error: 'Cycle length must be between 20 and 45 days.' };
    const ovulation = new Date(start.getTime() + (c - 14) * DAY);
    const fertileStart = new Date(ovulation.getTime() - 5 * DAY);
    const fertileEnd = new Date(ovulation.getTime() + 1 * DAY);
    const nextPeriod = new Date(start.getTime() + c * DAY);
    return { error: null, ovulation, fertileStart, fertileEnd, nextPeriod };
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
      {!r.error && r.ovulation && (
        <ResultPanel copyText={`Estimated ovulation: ${fmtDate(r.ovulation)}; fertile window ${fmtDate(r.fertileStart!)} to ${fmtDate(r.fertileEnd!)}`}>
          <div className={grid2}>
            <Stat hero label="Estimated ovulation day" value={fmtDate(r.ovulation)} sub="~14 days before the next period" />
            <Stat label="Next period expected" value={fmtDate(r.nextPeriod!)} sub="based on your cycle length" />
          </div>
          <Stat label="Fertile window (estimate)" value={`${fmtDate(r.fertileStart!)} → ${fmtDate(r.fertileEnd!)}`}
            sub="5 days before ovulation through the day after" />
          <p className="text-xs opacity-60">
            Calendar estimate only — ovulation timing varies, especially with irregular cycles, stress or illness.
            Do not rely on this for contraception. This is not medical advice.
          </p>
        </ResultPanel>
      )}
    </div>
  );
}
