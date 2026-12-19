import { useEffect, useMemo, useRef, useState } from 'react';
import { Chips } from '../../components/texttool';
import { Dropzone, DownloadButton } from '../../components/ui/primitives';
import { downloadBlob } from '../../components/audiotool';

// Simulation matrices (Machado et al. style approximations, severity 1.0)
const MATRICES: Record<string, number[]> = {
  protanopia: [0.567, 0.433, 0, 0.558, 0.442, 0, 0, 0.242, 0.758],
  deuteranopia: [0.625, 0.375, 0, 0.7, 0.3, 0, 0, 0.3, 0.7],
  tritanopia: [0.95, 0.05, 0, 0, 0.433, 0.567, 0, 0.475, 0.525],
  achromatopsia: [0.299, 0.587, 0.114, 0.299, 0.587, 0.114, 0.299, 0.587, 0.114],
};
type Kind = keyof typeof MATRICES;

const hexToRgb = (h: string): [number, number, number] | null => {
  const m = /^#?([0-9a-f]{6})$/i.exec(h.trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const rgbToHex = (r: number, g: number, b: number) =>
  '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
export function simulate(hex: string, kind: Kind): string {
  const rgb = hexToRgb(hex); if (!rgb) return hex;
  const m = MATRICES[kind];
  return rgbToHex(
    m[0] * rgb[0] + m[1] * rgb[1] + m[2] * rgb[2],
    m[3] * rgb[0] + m[4] * rgb[1] + m[5] * rgb[2],
    m[6] * rgb[0] + m[7] * rgb[1] + m[8] * rgb[2]);
}

export default function ColorBlindness() {
  const [kind, setKind] = useState<Kind>('deuteranopia');
  const [palette, setPalette] = useState('#e53935, #43a047, #1e88e5, #fdd835, #8e24aa, #fb8c00');
  const [imgName, setImgName] = useState('');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const colors = useMemo(() => palette.split(/[\s,]+/).map((s) => s.trim()).filter((s) => hexToRgb(s)), [palette]);

  const draw = () => {
    const img = imgRef.current, canvas = canvasRef.current;
    if (!img || !canvas) return;
    const scale = Math.min(1, 900 / img.naturalWidth);
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    const g = canvas.getContext('2d'); if (!g) return;
    g.drawImage(img, 0, 0, canvas.width, canvas.height);
    const data = g.getImageData(0, 0, canvas.width, canvas.height);
    const m = MATRICES[kind];
    for (let i = 0; i < data.data.length; i += 4) {
      const r = data.data[i], gg = data.data[i + 1], b = data.data[i + 2];
      data.data[i] = m[0] * r + m[1] * gg + m[2] * b;
      data.data[i + 1] = m[3] * r + m[4] * gg + m[5] * b;
      data.data[i + 2] = m[6] * r + m[7] * gg + m[8] * b;
    }
    g.putImageData(data, 0, 0);
  };
  useEffect(draw, [kind]);

  const load = (files: File[]) => {
    const url = URL.createObjectURL(files[0]);
    const img = new Image();
    img.onload = () => { imgRef.current = img; setImgName(files[0].name); draw(); };
    img.src = url;
  };

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <Chips label="Vision type" value={kind} onChange={setKind} options={[
          { id: 'protanopia', label: 'Protanopia (no red)' },
          { id: 'deuteranopia', label: 'Deuteranopia (no green)' },
          { id: 'tritanopia', label: 'Tritanopia (no blue)' },
          { id: 'achromatopsia', label: 'Achromatopsia (no colour)' },
        ]} />
        <p className="text-sm opacity-70">Simulation uses standard colour-vision matrices (severity 1.0) — a close approximation for design checking, not a medical model of any individual.</p>
        <label className="block">
          <span className="label">Palette (hex colours, comma separated)</span>
          <input aria-label="Palette" className="input w-full font-mono" value={palette} onChange={(e) => setPalette(e.target.value)} />
        </label>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {colors.map((c, i) => (
            <div key={i} className="overflow-hidden rounded-xl border border-neutral-200 dark:border-neutral-800">
              <div className="flex h-16"><div className="flex-1" style={{ background: c }} /><div className="flex-1" style={{ background: simulate(c, kind) }} /></div>
              <p className="px-3 py-2 font-mono text-xs">{c} → {simulate(c, kind)}</p>
            </div>
          ))}
        </div>
        {colors.length === 0 && <p className="text-sm text-red-600">Enter at least one 6-digit hex colour, e.g. #e53935.</p>}
      </div>
      <div className="panel space-y-4">
        <Dropzone accept="image/*" onFiles={load} hint="Simulate a whole image — processed locally." compact />
        {imgName && <p className="text-sm"><strong>{imgName}</strong> simulated as {kind}:</p>}
        <canvas ref={canvasRef} className="max-w-full rounded-2xl border border-neutral-200 dark:border-neutral-800" aria-label="Simulated image" />
        {imgName && (
          <DownloadButton label="Download simulated PNG" onClick={() =>
            canvasRef.current?.toBlob((b) => b && downloadBlob(b, imgName.replace(/\.[^.]+$/, '') + `-${kind}.png`), 'image/png')} />
        )}
      </div>
    </div>
  );
}
