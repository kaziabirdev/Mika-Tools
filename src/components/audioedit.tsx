import { useState } from 'react';
import { CalcError } from './calc';
import { decodeAudioFile, fmtTime, Waveform } from './audiotool';
import { Dropzone } from './ui/primitives';

export interface LoadedAudio { buffer: AudioBuffer; name: string }

export function peakOf(buffer: AudioBuffer): number {
  let peak = 0;
  for (let c = 0; c < buffer.numberOfChannels; c++) {
    const d = buffer.getChannelData(c);
    for (let i = 0; i < d.length; i++) { const a = Math.abs(d[i]); if (a > peak) peak = a; }
  }
  return peak;
}
export const toDb = (linear: number) => linear <= 0 ? -Infinity : 20 * Math.log10(linear);
export const fmtDb = (db: number) => !Number.isFinite(db) ? '-∞ dB' : `${db.toFixed(1)} dB`;

/** Single-file audio loader with waveform, shared by volume/fade tools. */
export function useAudioFile() {
  const [audio, setAudio] = useState<LoadedAudio | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const load = async (files: File[]) => {
    setBusy(true); setError(null);
    try { setAudio({ buffer: await decodeAudioFile(files[0]), name: files[0].name }); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not decode that file.'); setAudio(null); }
    finally { setBusy(false); }
  };
  const ui = (
    <>
      <Dropzone accept="audio/*" onFiles={load} hint="WAV, MP3, OGG, M4A… decoded locally, never uploaded." />
      <CalcError message={error} />
      {busy && <p className="text-sm opacity-70">Decoding audio…</p>}
      {audio && (
        <>
          <p className="text-sm"><strong>{audio.name}</strong> · {fmtTime(audio.buffer.duration)} · {audio.buffer.sampleRate} Hz · {audio.buffer.numberOfChannels} channel{audio.buffer.numberOfChannels > 1 ? 's' : ''} · peak {fmtDb(toDb(peakOf(audio.buffer)))}</p>
          <Waveform buffer={audio.buffer} />
        </>
      )}
    </>
  );
  return { audio, ui };
}

/** Apply a per-sample gain function and return channels ready for encodeWav. */
export function transformChannels(buffer: AudioBuffer, gainAt: (t: number) => number): Float32Array[] {
  const out: Float32Array[] = [];
  for (let c = 0; c < buffer.numberOfChannels; c++) {
    const src = buffer.getChannelData(c);
    const dst = new Float32Array(src.length);
    for (let i = 0; i < src.length; i++) dst[i] = src[i] * gainAt(i / buffer.sampleRate);
    out.push(dst);
  }
  return out;
}
