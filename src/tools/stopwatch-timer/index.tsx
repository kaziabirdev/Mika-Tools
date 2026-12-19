import { useEffect, useRef, useState } from 'react';
import { Chips } from '../../components/texttool';
import { NumField, num } from '../../components/calc';

const fmtMs = (ms: number) => {
  const t = Math.max(0, Math.round(ms / 10));
  const cs = t % 100; const s = Math.floor(t / 100) % 60; const m = Math.floor(t / 6000) % 60; const h = Math.floor(t / 360000);
  const p = (n: number) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${p(m)}:${p(s)}.${p(cs)}` : `${p(m)}:${p(s)}.${p(cs)}`;
};
function beep() {
  try {
    const ctx = new AudioContext();
    [0, 0.25, 0.5].forEach((t) => {
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.frequency.value = 880; o.connect(g); g.connect(ctx.destination);
      g.gain.setValueAtTime(0.2, ctx.currentTime + t);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + t + 0.2);
      o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + 0.22);
    });
  } catch { /* audio unavailable */ }
}

export default function StopwatchTimer() {
  const [mode, setMode] = useState<'stopwatch' | 'timer'>('stopwatch');
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState<number[]>([]);
  const startRef = useRef(0); const baseRef = useRef(0);
  const [mins, setMins] = useState('5');
  const [secs, setSecs] = useState('0');
  const [remaining, setRemaining] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const endRef = useRef(0);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      if (mode === 'stopwatch') setElapsed(baseRef.current + (performance.now() - startRef.current));
      else {
        const left = endRef.current - performance.now();
        if (left <= 0) { setRemaining(0); setRunning(false); setDone(true); beep(); }
        else setRemaining(left);
      }
    }, 31);
    return () => clearInterval(id);
  }, [running, mode]);

  const startPause = () => {
    if (running) { if (mode === 'stopwatch') baseRef.current = elapsed; setRunning(false); return; }
    if (mode === 'stopwatch') startRef.current = performance.now();
    else {
      if (remaining === null || remaining <= 0) {
        const total = ((num(mins) ?? 0) * 60 + (num(secs) ?? 0)) * 1000;
        if (total <= 0) return;
        endRef.current = performance.now() + total; setRemaining(total);
      } else endRef.current = performance.now() + remaining;
      setDone(false);
    }
    setRunning(true);
  };
  const reset = () => { setRunning(false); setElapsed(0); baseRef.current = 0; setLaps([]); setRemaining(null); setDone(false); };
  const display = mode === 'stopwatch' ? fmtMs(elapsed) : fmtMs(remaining ?? ((num(mins) ?? 0) * 60 + (num(secs) ?? 0)) * 1000);

  return (
    <div className="space-y-5">
      <div className="panel space-y-5 text-center">
        <div className="flex justify-center">
          <Chips label="Mode" value={mode} onChange={(m) => { setMode(m); reset(); }} options={[{ id: 'stopwatch', label: 'Stopwatch' }, { id: 'timer', label: 'Countdown timer' }]} />
        </div>
        {mode === 'timer' && !running && remaining === null && (
          <div className="mx-auto grid max-w-xs grid-cols-2 gap-4 text-left">
            <NumField label="Minutes" value={mins} onChange={setMins} step="1" min="0" />
            <NumField label="Seconds" value={secs} onChange={setSecs} step="1" min="0" />
          </div>
        )}
        <p aria-label="Time display" className={`font-mono text-6xl font-bold tabular-nums sm:text-7xl ${done ? 'text-red-500' : ''}`}>{display}</p>
        {done && <p role="alert" className="font-semibold text-red-500">⏰ Time's up!</p>}
        <div className="flex flex-wrap justify-center gap-3">
          <button type="button" className="btn-primary" onClick={startPause}>{running ? 'Pause' : 'Start'}</button>
          {mode === 'stopwatch' && running && <button type="button" className="btn-secondary" onClick={() => setLaps((l) => [elapsed, ...l])}>Lap</button>}
          <button type="button" className="btn-secondary" onClick={reset}>Reset</button>
        </div>
      </div>
      {laps.length > 0 && (
        <div className="panel">
          <p className="label">Laps</p>
          <ol className="space-y-1 font-mono text-sm">
            {laps.map((lap, i) => {
              const prev = laps[i + 1] ?? 0;
              return <li key={i} className="flex justify-between"><span>Lap {laps.length - i}</span><span>{fmtMs(lap)} <span className="opacity-60">(+{fmtMs(lap - prev)})</span></span></li>;
            })}
          </ol>
        </div>
      )}
    </div>
  );
}
