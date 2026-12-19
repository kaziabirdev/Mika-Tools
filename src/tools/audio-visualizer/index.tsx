import { useEffect, useRef, useState } from 'react';
import { CalcError } from '../../components/calc';
import { decodeAudioFile, fmtTime, Waveform } from '../../components/audiotool';
import { Dropzone } from '../../components/ui/primitives';

export default function AudioVisualizer() {
  const [buffer, setBuffer] = useState<AudioBuffer | null>(null);
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [peak, setPeak] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef(0);
  const graphRef = useRef<{ ctx: AudioContext; analyser: AnalyserNode } | null>(null);

  useEffect(() => () => { cancelAnimationFrame(rafRef.current); if (url) URL.revokeObjectURL(url); }, [url]);

  const load = async (files: File[]) => {
    setError(null);
    try {
      const buf = await decodeAudioFile(files[0]);
      setBuffer(buf); setName(files[0].name);
      let p = 0; const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i += 10) p = Math.max(p, Math.abs(d[i]));
      setPeak(p);
      setUrl(URL.createObjectURL(files[0]));
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not decode that file.'); }
  };

  const draw = () => {
    const audio = audioRef.current, canvas = canvasRef.current;
    if (!audio || !canvas) return;
    if (!graphRef.current) {
      const ctx = new AudioContext();
      const analyser = ctx.createAnalyser(); analyser.fftSize = 256;
      ctx.createMediaElementSource(audio).connect(analyser);
      analyser.connect(ctx.destination);
      graphRef.current = { ctx, analyser };
    }
    void graphRef.current.ctx.resume();
    const { analyser } = graphRef.current;
    const data = new Uint8Array(analyser.frequencyBinCount);
    const g = canvas.getContext('2d'); if (!g) return;
    const loop = () => {
      analyser.getByteFrequencyData(data);
      const w = canvas.width, h = canvas.height;
      g.fillStyle = '#111827'; g.fillRect(0, 0, w, h);
      const bars = 64, bw = w / bars;
      for (let i = 0; i < bars; i++) {
        const v = data[Math.floor(Math.pow(i / bars, 1.6) * data.length)] / 255;
        const bh = Math.max(2, v * h);
        const grad = g.createLinearGradient(0, h - bh, 0, h);
        grad.addColorStop(0, '#ec4899'); grad.addColorStop(1, '#8b5cf6');
        g.fillStyle = grad;
        g.fillRect(i * bw + 1, h - bh, bw - 2, bh);
      }
      rafRef.current = requestAnimationFrame(loop);
    };
    cancelAnimationFrame(rafRef.current); loop();
  };

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <Dropzone accept="audio/*" onFiles={load} hint="Played and analysed locally — nothing is uploaded." />
        <CalcError message={error} />
        {buffer && (
          <>
            <p className="text-sm"><strong>{name}</strong> · {fmtTime(buffer.duration)} · {buffer.sampleRate} Hz · peak {peak > 0 ? (20 * Math.log10(peak)).toFixed(1) : '-∞'} dBFS</p>
            <Waveform buffer={buffer} />
            <canvas ref={canvasRef} width={960} height={220} className="w-full rounded-2xl" aria-label="Live frequency spectrum" />
            <audio ref={audioRef} controls src={url} onPlay={draw} className="w-full" aria-label="Audio player" />
            <p className="text-xs opacity-60">Press play to see the live frequency spectrum (log-spaced bars).</p>
          </>
        )}
      </div>
    </div>
  );
}
