import { useMemo, useState } from 'react';
import { CalcError, DateField, fmt, grid3, ResultPanel, Stat } from '../../components/calc';
const SYNODIC = 29.53058867;
const NAMES = ['New Moon', 'Waxing Crescent', 'First Quarter', 'Waxing Gibbous', 'Full Moon', 'Waning Gibbous', 'Last Quarter', 'Waning Crescent'];
export default function MoonPhaseCalculator() {
  const [date, setDate] = useState('2026-12-19');
  const res = useMemo(() => {
    if (!date) return { error: 'Pick a date.' };
    const d = new Date(`${date}T12:00:00Z`);
    if (Number.isNaN(d.getTime())) return { error: 'Invalid date.' };
    const ref = Date.UTC(2000, 0, 6, 18, 14); // known new moon
    const age = (((d.getTime() - ref) / 86400000) % SYNODIC + SYNODIC) % SYNODIC;
    const illum = ((1 - Math.cos((2 * Math.PI * age) / SYNODIC)) / 2) * 100;
    const name = NAMES[Math.floor(((age / SYNODIC) * 8 + 0.5)) % 8];
    const toFull = ((SYNODIC / 2 - age) % SYNODIC + SYNODIC) % SYNODIC;
    return { error: null, age, illum, name, toFull };
  }, [date]);
  return (<div className="space-y-5">
    <div className="panel space-y-4"><DateField label="Date" value={date} onChange={setDate} /><CalcError message={res.error} /></div>
    {!res.error && res.name && (
      <ResultPanel copyText={`${date}: ${res.name}, ${fmt(res.illum!)}% illuminated (approximate)`}>
        <div className={grid3}>
          <Stat hero label="Moon phase" value={res.name} sub={`${fmt(res.illum!)}% illuminated`} />
          <Stat label="Moon age" value={`${fmt(res.age!)} days`} sub={`of ${fmt(SYNODIC)}-day cycle`} />
          <Stat label="Days to full moon" value={fmt(res.toFull!)} sub="approximate" />
        </div>
        <p className="text-xs opacity-60">Approximate: mean synodic-month algorithm from a known new moon (6 Jan 2000). Phase name and illumination are typically within about a day / a few percent of almanac values.</p>
      </ResultPanel>)}
  </div>);
}
