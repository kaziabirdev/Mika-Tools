import { useMemo, useState } from 'react';
import { ErrorBox, Field } from '../../components/devtool';
import { CopyButton } from '../../components/ui/primitives';

const MONTHS = ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
const DAYS = ['sun','mon','tue','wed','thu','fri','sat'];
const PRESETS: [string, string][] = [
  ['Every minute', '* * * * *'], ['Every hour', '0 * * * *'], ['Daily at midnight', '0 0 * * *'],
  ['Weekdays 9 AM', '0 9 * * 1-5'], ['Every Monday', '0 0 * * 1'], ['Monthly on the 1st', '0 0 1 * *'],
  ['Every 15 minutes', '*/15 * * * *'], ['Twice a day', '0 0,12 * * *'],
];

function parseField(field: string, min: number, max: number, names?: string[]): Set<number> {
  const out = new Set<number>();
  for (const part of field.split(',')) {
    const [range, stepStr] = part.split('/');
    const step = stepStr ? Number(stepStr) : 1;
    if (!Number.isInteger(step) || step < 1) throw new Error(`Bad step in "${part}"`);
    const val = (s: string) => {
      const i = names?.indexOf(s.toLowerCase()) ?? -1;
      const n = i >= 0 ? i + min : Number(s);
      if (!Number.isInteger(n) || n < min || n > max) throw new Error(`Value "${s}" out of range ${min}–${max}`);
      return n;
    };
    let lo = min, hi = max;
    if (range !== '*') {
      const [a, b] = range.split('-');
      lo = val(a); hi = b !== undefined ? val(b) : (stepStr ? max : lo);
    }
    for (let i = lo; i <= hi; i += step) out.add(i);
  }
  return out;
}

function describe(f: string[]): string {
  const [min, hour, dom, mon, dow] = f;
  const time = min !== '*' && hour !== '*' && !/[,\-/]/.test(min + hour)
    ? `at ${hour.padStart(2, '0')}:${min.padStart(2, '0')}` : `minute ${min}, hour ${hour}`;
  const dayPart = dow !== '*' ? `on day-of-week ${dow}` : dom !== '*' ? `on day ${dom} of the month` : 'every day';
  const monPart = mon !== '*' ? ` in month ${mon}` : '';
  return `Runs ${time}, ${dayPart}${monPart} (local time).`;
}

export default function CronGenerator() {
  const [expr, setExpr] = useState('0 9 * * 1-5');
  const result = useMemo(() => {
    try {
      const f = expr.trim().split(/\s+/);
      if (f.length !== 5) throw new Error('A cron expression needs 5 fields: minute hour day-of-month month day-of-week.');
      const mins = parseField(f[0], 0, 59), hours = parseField(f[1], 0, 23);
      const doms = parseField(f[2], 1, 31), mons = parseField(f[3], 1, 12, MONTHS);
      const dows = parseField(f[4], 0, 7, DAYS);
      if (dows.has(7)) { dows.add(0); }
      const domRestricted = f[2] !== '*', dowRestricted = f[4] !== '*';
      const next: Date[] = [];
      const d = new Date(); d.setSeconds(0, 0); d.setMinutes(d.getMinutes() + 1);
      for (let i = 0; i < 600000 && next.length < 5; i++) {
        const domOk = doms.has(d.getDate()), dowOk = dows.has(d.getDay());
        // Standard cron: if both dom and dow are restricted, either may match.
        const dayOk = domRestricted && dowRestricted ? domOk || dowOk : domOk && dowOk;
        if (mins.has(d.getMinutes()) && hours.has(d.getHours()) && mons.has(d.getMonth() + 1) && dayOk) next.push(new Date(d));
        d.setMinutes(d.getMinutes() + 1);
      }
      return { description: describe(f), next, error: next.length ? '' : 'No run found in the next ~400 days — check the expression (e.g. Feb 31 never happens).' };
    } catch (e) { return { description: '', next: [] as Date[], error: e instanceof Error ? e.message : 'Invalid cron expression' }; }
  }, [expr]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className="flex flex-wrap gap-2">
          {PRESETS.map(([label, value]) => (
            <button key={value} type="button" className={`chip ${expr === value ? 'chip-active' : ''}`} onClick={() => setExpr(value)}>{label}</button>
          ))}
        </div>
        <Field label="Cron expression (minute hour day month weekday)" hint="Supports *, lists (1,15), ranges (1-5), steps (*/15) and names (jan, mon).">
          <div className="flex flex-wrap gap-2">
            <input aria-label="Cron expression" className="input max-w-md font-mono text-lg" value={expr} onChange={(e) => setExpr(e.target.value)} />
            <CopyButton text={expr} label="Copy expression" />
          </div>
        </Field>
        <ErrorBox message={result.error} />
        {result.description && <p className="text-base font-medium">{result.description}</p>}
      </div>
      {result.next.length > 0 && (
        <div className="panel">
          <span className="label">Next 5 runs (your local time)</span>
          <ul className="space-y-1 font-mono text-sm">
            {result.next.map((d, i) => <li key={i}>{d.toLocaleString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</li>)}
          </ul>
        </div>
      )}
    </div>
  );
}
