import { useEffect, useRef, useState } from 'react';
import { CanvasPreview, Slider, useLoadedImage } from '../../components/imagetool';
import { Dropzone } from '../../components/ui/primitives';
import { baseName } from '../../lib/utils';

export default function SvgToPngConverter() {
  const { data, error, load, loadSample } = useLoadedImage();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [scale, setScale] = useState(2);
  const [bg, setBg] = useState<'transparent' | 'white' | 'custom'>('transparent');
  const [bgColor, setBgColor] = useState('#ffffff');
  const [svgError, setSvgError] = useState('');

  const handle = (files: File[]) => {
    const f = files[0];
    if (!f) return;
    if (f.type !== 'image/svg+xml' && !f.name.toLowerCase().endsWith('.svg')) {
      setSvgError('Please choose an SVG file (.svg).');
      return;
    }
    setSvgError('');
    load([new File([f], f.name, { type: 'image/svg+xml' })]);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!data || !canvas) return;
    const w = Math.min(8192, Math.round(data.width * scale));
    const h = Math.min(8192, Math.round(data.height * scale));
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext('2d')!;
    if (bg === 'white') { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h); }
    if (bg === 'custom') { ctx.fillStyle = bgColor; ctx.fillRect(0, 0, w, h); }
    ctx.drawImage(data.img, 0, 0, w, h);
  }, [data, scale, bg, bgColor]);

  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <Dropzone accept=".svg,image/svg+xml" compact={!!data} onFiles={handle}
          hint="Drop an SVG file. It is rasterized locally — nothing is uploaded." />
        <button type="button" className="btn-secondary" onClick={loadSample}>Load sample image</button>
        {(svgError || error) && <p className="text-sm text-red-600 dark:text-red-400">{svgError || error}</p>}
        {data && <p className="text-sm opacity-70">{data.file.name} · intrinsic size {data.width} × {data.height} px</p>}
      </div>
      {data && (
        <>
          <div className="panel flex flex-wrap items-end gap-4">
            <Slider id="svg-scale" label="Scale" value={scale} min={1} max={8} unit="×" onChange={setScale} />
            <div>
              <span className="label">Background</span>
              <div className="flex gap-2">
                {(['transparent', 'white', 'custom'] as const).map((b) => (
                  <button key={b} type="button" aria-pressed={bg === b}
                    className={`chip capitalize ${bg === b ? 'chip-active' : ''}`} onClick={() => setBg(b)}>{b}</button>
                ))}
              </div>
            </div>
            {bg === 'custom' && (
              <div>
                <label className="label" htmlFor="svg-bg">Background color</label>
                <input id="svg-bg" type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} />
              </div>
            )}
            <p className="w-full text-sm opacity-70" aria-live="polite">
              Output: {Math.min(8192, Math.round(data.width * scale))} × {Math.min(8192, Math.round(data.height * scale))} px
              {' '}({baseName(data.file.name)}.png by default; JPEG/WebP also available below)
            </p>
          </div>
          <CanvasPreview canvasRef={canvasRef} fileName={data.file.name} suffix={`${scale}x`} transparent={bg === 'transparent'} />
        </>
      )}
    </div>
  );
}
