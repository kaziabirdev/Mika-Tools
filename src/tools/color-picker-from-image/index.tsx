import { useEffect, useRef, useState } from 'react';
import { Pipette, Trash2 } from 'lucide-react';
import { CopyButton } from '../../components/ui/primitives';
import { ImageUpload, makeCanvas, rgbToHex, rgbToHsl, useLoadedImage } from '../../components/imagetool';

interface Picked { hex: string; rgb: string; hsl: string }

export default function ColorPickerFromImage() {
  const { data, error, load, loadSample } = useLoadedImage();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fullRef = useRef<HTMLCanvasElement | null>(null);
  const [hover, setHover] = useState<Picked | null>(null);
  const [picked, setPicked] = useState<Picked[]>([]);

  useEffect(() => {
    if (!data) return;
    const [c, ctx] = makeCanvas(data.width, data.height);
    ctx.drawImage(data.img, 0, 0);
    fullRef.current = c;
    const view = canvasRef.current;
    if (view) {
      const scale = Math.min(1, 900 / data.width);
      view.width = Math.round(data.width * scale);
      view.height = Math.round(data.height * scale);
      view.getContext('2d')!.drawImage(data.img, 0, 0, view.width, view.height);
    }
    setPicked([]); setHover(null);
  }, [data]);

  const sample = (e: React.MouseEvent<HTMLCanvasElement>): Picked | null => {
    const view = canvasRef.current, full = fullRef.current;
    if (!view || !full || !data) return null;
    const rect = view.getBoundingClientRect();
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * data.width);
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * data.height);
    if (x < 0 || y < 0 || x >= data.width || y >= data.height) return null;
    const [r, g, b] = full.getContext('2d', { willReadFrequently: true })!.getImageData(x, y, 1, 1).data;
    const [h, s, l] = rgbToHsl(r, g, b);
    return { hex: rgbToHex(r, g, b), rgb: `rgb(${r}, ${g}, ${b})`, hsl: `hsl(${h}, ${s}%, ${l}%)` };
  };

  const eyeDropper = async () => {
    const ED = (window as unknown as { EyeDropper?: new () => { open: () => Promise<{ sRGBHex: string }> } }).EyeDropper;
    if (!ED) return;
    try {
      const { sRGBHex } = await new ED().open();
      const n = parseInt(sRGBHex.slice(1), 16);
      const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
      const [h, s, l] = rgbToHsl(r, g, b);
      setPicked((p) => [{ hex: sRGBHex.toUpperCase(), rgb: `rgb(${r}, ${g}, ${b})`, hsl: `hsl(${h}, ${s}%, ${l}%)` }, ...p]);
    } catch { /* user cancelled */ }
  };
  const hasEyeDropper = typeof window !== 'undefined' && 'EyeDropper' in window;

  return (
    <div className="space-y-5">
      <ImageUpload data={data} error={error} load={load} loadSample={loadSample} />
      {data && (
        <div className="panel space-y-4">
          <p className="text-sm opacity-70">Move over the image to preview a pixel color, click to save it to your palette.</p>
          <div className="flex justify-center overflow-hidden rounded-xl bg-neutral-100 dark:bg-neutral-800">
            <canvas ref={canvasRef} aria-label="Image — click to pick a color" className="h-auto max-h-[520px] w-auto max-w-full cursor-crosshair"
              onMouseMove={(e) => setHover(sample(e))}
              onMouseLeave={() => setHover(null)}
              onClick={(e) => { const p = sample(e); if (p) setPicked((prev) => [p, ...prev.filter((x) => x.hex !== p.hex)]); }} />
          </div>
          <div className="flex flex-wrap items-center gap-4" aria-live="polite">
            {hover ? (
              <>
                <span className="h-10 w-10 rounded-lg border border-neutral-300 dark:border-neutral-700" style={{ background: hover.hex }} />
                <span className="font-mono text-sm">{hover.hex} · {hover.rgb} · {hover.hsl}</span>
              </>
            ) : <span className="text-sm opacity-60">No pixel selected yet</span>}
            {hasEyeDropper && (
              <button type="button" className="btn-secondary" onClick={eyeDropper}><Pipette className="h-4 w-4" /> Pick anywhere on screen</button>
            )}
          </div>
          {picked.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">Picked colors ({picked.length})</h3>
                <button type="button" className="btn-secondary !px-3 !py-1.5" onClick={() => setPicked([])}><Trash2 className="h-4 w-4" /> Clear</button>
              </div>
              <ul className="grid gap-2 sm:grid-cols-2">
                {picked.map((p) => (
                  <li key={p.hex} className="flex items-center gap-3 rounded-xl border border-neutral-200 p-2.5 dark:border-neutral-800">
                    <span className="h-9 w-9 shrink-0 rounded-lg border border-neutral-300 dark:border-neutral-700" style={{ background: p.hex }} />
                    <span className="min-w-0 flex-1 font-mono text-xs">{p.hex}<br />{p.rgb}<br />{p.hsl}</span>
                    <CopyButton text={p.hex} label="Copy HEX" />
                  </li>
                ))}
              </ul>
              <CopyButton text={picked.map((p) => p.hex).join(', ')} label="Copy palette" />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
