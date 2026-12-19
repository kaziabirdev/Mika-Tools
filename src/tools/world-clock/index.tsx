import { useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';

const ALL_ZONES = ['UTC', ...((Intl as unknown as { supportedValuesOf?: (k: string) => string[] }).supportedValuesOf?.('timeZone') ?? [])];
const DEFAULTS = ['Asia/Dhaka', 'Europe/London', 'America/New_York', 'Asia/Tokyo'];

export default function WorldClock() {
  const [zones, setZones] = useState<string[]>(() => {
    const local = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return [...new Set([local, ...DEFAULTS])];
  });
  const [now, setNow] = useState(() => new Date());
  const [add, setAdd] = useState('');
  useEffect(() => { const id = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(id); }, []);
  const fmt = useMemo(() => (zone: string) => ({
    time: new Intl.DateTimeFormat('en-US', { timeZone: zone, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }).format(now),
    date: new Intl.DateTimeFormat('en-US', { timeZone: zone, weekday: 'short', month: 'short', day: 'numeric' }).format(now),
    offset: new Intl.DateTimeFormat('en-US', { timeZone: zone, timeZoneName: 'shortOffset' }).formatToParts(now).find((p) => p.type === 'timeZoneName')?.value ?? '',
  }), [now]);
  return (
    <div className="space-y-5">
      <div className="panel">
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-56 flex-1">
            <label className="label" htmlFor="wc-add">Add a timezone</label>
            <input id="wc-add" aria-label="Add a timezone" list="wc-zones" className="input w-full" placeholder="Start typing, e.g. Asia/Dhaka" value={add} onChange={(e) => setAdd(e.target.value)} />
            <datalist id="wc-zones">{ALL_ZONES.map((z) => <option key={z} value={z} />)}</datalist>
          </div>
          <button type="button" className="btn-primary" disabled={!ALL_ZONES.includes(add) || zones.includes(add)}
            onClick={() => { setZones((z) => [...z, add]); setAdd(''); }}>Add clock</button>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {zones.map((zone) => {
          const f = fmt(zone);
          return (
            <div key={zone} className="panel relative">
              <button type="button" aria-label={`Remove ${zone}`} className="absolute right-3 top-3 opacity-50 hover:opacity-100"
                onClick={() => setZones((z) => z.filter((x) => x !== zone))}><X className="h-4 w-4" /></button>
              <p className="text-sm font-semibold">{zone.replace(/_/g, ' ')}</p>
              <p className="mt-1 font-mono text-3xl font-bold tabular-nums">{f.time}</p>
              <p className="mt-1 text-sm opacity-70">{f.date} · {f.offset}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
