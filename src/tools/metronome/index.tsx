import { useEffect, useRef, useState } from 'react';
import { CalcError, grid2, num, NumField, SelectField } from '../../components/calc';

export default function Metronome() {
  const [bpm, setBpm] = useState('120');
  const [beats, setBeats] = useState('4');
  const [running, setRunning] = useState(false);
  const [beat, setBeat] = useState(-1);
  const ctxRef = useRef<AudioContext | null>(null);
  const timer = useRef<number>(0);
  const taps = useRef<number[]>([]);
  const b = num(bpm), nBeats = Number(beats);
  const valid = b !== null && b >= 20 && b <= 300;

  const click = (accent: boolean) => {
    const ctx = ctxRef.current; if (!ctx) return;
    const osc = ctx.createOscillator(); const gain = ctx.createGain();
    osc.frequency.value = accent ? 1568 : 1046;
    gain.gain.setValueAtTime(0.4, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.07);
    osc.connect(gain).connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + 0.08);
  };
  const stop = () => { window.clearInterval(timer.current); setRunning(false); setBeat(-1); };
  const start = () => {
    if (!valid) return;
    const ctx = ctxRef.current ?? new AudioContext();
    ctxRef.current = ctx; void ctx.resume();
    let i = 0;
    const tick = () => { setBeat(i % nBeats); click(i % nBeats === 0); i++; };
    tick();
    timer.current = window.setInterval(tick, 60000 / b!);
    setRunning(true);
  };
  useEffect(() => () => window.clearInterval(timer.current), []);
  const tap = () => {
    const now = performance.now();
    taps.current = [...taps.current.filter((t) => now - t < 2500), now];
    if (taps.current.length >= 2) {
      const gaps = taps.current.slice(1).map((t, i) => t - taps.current[i]);
      const avg = gaps.reduce((a, x) => a + x, 0) / gaps.length;
      setBpm(String(Math.round(60000 / avg)));
    }
  };

  return (
    <div className="space-y-5">
      <div className="panel space-y-4 text-center">
        <div className="flex justify-center gap-2" aria-label="Beat indicator">
          {Array.from({ length: nBeats }, (_, i) => (
            <span key={i} className={`h-6 w-6 rounded-full border-2 transition ${beat === i ? (i === 0 ? 'border-pink-500 bg-pink-500' : 'border-violet-500 bg-violet-500') : 'border-neutral-300 dark:border-neutral-700'}`} />
          ))}
        </div>
        <div className={`${grid2} text-left`}>
          <NumField label="Tempo" value={bpm} onChange={setBpm} suffix="BPM" min="20" />
          <SelectField label="Beats per bar" value={beats} onChange={setBeats} options={[
            { value: '2', label: '2/4' }, { value: '3', label: '3/4' }, { value: '4', label: '4/4' },
            { value: '5', label: '5/4' }, { value: '6', label: '6/8 (6 beats)' }]} />
        </div>
        {!valid && <CalcError message="Tempo must be between 20 and 300 BPM." />}
        {valid && <p className="text-sm opacity-70">{b} BPM = one beat every {(60000 / b!).toFixed(0)} ms. First beat of each bar is accented.</p>}
        <div className="flex flex-wrap justify-center gap-3">
          <button type="button" className="btn-primary" disabled={!valid} onClick={running ? stop : start}>
            {running ? '■ Stop metronome' : '▶ Start metronome'}
          </button>
          <button type="button" className="btn-secondary" onClick={tap}>Tap tempo</button>
        </div>
      </div>
    </div>
  );
}
