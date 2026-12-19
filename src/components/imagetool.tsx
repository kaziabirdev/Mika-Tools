import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { DownloadButton, Dropzone, useToast } from './ui/primitives';
import { baseName, canvasToBlob, downloadBlob, loadImage } from '../lib/utils';

export interface LoadedImage {
  file: File;
  img: HTMLImageElement;
  width: number;
  height: number;
}

/** Generate a colorful sample image (gradient + shapes) as a File. */
export async function sampleImageFile(name = 'sample.png', w = 800, h = 600): Promise<File> {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#ff0080'); g.addColorStop(0.5, '#7928ca'); g.addColorStop(1, '#0070f3');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#ffd60a';
  ctx.beginPath(); ctx.arc(w * 0.72, h * 0.3, Math.min(w, h) * 0.16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.moveTo(0, h); ctx.lineTo(w * 0.35, h * 0.45); ctx.lineTo(w * 0.6, h); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.moveTo(w * 0.4, h); ctx.lineTo(w * 0.75, h * 0.55); ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold ${Math.round(h * 0.09)}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('Mika Tools', w / 2, h * 0.88);
  const blob = await canvasToBlob(c, 'image/png');
  return new File([blob], name, { type: 'image/png' });
}

export function useLoadedImage() {
  const [data, setData] = useState<LoadedImage | null>(null);
  const [error, setError] = useState('');
  const toast = useToast();

  const load = useCallback(async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { setError('That file is not an image.'); return; }
    try {
      const img = await loadImage(file);
      if (!img.naturalWidth || !img.naturalHeight) throw new Error('Image has no readable dimensions.');
      setData({ file, img, width: img.naturalWidth, height: img.naturalHeight });
      setError('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not read that image.');
    }
  }, []);

  const loadSample = useCallback(async () => {
    try { await load([await sampleImageFile()]); toast('Sample image loaded'); }
    catch { setError('Could not generate a sample image.'); }
  }, [load, toast]);

  const clear = useCallback(() => { setData(null); setError(''); }, []);
  return { data, error, load, loadSample, clear };
}

export function ImageUpload({ data, error, load, loadSample, hint }: {
  data: LoadedImage | null; error: string;
  load: (f: File[]) => void; loadSample: () => void; hint?: string;
}) {
  return (
    <div className="space-y-3">
      <Dropzone accept="image/*" compact={!!data} onFiles={load}
        hint={hint ?? 'Drop an image (JPEG, PNG, WebP, GIF, BMP, SVG…). Processed locally — nothing is uploaded.'} />
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className="btn-secondary" onClick={loadSample}>Load sample image</button>
        {data && <span className="text-sm opacity-70">{data.file.name} · {data.width} × {data.height} px</span>}
      </div>
      {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
}

export type OutFormat = 'image/png' | 'image/jpeg' | 'image/webp';
export const OUT_FORMATS: { value: OutFormat; label: string; ext: string }[] = [
  { value: 'image/png', label: 'PNG', ext: 'png' },
  { value: 'image/jpeg', label: 'JPEG', ext: 'jpg' },
  { value: 'image/webp', label: 'WebP', ext: 'webp' },
];

export function FormatChips({ format, setFormat }: { format: OutFormat; setFormat: (f: OutFormat) => void }) {
  return (
    <div>
      <span className="label">Download format</span>
      <div className="flex flex-wrap gap-2">
        {OUT_FORMATS.map((f) => (
          <button key={f.value} type="button" aria-pressed={format === f.value}
            className={`chip ${format === f.value ? 'chip-active' : ''}`} onClick={() => setFormat(f.value)}>
            {f.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export async function downloadCanvas(canvas: HTMLCanvasElement, nameBase: string, format: OutFormat, quality = 0.92) {
  let src = canvas;
  if (format === 'image/jpeg') {
    src = document.createElement('canvas');
    src.width = canvas.width; src.height = canvas.height;
    const ctx = src.getContext('2d')!;
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, src.width, src.height);
    ctx.drawImage(canvas, 0, 0);
  }
  const blob = await canvasToBlob(src, format, format === 'image/png' ? undefined : quality);
  const ext = OUT_FORMATS.find((f) => f.value === format)?.ext ?? 'png';
  downloadBlob(blob, `${nameBase}.${ext}`);
  return blob;
}

/** Canvas preview + format chips + download, driven by a draw callback. */
export function CanvasPreview({ canvasRef, fileName, suffix, transparent = false }: {
  canvasRef: { current: HTMLCanvasElement | null };
  fileName: string; suffix: string; transparent?: boolean;
}) {
  const [format, setFormat] = useState<OutFormat>('image/png');
  const toast = useToast();
  return (
    <div className="panel space-y-4">
      <div className={`flex justify-center overflow-hidden rounded-xl ${transparent ? 'checkerboard' : 'bg-neutral-100 dark:bg-neutral-800'}`}>
        <canvas ref={canvasRef} aria-label="Result preview" className="h-auto max-h-[520px] w-auto max-w-full" />
      </div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <FormatChips format={format} setFormat={setFormat} />
        <DownloadButton label="Download image" onClick={async () => {
          if (!canvasRef.current) return;
          try {
            await downloadCanvas(canvasRef.current, `${baseName(fileName)}-${suffix}`, format);
            toast('Download started');
          } catch { toast('Download failed in this browser'); }
        }} />
      </div>
      {transparent && format === 'image/jpeg' && (
        <p className="text-sm opacity-60">JPEG has no transparency — transparent areas become white. Use PNG or WebP to keep them.</p>
      )}
    </div>
  );
}

export function Slider({ id, label, value, min, max, step = 1, unit = '', onChange }: {
  id: string; label: string; value: number; min: number; max: number; step?: number; unit?: string;
  onChange: (v: number) => void;
}) {
  return (
    <div className="min-w-44 flex-1">
      <label className="label" htmlFor={id}>{label} — {value}{unit}</label>
      <input id={id} type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(Number(e.target.value))} className="w-full" />
    </div>
  );
}

export function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h));
  return [c, c.getContext('2d', { willReadFrequently: true })!];
}

export function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('').toUpperCase();
}

export function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, Math.round(l * 100)];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
  else if (max === g) h = ((b - r) / d + 2) * 60;
  else h = ((r - g) / d + 4) * 60;
  return [Math.round(h), Math.round(s * 100), Math.round(l * 100)];
}

export function useCanvasRef() {
  return useRef<HTMLCanvasElement>(null);
}

/** Shared shell for Batch 13 pixel-effect tools: upload + controls + canvas. */
export function PixelTool({ suffix, note, draw, children, transparent = false }: {
  suffix: string;
  note?: string;
  transparent?: boolean;
  draw: (canvas: HTMLCanvasElement, img: HTMLImageElement) => void;
  children: ReactNode;
}) {
  const { data, error, load, loadSample } = useLoadedImage();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // Redraw whenever the image or any control (captured by draw identity) changes.
  const drawRef = useRef(draw);
  drawRef.current = draw;
  const [, setTick] = useState(0);
  useEffect(() => { setTick((t) => t + 1); }, [draw]);
  useEffect(() => {
    if (data && canvasRef.current) drawRef.current(canvasRef.current, data.img);
  });
  return (
    <div className="space-y-5">
      <ImageUpload data={data} error={error} load={load} loadSample={loadSample} />
      <div className="panel space-y-4">
        {children}
        {note && <p className="text-sm opacity-60">{note}</p>}
      </div>
      {data && <CanvasPreview canvasRef={canvasRef} fileName={data.file.name} suffix={suffix} transparent={transparent} />}
    </div>
  );
}

/** Draw img to canvas at natural size and return its pixels for editing. */
export function pixelsOf(canvas: HTMLCanvasElement, img: HTMLImageElement) {
  canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0);
  return { ctx, imageData: ctx.getImageData(0, 0, canvas.width, canvas.height) };
}

export function hexRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
