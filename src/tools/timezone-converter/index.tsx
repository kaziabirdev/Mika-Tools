import { useMemo, useState } from 'react';
import { ArrowRightLeft } from 'lucide-react';
import { Stat } from '../../components/calc';

const ALL_ZONES = ['UTC', ...((Intl as unknown as { supportedValuesOf?: (k: string) => string[] }).supportedValuesOf?.('timeZone') ?? [])];

/** Offset (ms) of `zone` at instant `date`: local wall time minus UTC. */
function zoneOffsetMs(zone: string, date: Date): number {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(date);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const asUtc = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second'));
  return asUtc - Math.floor(date.getTime() / 1000) * 1000;
}
/** Interpret wall-clock fields as being in `zone`, return the UTC instant. */
function zonedToUtc(y: number, mo: number, d: number, h: number, mi: number, zone: string): Date {
  const guess = Date.UTC(y, mo - 1, d, h, mi);
  let utc = guess - zoneOffsetMs(zone, new Date(guess));
  utc = guess - zoneOffsetMs(zone, new Date(utc)); // refine across DST boundaries
  return new Date(utc);
}

export default function TimezoneConverter() {
  const local = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const [dt, setDt] = useState(() => { const n = new Date(); n.setMinutes(n.getMinutes() - n.getTimezoneOffset()); return n.toISOString().slice(0, 16); });
  const [from, setFrom] = useState(local);
  const [to, setTo] = useState('America/New_York');
  const r = useMemo(() => {
    const m = dt.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
    if (!m || !ALL_ZONES.includes(from) || !ALL_ZONES.includes(to)) return null;
    const instant = zonedToUtc(+m[1], +m[2], +m[3], +m[4], +m[5], from);
    const fmtIn = (zone: string) => new Intl.DateTimeFormat('en-US', { timeZone: zone, weekday: 'short', year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' }).format(instant);
    const diffH = (zoneOffsetMs(to, instant) - zoneOffsetMs(from, instant)) / 3600000;
    return { fromText: fmtIn(from), toText: fmtIn(to), utc: instant.toISOString().replace('T', ' ').slice(0, 16) + ' UTC', diffH };
  }, [dt, from, to]);
  const zoneField = (label: string, value: string, set: (v: string) => void) => (
    <div>
      <label className="label" htmlFor={`tz-${label}`}>{label}</label>
      <input id={`tz-${label}`} aria-label={label} list="tz-zones" className="input w-full" value={value} onChange={(e) => set(e.target.value)} />
    </div>
  );
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <datalist id="tz-zones">{ALL_ZONES.map((z) => <option key={z} value={z} />)}</datalist>
        <div>
          <label className="label" htmlFor="tz-dt">Date &amp; time</label>
          <input id="tz-dt" aria-label="Date and time" type="datetime-local" className="input w-full" value={dt} onChange={(e) => setDt(e.target.value)} />
        </div>
        <div className="grid items-end gap-4 sm:grid-cols-[1fr_auto_1fr]">
          {zoneField('From timezone', from, setFrom)}
          <button type="button" aria-label="Swap timezones" className="btn-secondary mb-0.5" onClick={() => { setFrom(to); setTo(from); }}><ArrowRightLeft className="h-4 w-4" /></button>
          {zoneField('To timezone', to, setTo)}
        </div>
        <p className="text-sm opacity-70">Daylight saving time is handled automatically using your browser's IANA timezone database.</p>
      </div>
      {r ? (
        <div className="panel"><div className="grid gap-4 sm:grid-cols-2">
          <Stat label={from.replace(/_/g, ' ')} value={r.fromText} />
          <Stat hero label={to.replace(/_/g, ' ')} value={r.toText} sub={`${r.utc} · ${r.diffH === 0 ? 'same offset' : `${Math.abs(r.diffH)}h ${r.diffH > 0 ? 'ahead' : 'behind'}`}`} />
        </div></div>
      ) : <p role="alert" className="text-sm font-medium text-red-600">Pick valid timezones from the list.</p>}
    </div>
  );
}
