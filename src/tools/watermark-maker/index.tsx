import { useEffect, useRef, useState } from 'react';
import { CanvasPreview, ImageUpload, Slider, useLoadedImage } from '../../components/imagetool';

const POSITIONS = ['top-left', 'top-center', 'top-right', 'center', 'bottom-left', 'bottom-center', 'bottom-right'] as const;
type Pos = (typeof POSITIONS)[number];

export default function WatermarkMaker() {
  const { data, error, load, loadSample } = useLoadedImage();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [text, setText] = useState('© Mika Tools');
  const [pos, setPos] = useState<Pos>('bottom-right');
  const [opacity, setOpacity] = useState(60);
  const [size, setSize] = useState(5); // % of width
  const [color, setColor] = useState('#ffffff');
  const [tile, setTile] = useState(false);
  const [angle, setAngle] = useState(-30);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!data || !canvas) return;
    canvas.width = data.width; canvas.height = data.height;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(data.img, 0, 0);
    const label = text.trim();
    if (!label) return;
    const fontPx = Math.max(10, (data.width * size) / 100);
    ctx.font = `bold ${fontPx}px system-ui, sans-serif`;
    ctx.fillStyle = color;
    ctx.globalAlpha = opacity / 100;
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = Math.max(2, fontPx / 12);
    const tw = ctx.measureText(label).width;
    const pad = fontPx * 0.7;
    if (tile) {
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const stepX = tw + fontPx * 3, stepY = fontPx * 4;
      for (let y = stepY / 2; y < data.height + stepY; y += stepY) {
        for (let x = stepX / 2; x < data.width + stepX; x += stepX) {
          ctx.save(); ctx.translate(x, y); ctx.rotate((angle * Math.PI) / 180);
          ctx.fillText(label, 0, 0); ctx.restore();
        }
      }
    } else {
      const xMap: Record<string, number> = { left: pad, center: data.width / 2, right: data.width - pad };
      const yMap: Record<string, number> = { top: pad, center: data.height / 2, bottom: data.height - pad };
      const [v, h] = pos === 'center' ? ['center', 'center'] : pos.split('-');
      ctx.textAlign = h as CanvasTextAlign;
      ctx.textBaseline = v === 'top' ? 'top' : v === 'bottom' ? 'bottom' : 'middle';
      ctx.fillText(label, xMap[h], yMap[v]);
    }
    ctx.globalAlpha = 1;
  }, [data, text, pos, opacity, size, color, tile, angle]);

  return (
    <div className="space-y-5">
      <ImageUpload data={data} error={error} load={load} loadSample={loadSample} />
      {data && (
        <>
          <div className="panel space-y-4">
            <div>
              <label className="label" htmlFor="wm-text">Watermark text</label>
              <input id="wm-text" className="input" value={text} maxLength={80} onChange={(e) => setText(e.target.value)} />
            </div>
            <div className="flex flex-wrap items-end gap-4">
              <Slider id="wm-opacity" label="Opacity" value={opacity} min={5} max={100} unit="%" onChange={setOpacity} />
              <Slider id="wm-size" label="Text size" value={size} min={2} max={15} unit="% of width" onChange={setSize} />
              <div>
                <label className="label" htmlFor="wm-color">Text color</label>
                <input id="wm-color" type="color" value={color} onChange={(e) => setColor(e.target.value)} />
              </div>
              <label className="flex cursor-pointer items-center gap-2 pb-2 text-sm font-medium">
                <input type="checkbox" checked={tile} onChange={(e) => setTile(e.target.checked)} className="h-4 w-4 accent-violet-600" />
                Tile across image
              </label>
              {tile && <Slider id="wm-angle" label="Tile angle" value={angle} min={-60} max={60} unit="°" onChange={setAngle} />}
            </div>
            {!tile && (
              <div>
                <span className="label">Position</span>
                <div className="flex flex-wrap gap-2">
                  {POSITIONS.map((p) => (
                    <button key={p} type="button" aria-pressed={pos === p}
                      className={`chip capitalize ${pos === p ? 'chip-active' : ''}`} onClick={() => setPos(p)}>
                      {p.replace('-', ' ')}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
          <CanvasPreview canvasRef={canvasRef} fileName={data.file.name} suffix="watermarked" />
        </>
      )}
    </div>
  );
}
