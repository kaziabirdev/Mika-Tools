import { useCallback, useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, SkipForward } from 'lucide-react';
import { NumField, Stat, grid3 } from '../../components/calc';

type Phase = 'focus' | 'break' | 'long-break';
const PHASE_LABEL: Record<Phase, string> = { focus: 'Focus', break: 'Short break', 'long-break': 'Long break' };

function beep(times = 3) {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    for (let i = 0; i < times; i++) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.15, ctx.currentTime + i * 0.35);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.35 + 0.3);
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.35);
      osc.stop(ctx.currentTime + i * 0.35 + 0.32);
    }
  } catch { /* audio unavailable — timer still works visually */ }
}

export default function StudyTimerPomodoro() {
  const [focusMin, setFocusMin] = useState('25');
  const [breakMin, setBreakMin] = useState('5');
  const [longMin, setLongMin] = useState('15');
  const [cyclesBeforeLong, setCyclesBeforeLong] = useState('4');
  const [phase, setPhase] = useState<Phase>('focus');
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [completedFocus, setCompletedFocus] = useState(0);
  const [totalFocusSec, setTotalFocusSec] = useState(0);
  const endAtRef = useRef<number | null>(null);

  const durationFor = useCallback((p: Phase) => {
    const f = Math.max(1, parseInt(focusMin) || 25);
    const b = Math.max(1, parseInt(breakMin) || 5);
    const l = Math.max(1, parseInt(longMin) || 15);
    return (p === 'focus' ? f : p === 'break' ? b : l) * 60;
  }, [focusMin, breakMin, longMin]);

  const advance = useCallback((finished: Phase, completed: number) => {
    const every = Math.max(1, parseInt(cyclesBeforeLong) || 4);
    const next: Phase = finished === 'focus'
      ? (completed % every === 0 ? 'long-break' : 'break')
      : 'focus';
    setPhase(next);
    setSecondsLeft(durationFor(next));
    endAtRef.current = Date.now() + durationFor(next) * 1000;
  }, [cyclesBeforeLong, durationFor]);

  useEffect(() => {
    if (!running) return;
    if (endAtRef.current === null) endAtRef.current = Date.now() + secondsLeft * 1000;
    const id = setInterval(() => {
      const left = Math.max(0, Math.round(((endAtRef.current ?? Date.now()) - Date.now()) / 1000));
      setSecondsLeft(left);
      if (left <= 0) {
        beep(phase === 'focus' ? 3 : 2);
        if (phase === 'focus') {
          const done = completedFocus + 1;
          setCompletedFocus(done);
          setTotalFocusSec((s) => s + durationFor('focus'));
          advance('focus', done);
        } else {
          advance(phase, completedFocus);
        }
      }
    }, 250);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, phase, completedFocus]);

  const toggle = () => {
    if (running) { setRunning(false); endAtRef.current = null; }
    else { endAtRef.current = Date.now() + secondsLeft * 1000; setRunning(true); }
  };
  const reset = () => {
    setRunning(false); endAtRef.current = null;
    setPhase('focus'); setSecondsLeft(durationFor('focus'));
    setCompletedFocus(0); setTotalFocusSec(0);
  };
  const skip = () => {
    endAtRef.current = null;
    if (phase === 'focus') {
      const done = completedFocus + 1;
      setCompletedFocus(done);
      advance('focus', done);
    } else advance(phase, completedFocus);
  };
  const applySettings = () => { if (!running) setSecondsLeft(durationFor(phase)); };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');
  const total = durationFor(phase);
  const progress = total > 0 ? (1 - secondsLeft / total) * 100 : 0;

  return (
    <div className="space-y-5">
      <div className="panel space-y-5 text-center">
        <p className="text-sm font-semibold uppercase tracking-wide opacity-60" aria-live="polite">
          {PHASE_LABEL[phase]}{phase === 'focus' ? ` · session ${completedFocus + 1}` : ''}
        </p>
        <p className="text-7xl font-bold tabular-nums" aria-label={`Time left ${mm} minutes ${ss} seconds`}>{mm}:{ss}</p>
        <div className="mx-auto h-3 max-w-md overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800" role="progressbar"
          aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100} aria-label="Session progress">
          <div className={`h-full transition-all duration-300 ${phase === 'focus' ? 'bg-gradient-to-r from-pink-600 to-violet-600' : 'bg-emerald-500'}`}
            style={{ width: `${progress}%` }} />
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <button type="button" onClick={toggle} className="btn-primary inline-flex items-center gap-2">
            {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />} {running ? 'Pause' : 'Start'}
          </button>
          <button type="button" onClick={skip} className="chip inline-flex items-center gap-1"><SkipForward className="h-4 w-4" /> Skip phase</button>
          <button type="button" onClick={reset} className="chip inline-flex items-center gap-1"><RotateCcw className="h-4 w-4" /> Reset</button>
        </div>
        <p className="text-sm opacity-70">A beep sounds when a phase ends (keep this tab open; sound needs one tap on Start first).</p>
      </div>
      <div className="panel space-y-4">
        <div className={grid3}>
          <NumField label="Focus" value={focusMin} onChange={(v) => { setFocusMin(v); }} suffix="min" min="1" step="1" />
          <NumField label="Short break" value={breakMin} onChange={setBreakMin} suffix="min" min="1" step="1" />
          <NumField label="Long break" value={longMin} onChange={setLongMin} suffix="min" min="1" step="1" />
          <NumField label="Focus sessions before long break" value={cyclesBeforeLong} onChange={setCyclesBeforeLong} min="1" step="1" />
        </div>
        <button type="button" onClick={applySettings} className="chip">Apply durations to current phase</button>
      </div>
      <div className={grid3}>
        <Stat label="Focus sessions done" value={String(completedFocus)} hero />
        <Stat label="Focused time" value={`${Math.floor(totalFocusSec / 60)} min`} sub="completed focus sessions only" />
        <Stat label="Current phase" value={PHASE_LABEL[phase]} sub={running ? 'running' : 'paused'} />
      </div>
    </div>
  );
}
