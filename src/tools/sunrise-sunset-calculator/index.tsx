import { useMemo, useState } from 'react';
import { CalcError, DateField, fmt, grid2, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
function sunTimes(lat: number, lon: number, date: Date) {
  const start = Date.UTC(date.getUTCFullYear(), 0, 0);
  const doy = Math.floor((date.getTime() - start) / 86400000);
  const gamma = ((2 * Math.PI) / 365) * (doy - 1 + 0.5);
  const eqtime = 229.18 * (0.000075 + 0.001868 * Math.cos(gamma) - 0.032077 * Math.sin(gamma) - 0.014615 * Math.cos(2 * gamma) - 0.040849 * Math.sin(2 * gamma));
  const decl = 0.006918 - 0.399912 * Math.cos(gamma) + 0.070257 * Math.sin(gamma) - 0.006758 * Math.cos(2 * gamma) + 0.000907 * Math.sin(2 * gamma) - 0.002697 * Math.cos(3 * gamma) + 0.00148 * Math.sin(3 * gamma);
  const latR = (lat * Math.PI) / 180;
  const cosHa = Math.cos((90.833 * Math.PI) / 180) / (Math.cos(latR) * Math.cos(decl)) - Math.tan(latR) * Math.tan(decl);
  if (cosHa > 1) return { polar: 'night' as const };
  if (cosHa < -1) return { polar: 'day' as const };
  const ha = (Math.acos(cosHa) * 180) / Math.PI;
  return { polar: null, sunriseUtc: 720 - 4 * (lon + ha) - eqtime, sunsetUtc: 720 - 4 * (lon - ha) - eqtime, noonUtc: 720 - 4 * lon - eqtime };
}
const clock = (mins: number) => {
  const m = ((Math.round(mins) % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
};
export default function SunriseSunsetCalculator() {
  const [lat, setLat] = useState('23.81'); const [lon, setLon] = useState('90.41');
  const [date, setDate] = useState('2026-12-19'); const [tz, setTz] = useState('6');
  const res = useMemo(() => {
    const la = num(lat), lo = num(lon), offset = num(tz);
    if (la === null || lo === null || offset === null || !date) return { error: 'Enter latitude, longitude, date and UTC offset (Dhaka = +6).' };
    if (la < -90 || la > 90 || lo < -180 || lo > 180) return { error: 'Latitude must be −90…90 and longitude −180…180.' };
    const d = new Date(`${date}T00:00:00Z`);
    if (Number.isNaN(d.getTime())) return { error: 'Invalid date.' };
    const s = sunTimes(la, lo, d);
    if (s.polar) return { error: null, polar: s.polar };
    const sr = s.sunriseUtc! + offset * 60, ss = s.sunsetUtc! + offset * 60;
    return { error: null, polar: null, sr, ss, noon: s.noonUtc! + offset * 60, dayLen: (ss - sr) / 60 };
  }, [lat, lon, date, tz]);
  return (<div className="space-y-5">
    <div className="panel space-y-4">
      <div className={grid2}>
        <NumField label="Latitude (north +)" value={lat} onChange={setLat} suffix="°" />
        <NumField label="Longitude (east +)" value={lon} onChange={setLon} suffix="°" />
        <DateField label="Date" value={date} onChange={setDate} />
        <NumField label="UTC offset (Dhaka +6, London 0/+1)" value={tz} onChange={setTz} suffix="h" />
      </div><CalcError message={res.error} /></div>
    {!res.error && res.polar && (
      <ResultPanel copyText={res.polar === 'day' ? 'Polar day: sun does not set' : 'Polar night: sun does not rise'}>
        <Stat hero label={res.polar === 'day' ? 'Polar day' : 'Polar night'} value={res.polar === 'day' ? 'Sun never sets' : 'Sun never rises'} sub="at this latitude on this date" />
      </ResultPanel>)}
    {!res.error && !res.polar && res.sr !== undefined && (
      <ResultPanel copyText={`Sunrise ${clock(res.sr)}, sunset ${clock(res.ss!)} (approximate, NOAA algorithm)`}>
        <div className={grid3}>
          <Stat hero label="Sunrise" value={clock(res.sr)} sub="approximate ± a few minutes" />
          <Stat label="Sunset" value={clock(res.ss!)} sub="approximate ± a few minutes" />
          <Stat label="Day length" value={`${fmt(res.dayLen!)} h`} sub={`solar noon ${clock(res.noon!)}`} />
        </div>
        <p className="text-xs opacity-60">NOAA solar algorithm, approximate to within a few minutes. Ignores terrain, buildings and daylight-saving rules — enter the offset in effect on that date.</p>
      </ResultPanel>)}
  </div>);
}
