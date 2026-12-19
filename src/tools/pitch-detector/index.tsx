import { useEffect, useRef, useState } from 'react';
import { CalcError } from '../../components/calc';
import { autoCorrelate, freqToNote, micErrorMessage } from '../../components/audiotool';

export default function PitchDetector() {
  const [running, setRunning] = useState(false);
  const [freq, setFreq] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef(0);
  const ctxRef = useRef<AudioContext | null>(null);

  const stop = () => {
    cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null; setRunning(false); setFreq(null);
  };
  useEffect(() => () => { cancelAnimationFrame(rafRef.current); streamRef.current?.getTracks().forEach((t) => t.stop()); }, []);

  const start = async () => {
    setError(null);
    if (!navigator.mediaDevices?.getUserMedia) { setError(micErrorMessage(new Error('unsupported'))); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      streamRef.current = stream;
      const ctx = ctxRef.current ?? new AudioContext();
      ctxRef.current = ctx; await ctx.resume();
      const analyser = ctx.createAnalyser(); analyser.fftSize = 2048;
      ctx.createMediaStreamSource(stream).connect(analyser);
      const buf = new Float32Array(analyser.fftSize);
      const history: number[] = [];
      const loop = () => {
        analyser.getFloatTimeDomainData(buf);
        const f = autoCorrelate(buf, ctx.sampleRate);
        if (f > 50 && f < 2000) {
          history.push(f); if (history.length > 5) history.shift();
          const sorted = [...history].sort((a, b2) => a - b2);
          setFreq(sorted[Math.floor(sorted.length / 2)]);
        } else setFreq(null);
        rafRef.current = requestAnimationFrame(loop);
      };
      loop(); setRunning(true);
    } catch (e) { setError(micErrorMessage(e)); }
  };
  const note = freq ? freqToNote(freq) : null;

  return (
    <div className="space-y-5">
      <div className="panel space-y-4 text-center">
        <p className="text-sm opacity-70">
          Sing, hum or play one note at a time. Detection uses autocorrelation on your microphone locally —
          best for single voices/instruments in a quiet room; chords and noise will confuse it.
        </p>
        <p className="text-6xl font-bold" aria-label="Detected note">{note ? note.name : '—'}</p>
        <p className="text-lg tabular-nums opacity-80">
          {freq && note ? `${freq.toFixed(1)} Hz · ${note.cents >= 0 ? '+' : ''}${note.cents} cents ${Math.abs(note.cents) <= 5 ? '(in tune)' : note.cents > 0 ? '(sharp)' : '(flat)'}`
            : running ? 'Listening… make a steady sound' : 'Press start and allow microphone access'}
        </p>
        {note && (
          <div className="relative mx-auto h-3 w-full max-w-md rounded-full bg-neutral-200 dark:bg-neutral-800">
            <span className="absolute top-1/2 h-5 w-1 -translate-y-1/2 rounded bg-violet-500"
              style={{ left: `calc(${50 + Math.max(-50, Math.min(50, note.cents))}% - 2px)` }} />
          </div>
        )}
        <CalcError message={error} />
        <button type="button" className="btn-primary" onClick={running ? stop : start}>
          {running ? '■ Stop listening' : '▶ Start pitch detector'}
        </button>
      </div>
    </div>
  );
}
