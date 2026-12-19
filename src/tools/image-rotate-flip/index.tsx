import { useEffect, useRef, useState } from 'react';
import { FlipHorizontal2, FlipVertical2, RotateCcw, RotateCw } from 'lucide-react';
import { CanvasPreview, ImageUpload, Slider, useLoadedImage } from '../../components/imagetool';

export default function ImageRotateFlip() {
  const { data, error, load, loadSample } = useLoadedImage();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [angle, setAngle] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [bg, setBg] = useState<'transparent' | 'white' | 'black'>('transparent');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!data || !canvas) return;
    const rad = (angle * Math.PI) / 180;
    const cos = Math.abs(Math.cos(rad)), sin = Math.abs(Math.sin(rad));
    const w = Math.round(data.width * cos + data.height * sin);
    const h = Math.round(data.width * sin + data.height * cos);
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext('2d')!;
    if (bg !== 'transparent') { ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h); }
    ctx.translate(w / 2, h / 2);
    ctx.rotate(rad);
    ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
    ctx.drawImage(data.img, -data.width / 2, -data.height / 2);
  }, [data, angle, flipH, flipV, bg]);

  const norm = ((angle % 360) + 360) % 360;
  return (
    <div className="space-y-5">
      <ImageUpload data={data} error={error} load={load} loadSample={loadSample} />
      {data && (
        <>
          <div className="panel flex flex-wrap items-end gap-4">
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn-secondary" onClick={() => setAngle((a) => a - 90)}><RotateCcw className="h-4 w-4" /> Rotate −90°</button>
              <button type="button" className="btn-secondary" onClick={() => setAngle((a) => a + 90)}><RotateCw className="h-4 w-4" /> Rotate +90°</button>
              <button type="button" className="btn-secondary" aria-pressed={flipH} onClick={() => setFlipH(!flipH)}><FlipHorizontal2 className="h-4 w-4" /> Flip horizontal</button>
              <button type="button" className="btn-secondary" aria-pressed={flipV} onClick={() => setFlipV(!flipV)}><FlipVertical2 className="h-4 w-4" /> Flip vertical</button>
            </div>
            <Slider id="irf-angle" label="Custom angle" value={norm} min={0} max={359} unit="°" onChange={setAngle} />
            <div>
              <span className="label">Corner background</span>
              <div className="flex gap-2">
                {(['transparent', 'white', 'black'] as const).map((b) => (
                  <button key={b} type="button" aria-pressed={bg === b}
                    className={`chip capitalize ${bg === b ? 'chip-active' : ''}`} onClick={() => setBg(b)}>{b}</button>
                ))}
              </div>
            </div>
            <p className="w-full text-sm opacity-70" aria-live="polite">
              Rotation {norm}°{flipH ? ' · flipped horizontally' : ''}{flipV ? ' · flipped vertically' : ''} — output size updates automatically so nothing is cropped.
            </p>
          </div>
          <CanvasPreview canvasRef={canvasRef} fileName={data.file.name} suffix="rotated" transparent={bg === 'transparent'} />
        </>
      )}
    </div>
  );
}
