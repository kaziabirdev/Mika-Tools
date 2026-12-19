import { useEffect, useRef, useState, type ReactNode } from 'react';
import { DownloadButton, useToast } from './ui/primitives';
import { downloadBlob } from '../lib/utils';

/* Shared primitives for social/mockup canvas tools (Batch 8).
   Every tool draws on a real <canvas> at the platform's exact pixel size,
   so the downloaded PNG matches the preview 1:1. */

export interface Gradient { name: string; from: string; to: string; angle: number }
export const GRADIENTS: Gradient[] = [
  { name: 'Sunset', from: '#ff0080', to: '#7928ca', angle: 45 },
  { name: 'Ocean', from: '#007cf0', to: '#00dfd8', angle: 45 },
  { name: 'Forest', from: '#11998e', to: '#38ef7d', angle: 45 },
  { name: 'Ember', from: '#f83600', to: '#f9d423', angle: 45 },
  { name: 'Midnight', from: '#0f2027', to: '#2c5364', angle: 45 },
  { name: 'Grape', from: '#654ea3', to: '#eaafc8', angle: 45 },
  { name: 'Slate', from: '#232526', to: '#414345', angle: 45 },
  { name: 'Peach', from: '#ff9a9e', to: '#fecfef', angle: 45 },
];

export const FONT_STACKS = {
  sans: 'Inter, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
  serif: 'Georgia, "Times New Roman", serif',
  mono: 'ui-monospace, "SF Mono", Menlo, Consolas, monospace',
  display: '"Arial Black", Inter, system-ui, sans-serif',
} as const;
export type FontKey = keyof typeof FONT_STACKS;

export function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  for (const para of text.split('\n')) {
    const words = para.split(/\s+/).filter(Boolean);
    if (!words.length) { lines.push(''); continue; }
    let line = words[0];
    for (const word of words.slice(1)) {
      if (ctx.measureText(`${line} ${word}`).width <= maxWidth) line += ` ${word}`;
      else { lines.push(line); line = word; }
    }
    lines.push(line);
  }
  return lines;
}

export function fillGradient(ctx: CanvasRenderingContext2D, w: number, h: number, g: Gradient) {
  const rad = (g.angle * Math.PI) / 180;
  const x = Math.cos(rad) * w, y = Math.sin(rad) * h;
  const grad = ctx.createLinearGradient(0, 0, x, y);
  grad.addColorStop(0, g.from);
  grad.addColorStop(1, g.to);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
}

/** Draw image covering the whole canvas (center-crop), optional dark overlay 0..1. */
export function drawCover(ctx: CanvasRenderingContext2D, img: HTMLImageElement, w: number, h: number, overlay = 0) {
  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const dw = img.naturalWidth * scale, dh = img.naturalHeight * scale;
  ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
  if (overlay > 0) { ctx.fillStyle = `rgba(0,0,0,${overlay})`; ctx.fillRect(0, 0, w, h); }
}

export function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Background image state: file -> HTMLImageElement (local only, object URL). */
export function useBgImage() {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [name, setName] = useState('');
  const load = (file: File | undefined) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => { setImg(image); setName(file.name); };
    image.src = url;
  };
  const clear = () => { setImg(null); setName(''); };
  return { img, name, load, clear };
}

export function TextField({ label, value, onChange, placeholder }: {
  label: string; value: string; onChange: (v: string) => void; placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <input aria-label={label} className="input w-full" value={value} placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

export function AreaField({ label, value, onChange, rows = 3, placeholder }: {
  label: string; value: string; onChange: (v: string) => void; rows?: number; placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <textarea aria-label={label} className="input w-full" rows={rows} value={value} placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

export function ColorField({ label, value, onChange }: {
  label: string; value: string; onChange: (v: string) => void;
}) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <span className="flex items-center gap-2">
        <input type="color" aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}
          className="h-10 w-14 shrink-0 cursor-pointer rounded-lg border border-neutral-300 bg-transparent dark:border-neutral-700" />
        <input aria-label={`${label} hex`} className="input w-full font-mono" value={value}
          onChange={(e) => { if (/^#[0-9a-fA-F]{0,6}$/.test(e.target.value)) onChange(e.target.value); }} />
      </span>
    </label>
  );
}

export function RangeField({ label, value, onChange, min, max, suffix = '' }: {
  label: string; value: number; onChange: (v: number) => void; min: number; max: number; suffix?: string;
}) {
  return (
    <label className="block">
      <span className="label">{label}: {value}{suffix}</span>
      <input type="range" aria-label={label} min={min} max={max} value={value}
        onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-pink-600" />
    </label>
  );
}

export function GradientPicker({ value, onChange }: { value: Gradient; onChange: (g: Gradient) => void }) {
  return (
    <div>
      <span className="label">Background gradient</span>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Background gradient">
        {GRADIENTS.map((g) => (
          <button key={g.name} type="button" role="radio" aria-checked={value.name === g.name} title={g.name}
            aria-label={g.name} onClick={() => onChange(g)}
            className={`h-9 w-12 rounded-lg border-2 ${value.name === g.name ? 'border-pink-600' : 'border-transparent'}`}
            style={{ background: `linear-gradient(45deg, ${g.from}, ${g.to})` }} />
        ))}
      </div>
    </div>
  );
}

export function ImageField({ label, name, onFile, onClear }: {
  label: string; name: string; onFile: (f: File | undefined) => void; onClear: () => void;
}) {
  return (
    <div>
      <span className="label">{label}</span>
      <div className="flex flex-wrap items-center gap-2">
        <label className="btn-secondary cursor-pointer">
          {name ? 'Change image' : 'Upload image'}
          <input type="file" accept="image/*" className="hidden" aria-label={label}
            onChange={(e) => onFile(e.target.files?.[0])} />
        </label>
        {name && (
          <>
            <span className="max-w-[180px] truncate text-sm opacity-70">{name}</span>
            <button type="button" className="chip" onClick={onClear}>Remove</button>
          </>
        )}
      </div>
    </div>
  );
}

/**
 * Canvas preview + controls layout. `draw` runs whenever `deps` change;
 * download exports the exact canvas pixels as PNG.
 */
export function CanvasTool({ width, height, filename, draw, deps, controls, note }: {
  width: number; height: number; filename: string;
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
  deps: unknown[]; controls: ReactNode; note?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const toast = useToast();
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) draw(ctx, width, height);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  const download = () => {
    ref.current?.toBlob((blob) => {
      if (blob) { downloadBlob(blob, filename); toast(`PNG downloaded (${width}×${height})`); }
    }, 'image/png');
  };
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="panel h-fit space-y-4">{controls}</div>
      <div className="space-y-3">
        <div className="overflow-hidden rounded-2xl border border-neutral-200 shadow-sm dark:border-neutral-800">
          <canvas ref={ref} width={width} height={height} className="block h-auto w-full"
            role="img" aria-label={`Preview ${width} by ${height} pixels`} />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <DownloadButton onClick={download} label={`Download PNG (${width}×${height})`} />
          {note && <span className="text-sm opacity-70">{note}</span>}
        </div>
      </div>
    </div>
  );
}
