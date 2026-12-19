import { useEffect, useMemo, useState } from 'react';
import { CalcError, ModeTabs, ResultPanel, Stat, grid2, num } from '../../components/calc';

function describe(date: Date) {
  return {
    local: date.toLocaleString('en-GB', {
      weekday: 'short', year: 'numeric', month: 'short', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
    }),
    utc: date.toUTCString(),
    iso: date.toISOString(),
    tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
  };
}

export default function TimestampConverter() {
  const [mode, setMode] = useState<'toDate' | 'toUnix'>('toDate');
  const [unix, setUnix] = useState('1735689600');
  const [dateTime, setDateTime] = useState('2025-01-01T00:00');
  const [now, setNow] = useState(() => Math.floor(Date.now() / 1000));

  useEffect(() => {
    const id = window.setInterval(() => setNow(Math.floor(Date.now() / 1000)), 1000);
    return () => window.clearInterval(id);
  }, []);

  interface Result {
    error: string | null; local?: string; utc?: string; iso?: string; tz?: string;
    detected?: string; seconds?: number; ms?: number;
  }
  const r = useMemo((): Result => {
    if (mode === 'toDate') {
      const v = num(unix);
      if (v === null) return { error: 'Enter a Unix timestamp (seconds or milliseconds).' as string | null };
      // 1e11 ms ≈ year 5138 in seconds, ≈ 1973 in ms — safe split point.
      const isMs = Math.abs(v) >= 1e11;
      const ms = isMs ? v : v * 1000;
      const date = new Date(ms);
      if (Number.isNaN(date.getTime())) return { error: 'That timestamp is out of range.' as string | null };
      return { error: null as string | null, ...describe(date), detected: isMs ? 'milliseconds' : 'seconds', seconds: Math.floor(ms / 1000), ms: Math.round(ms) };
    }
    const date = new Date(dateTime);
    if (!dateTime || Number.isNaN(date.getTime())) return { error: 'Pick a valid date and time.' as string | null };
    return {
      error: null as string | null, ...describe(date),
      detected: 'local time input', seconds: Math.floor(date.getTime() / 1000), ms: date.getTime(),
    };
  }, [mode, unix, dateTime]);

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <ModeTabs value={mode} onChange={setMode} options={[
            { value: 'toDate', label: 'Timestamp → Date' },
            { value: 'toUnix', label: 'Date → Timestamp' },
          ]} />
          <button
            type="button" className="chip"
            onClick={() => { setMode('toDate'); setUnix(String(Math.floor(Date.now() / 1000))); }}
          >
            Use current time
          </button>
        </div>
        {mode === 'toDate' ? (
          <label className="block">
            <span className="label">Unix timestamp (seconds or milliseconds)</span>
            <input
              aria-label="Unix timestamp" value={unix} onChange={(e) => setUnix(e.target.value)}
              className="input w-full font-mono" inputMode="numeric" spellCheck={false}
            />
          </label>
        ) : (
          <label className="block">
            <span className="label">Date &amp; time (your local timezone)</span>
            <input
              type="datetime-local" aria-label="Date and time" value={dateTime}
              onChange={(e) => setDateTime(e.target.value)} className="input w-full"
            />
          </label>
        )}
        <p className="text-sm opacity-70">
          Current Unix time: <span className="font-mono font-semibold">{now}</span> seconds.
          Seconds vs milliseconds are detected automatically.
        </p>
      </div>
      <CalcError message={r.error} />
      {!r.error && r.local && (
        <ResultPanel copyText={`Unix seconds: ${r.seconds}\nUnix milliseconds: ${r.ms}\nLocal (${r.tz}): ${r.local}\nUTC: ${r.utc}\nISO 8601: ${r.iso}`}>
          <Stat hero label={`Local time (${r.tz})`} value={r.local} sub={`Input read as ${r.detected}`} />
          <div className={grid2}>
            <Stat label="Unix seconds" value={String(r.seconds)} />
            <Stat label="Unix milliseconds" value={String(r.ms)} />
            <Stat label="UTC" value={r.utc!} />
            <Stat label="ISO 8601" value={r.iso!} />
          </div>
        </ResultPanel>
      )}
    </div>
  );
}
