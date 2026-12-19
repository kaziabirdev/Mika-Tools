import { useEffect, useMemo, useState } from 'react';
import { Stat } from '../../components/calc';
import { CopyButton } from '../../components/ui/primitives';

export default function CountdownGenerator() {
  const [title, setTitle] = useState('New Year');
  const [dt, setDt] = useState(() => `${new Date().getFullYear() + 1}-01-01T00:00`);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, []);
  const r = useMemo(() => {
    const target = new Date(dt).getTime();
    if (Number.isNaN(target)) return null;
    const diff = target - now;
    const abs = Math.abs(diff);
    return {
      past: diff < 0,
      days: Math.floor(abs / 86400000),
      hours: Math.floor(abs / 3600000) % 24,
      minutes: Math.floor(abs / 60000) % 60,
      seconds: Math.floor(abs / 1000) % 60,
      targetText: new Date(target).toLocaleString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }),
    };
  }, [dt, now]);
  const share = r ? `${title}: ${r.days} days, ${r.hours} hours, ${r.minutes} minutes ${r.past ? 'ago' : 'to go'} (${r.targetText})` : '';
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="cd-title">Event name</label>
            <input id="cd-title" aria-label="Event name" className="input w-full" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="cd-dt">Target date &amp; time</label>
            <input id="cd-dt" aria-label="Target date and time" type="datetime-local" className="input w-full" value={dt} onChange={(e) => setDt(e.target.value)} />
          </div>
        </div>
      </div>
      {r && (
        <div className="panel space-y-4">
          <p className="text-center text-lg font-semibold">{title} — {r.past ? 'was' : 'is in'} <span className="opacity-60">({r.targetText})</span></p>
          <div className="grid grid-cols-4 gap-3">
            <Stat hero label="Days" value={String(r.days)} />
            <Stat label="Hours" value={String(r.hours)} />
            <Stat label="Minutes" value={String(r.minutes)} />
            <Stat label="Seconds" value={String(r.seconds)} />
          </div>
          <div className="flex justify-end"><CopyButton text={share} label="Copy countdown text" /></div>
        </div>
      )}
    </div>
  );
}
