import { useEffect, useRef, useState } from 'react';
import { CanvasPreview, ImageUpload, Slider, useLoadedImage } from '../../components/imagetool';

export default function ImageBorderAdder() {
  const { data, error, load, loadSample } = useLoadedImage();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [width, setWidth] = useState(24);
  const [color, setColor] = useState('#111111');
  const [radius, setRadius] = useState(0);
  const [style, setStyle] = useState<'solid' | 'gradient' | 'polaroid'>('solid');
  const [color2, setColor2] = useState('#7c3aed');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!data || !canvas) return;
    const bottom = style === 'polaroid' ? width * 4 : width;
    const w = data.width + width * 2;
    const h = data.height + width + bottom;
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext('2d')!;
    ctx.beginPath();
    ctx.roundRect(0, 0, w, h, Math.min(radius, Math.min(w, h) / 2));
    ctx.clip();
    if (style === 'gradient') {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, color); g.addColorStop(1, color2);
      ctx.fillStyle = g;
    } else ctx.fillStyle = style === 'polaroid' ? '#ffffff' : color;
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(data.img, width, width);
  }, [data, width, color, color2, radius, style]);

  return (
    <div className="space-y-5">
      <ImageUpload data={data} error={error} load={load} loadSample={loadSample} />
      {data && (
        <>
          <div className="panel space-y-4">
            <div>
              <span className="label">Border style</span>
              <div className="flex flex-wrap gap-2">
                {(['solid', 'gradient', 'polaroid'] as const).map((s) => (
                  <button key={s} type="button" aria-pressed={style === s}
                    className={`chip capitalize ${style === s ? 'chip-active' : ''}`} onClick={() => setStyle(s)}>{s}</button>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap items-end gap-4">
              <Slider id="ib-width" label="Border width" value={width} min={0} max={200} unit="px" onChange={setWidth} />
              <Slider id="ib-radius" label="Outer corner radius" value={radius} min={0} max={120} unit="px" onChange={setRadius} />
              {style !== 'polaroid' && (
                <div>
                  <label className="label" htmlFor="ib-color">{style === 'gradient' ? 'Gradient start' : 'Border color'}</label>
                  <input id="ib-color" type="color" value={color} onChange={(e) => setColor(e.target.value)} />
                </div>
              )}
              {style === 'gradient' && (
                <div>
                  <label className="label" htmlFor="ib-color2">Gradient end</label>
                  <input id="ib-color2" type="color" value={color2} onChange={(e) => setColor2(e.target.value)} />
                </div>
              )}
            </div>
            <p className="text-sm opacity-70" aria-live="polite">
              Output: {data.width + width * 2} × {data.height + width + (style === 'polaroid' ? width * 4 : width)} px
            </p>
          </div>
          <CanvasPreview canvasRef={canvasRef} fileName={data.file.name} suffix="bordered" transparent={radius > 0} />
        </>
      )}
    </div>
  );
}
