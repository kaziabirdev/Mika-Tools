import { useState } from 'react';
import { CalcError, grid2, num, NumField, SelectField } from '../../components/calc';
import { decodeAudioFile, downloadBlob, fmtTime, renderAtRate, Waveform } from '../../components/audiotool';
import { Dropzone } from '../../components/ui/primitives';

export default function AudioSpeedChanger() {
  const [buffer, setBuffer] = useState<AudioBuffer | null>(null);
  const [name, setName] = useState('');
  const [rate, setRate] = useState('1.5');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const r = num(rate);
  const valid = buffer && r !== null && r >= 0.25 && r <= 4;

  const load = async (files: File[]) => {
    setBusy(true); setError(null);
    try { const buf = await decodeAudioFile(files[0]); setBuffer(buf); setName(files[0].name); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not decode that file.'); setBuffer(null); }
    finally { setBusy(false); }
  };
  const exportWav = async () => {
    if (!valid || !buffer) return;
    setBusy(true);
    try { downloadBlob(await renderAtRate(buffer, r!), name.replace(/\.[^.]+$/, '') + `-${r}x.wav`); }
    catch { setError('Rendering failed in this browser.'); }
    finally { setBusy(false); }
  };

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <Dropzone accept="audio/*" onFiles={load} hint="Decoded and rendered locally — nothing is uploaded." />
        <CalcError message={error} />
        {busy && <p className="text-sm opacity-70">Working…</p>}
        {buffer && (
          <>
            <p className="text-sm"><strong>{name}</strong> · original {fmtTime(buffer.duration)}</p>
            <Waveform buffer={buffer} />
            <div className={grid2}>
              <NumField label="Speed" value={rate} onChange={setRate} suffix="×" min="0.25" />
              <SelectField label="Preset" value={['0.5','0.75','1.25','1.5','2'].includes(rate) ? rate : 'custom'}
                onChange={(v) => { if (v !== 'custom') setRate(v); }}
                options={[{value:'custom',label:'Custom'},{value:'0.5',label:'0.5× slow'},{value:'0.75',label:'0.75×'},{value:'1.25',label:'1.25×'},{value:'1.5',label:'1.5×'},{value:'2',label:'2× fast'}]} />
            </div>
            {!valid && <CalcError message="Speed must be between 0.25× and 4×." />}
            {valid && <p className="text-sm opacity-70">New length {fmtTime(buffer.duration / r!)}. Note: pitch rises/falls with speed (resampling) — this is not pitch-preserving time-stretch.</p>}
            <button type="button" className="btn-primary" disabled={!valid || busy} onClick={exportWav}>
              Download WAV at {rate}×
            </button>
          </>
        )}
      </div>
    </div>
  );
}
