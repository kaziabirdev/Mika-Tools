import { useEffect, useRef } from 'react';

export function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export const fmtTime = (s: number) => {
  if (!Number.isFinite(s) || s < 0) return '0:00.0';
  const m = Math.floor(s / 60), sec = s - m * 60;
  return `${m}:${sec.toFixed(1).padStart(4, '0')}`;
};

/** Encode Float32 channels as 16-bit PCM WAV (exact, lossless). */
export function encodeWav(channels: Float32Array[], sampleRate: number): Blob {
  const nCh = channels.length, len = channels[0]?.length ?? 0;
  const buf = new ArrayBuffer(44 + len * nCh * 2);
  const v = new DataView(buf);
  const wstr = (off: number, s: string) => { for (let i = 0; i < s.length; i++) v.setUint8(off + i, s.charCodeAt(i)); };
  wstr(0, 'RIFF'); v.setUint32(4, 36 + len * nCh * 2, true); wstr(8, 'WAVE');
  wstr(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true);
  v.setUint16(22, nCh, true); v.setUint32(24, sampleRate, true);
  v.setUint32(28, sampleRate * nCh * 2, true); v.setUint16(32, nCh * 2, true);
  v.setUint16(34, 16, true); wstr(36, 'data'); v.setUint32(40, len * nCh * 2, true);
  let off = 44;
  for (let i = 0; i < len; i++) for (let c = 0; c < nCh; c++) {
    const x = Math.max(-1, Math.min(1, channels[c][i]));
    v.setInt16(off, x < 0 ? x * 0x8000 : x * 0x7fff, true); off += 2;
  }
  return new Blob([buf], { type: 'audio/wav' });
}

export function bufferToWav(buffer: AudioBuffer, startSec = 0, endSec = buffer.duration): Blob {
  const sr = buffer.sampleRate;
  const s = Math.max(0, Math.floor(startSec * sr)), e = Math.min(buffer.length, Math.ceil(endSec * sr));
  const channels: Float32Array[] = [];
  for (let c = 0; c < buffer.numberOfChannels; c++) channels.push(buffer.getChannelData(c).slice(s, e));
  return encodeWav(channels, sr);
}

export async function decodeAudioFile(file: File): Promise<AudioBuffer> {
  const AC: typeof AudioContext = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AC) throw new Error('Web Audio is not supported in this browser.');
  const ctx = new AC();
  try { return await ctx.decodeAudioData(await file.arrayBuffer()); }
  catch { throw new Error(`Could not decode "${file.name}". Try WAV, MP3, OGG, M4A or FLAC supported by your browser.`); }
  finally { void ctx.close().catch(() => {}); }
}

/** Render buffer at a playback rate (pitch shifts with speed) via OfflineAudioContext. */
export async function renderAtRate(buffer: AudioBuffer, rate: number): Promise<Blob> {
  const frames = Math.max(1, Math.ceil(buffer.length / rate));
  const off = new OfflineAudioContext(buffer.numberOfChannels, frames, buffer.sampleRate);
  const src = off.createBufferSource(); src.buffer = buffer; src.playbackRate.value = rate;
  src.connect(off.destination); src.start();
  const rendered = await off.startRendering();
  return bufferToWav(rendered);
}

export function Waveform({ buffer, startFrac = 0, endFrac = 1, height = 110 }: {
  buffer: AudioBuffer | null; startFrac?: number; endFrac?: number; height?: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current; if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth || 640;
    canvas.width = w * dpr; canvas.height = height * dpr;
    const g = canvas.getContext('2d'); if (!g) return;
    g.scale(dpr, dpr);
    const dark = document.documentElement.classList.contains('dark');
    g.fillStyle = dark ? '#171717' : '#f5f5f5'; g.fillRect(0, 0, w, height);
    if (!buffer) {
      g.fillStyle = dark ? '#a3a3a3' : '#737373'; g.font = '14px system-ui'; g.textAlign = 'center';
      g.fillText('Waveform will appear here', w / 2, height / 2);
      return;
    }
    const data = buffer.getChannelData(0);
    const cols = Math.floor(w);
    for (let x = 0; x < cols; x++) {
      const s = Math.floor((x / cols) * data.length), e = Math.max(s + 1, Math.floor(((x + 1) / cols) * data.length));
      let min = 1, max = -1;
      const step = Math.max(1, Math.floor((e - s) / 200));
      for (let i = s; i < e; i += step) { if (data[i] < min) min = data[i]; if (data[i] > max) max = data[i]; }
      const frac = x / cols;
      g.fillStyle = frac >= startFrac && frac <= endFrac ? '#8b5cf6' : (dark ? '#525252' : '#d4d4d4');
      const y1 = ((1 - max) / 2) * height, y2 = ((1 - min) / 2) * height;
      g.fillRect(x, y1, 1, Math.max(1, y2 - y1));
    }
  }, [buffer, startFrac, endFrac, height]);
  return <canvas ref={ref} style={{ width: '100%', height }} className="rounded-2xl border border-neutral-200 dark:border-neutral-800" aria-label="Audio waveform" />;
}

export const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
export function freqToNote(freq: number): { name: string; cents: number } {
  const midi = 69 + 12 * Math.log2(freq / 440);
  const rounded = Math.round(midi);
  return { name: `${NOTE_NAMES[((rounded % 12) + 12) % 12]}${Math.floor(rounded / 12) - 1}`, cents: Math.round((midi - rounded) * 100) };
}

/** Autocorrelation pitch estimate; returns -1 when no clear pitch. */
export function autoCorrelate(buf: Float32Array, sampleRate: number): number {
  let rms = 0;
  for (const x of buf) rms += x * x;
  rms = Math.sqrt(rms / buf.length);
  if (rms < 0.01) return -1;
  let r1 = 0, r2 = buf.length - 1;
  const th = 0.2;
  for (let i = 0; i < buf.length / 2; i++) if (Math.abs(buf[i]) < th) { r1 = i; break; }
  for (let i = 1; i < buf.length / 2; i++) if (Math.abs(buf[buf.length - i]) < th) { r2 = buf.length - i; break; }
  const b = buf.slice(r1, r2);
  const c = new Float32Array(b.length);
  for (let lag = 0; lag < b.length; lag++) {
    let sum = 0;
    for (let i = 0; i < b.length - lag; i++) sum += b[i] * b[i + lag];
    c[lag] = sum;
  }
  let d = 0;
  while (d < c.length - 1 && c[d] > c[d + 1]) d++;
  let maxVal = -1, maxPos = -1;
  for (let i = d; i < c.length; i++) if (c[i] > maxVal) { maxVal = c[i]; maxPos = i; }
  if (maxPos <= 0) return -1;
  // parabolic interpolation
  const x1 = c[maxPos - 1] ?? c[maxPos], x2 = c[maxPos], x3 = c[maxPos + 1] ?? c[maxPos];
  const a = (x1 + x3 - 2 * x2) / 2, bb = (x3 - x1) / 2;
  const shift = a ? -bb / (2 * a) : 0;
  return sampleRate / (maxPos + shift);
}

export function micErrorMessage(e: unknown): string {
  const name = (e as { name?: string })?.name ?? '';
  if (name === 'NotAllowedError') return 'Microphone permission was denied. Allow microphone access in your browser site settings, then try again.';
  if (name === 'NotFoundError' || name === 'OverconstrainedError') return 'No microphone was found on this device.';
  if (!navigator.mediaDevices?.getUserMedia) return 'Microphone capture (getUserMedia) is not supported in this browser or context. Use a modern browser over HTTPS.';
  return 'Could not access the microphone. Check permissions and that no other app is using it.';
}
