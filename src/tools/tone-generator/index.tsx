import { useRef, useState } from 'react';
import { CalcError, grid3, num, NumField, SelectField } from '../../components/calc';
import { downloadBlob, encodeWav, freqToNote } from '../../components/audiotool';

type Wave = OscillatorType;
export default function ToneGenerator() {
  const [freq, setFreq] = useState('440');
  const [wave, setWave] = useState<Wave>('sine');
  const [volume, setVolume] = useState('50');
  const [seconds, setSeconds] = useState('2');
  const [playing, setPlaying] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const f = num(freq), vol = num(volume), sec = num(seconds);
  const valid = f !== null && f >= 1 && f <= 20000 && vol !== null && vol >= 0 && vol <= 100 && sec !== null && sec > 0 && sec <= 60;

  const stop = () => { try { oscRef.current?.stop(); } catch { /* already stopped */ } oscRef.current = null; setPlaying(false); };
  const play = () => {
    if (!valid) return;
    if (playing) { stop(); return; }
    const ctx = ctxRef.current ?? new AudioContext();
    ctxRef.current = ctx; void ctx.resume();
    const osc = ctx.createOscillator(); const gain = ctx.createGain();
    osc.type = wave; osc.frequency.value = f!;
    gain.gain.value = (vol! / 100) * 0.5;
    osc.connect(gain).connect(ctx.destination);
    osc.onended = () => setPlaying(false);
    osc.start(); osc.stop(ctx.currentTime + sec!);
    oscRef.current = osc; setPlaying(true);
  };
  const download = () => {
    if (!valid) return;
    const sr = 44100, n = Math.round(sr * sec!);
    const data = new Float32Array(n);
    const amp = (vol! / 100) * 0.9;
    for (let i = 0; i < n; i++) {
      const phase = (f! * i / sr) % 1;
      let x = 0;
      if (wave === 'sine') x = Math.sin(2 * Math.PI * phase);
      else if (wave === 'square') x = phase < 0.5 ? 1 : -1;
      else if (wave === 'sawtooth') x = 2 * phase - 1;
      else x = phase < 0.5 ? 4 * phase - 1 : 3 - 4 * phase; // triangle
      const fade = Math.min(1, i / (sr * 0.005), (n - i) / (sr * 0.005));
      data[i] = amp * x * fade;
    }
    downloadBlob(encodeWav([data], sr), `tone-${f}hz-${wave}.wav`);
  };

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid3}>
          <NumField label="Frequency" value={freq} onChange={setFreq} suffix="Hz" min="1" />
          <SelectField label="Waveform" value={wave} onChange={setWave} options={[
            { value: 'sine', label: 'Sine' }, { value: 'square', label: 'Square' },
            { value: 'sawtooth', label: 'Sawtooth' }, { value: 'triangle', label: 'Triangle' }]} />
          <NumField label="Volume" value={volume} onChange={setVolume} suffix="%" min="0" />
          <NumField label="Duration" value={seconds} onChange={setSeconds} suffix="sec" min="0" />
        </div>
        {!valid && <CalcError message="Frequency 1–20,000 Hz, volume 0–100%, duration up to 60 seconds." />}
        {valid && <p className="text-sm opacity-70">{f} Hz ≈ note {freqToNote(f!).name} ({freqToNote(f!).cents >= 0 ? '+' : ''}{freqToNote(f!).cents} cents). Start at low volume — pure tones can be loud.</p>}
        <div className="flex flex-wrap gap-3">
          <button type="button" className="btn-primary" disabled={!valid} onClick={play}>{playing ? '■ Stop' : '▶ Play tone'}</button>
          <button type="button" className="btn-secondary" disabled={!valid} onClick={download}>Download WAV</button>
        </div>
      </div>
    </div>
  );
}
