import { useState } from 'react';
import { CalcError, grid2, num, NumField } from '../../components/calc';
import { bufferToWav, decodeAudioFile, downloadBlob, fmtTime, Waveform } from '../../components/audiotool';
import { Dropzone } from '../../components/ui/primitives';

export default function AudioTrimmer() {
  const [buffer, setBuffer] = useState<AudioBuffer | null>(null);
  const [name, setName] = useState('');
  const [start, setStart] = useState('0');
  const [end, setEnd] = useState('0');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = async (files: File[]) => {
    setBusy(true); setError(null);
    try {
      const buf = await decodeAudioFile(files[0]);
      setBuffer(buf); setName(files[0].name);
      setStart('0'); setEnd(buf.duration.toFixed(2));
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not decode that file.'); setBuffer(null); }
    finally { setBusy(false); }
  };
  const s = num(start), e = num(end);
  const valid = buffer && s !== null && e !== null && s >= 0 && e > s && e <= buffer.duration + 0.001;

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <Dropzone accept="audio/*" onFiles={load} hint="WAV, MP3, OGG, M4A… decoded locally, never uploaded." />
        <CalcError message={error} />
        {busy && <p className="text-sm opacity-70">Decoding audio…</p>}
        {buffer && (
          <>
            <p className="text-sm"><strong>{name}</strong> · {fmtTime(buffer.duration)} · {buffer.sampleRate} Hz · {buffer.numberOfChannels} channel{buffer.numberOfChannels > 1 ? 's' : ''}</p>
            <Waveform buffer={buffer} startFrac={valid ? s! / buffer.duration : 0} endFrac={valid ? e! / buffer.duration : 1} />
            <div className={grid2}>
              <NumField label="Trim start" value={start} onChange={setStart} suffix="sec" min="0" />
              <NumField label="Trim end" value={end} onChange={setEnd} suffix="sec" min="0" />
            </div>
            {!valid && <CalcError message={`Enter 0 ≤ start < end ≤ ${buffer.duration.toFixed(2)} seconds.`} />}
            {valid && <p className="text-sm opacity-70">Selected: {fmtTime(e! - s!)} — exported as exact 16-bit WAV at the original sample rate.</p>}
            <button type="button" className="btn-primary" disabled={!valid}
              onClick={() => buffer && downloadBlob(bufferToWav(buffer, s!, e!), name.replace(/\.[^.]+$/, '') + '-trimmed.wav')}>
              Download trimmed WAV
            </button>
          </>
        )}
      </div>
    </div>
  );
}
