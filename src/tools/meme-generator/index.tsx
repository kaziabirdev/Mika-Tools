import { useEffect, useRef, useState } from 'react';
import { CanvasPreview, ImageUpload, Slider, useLoadedImage } from '../../components/imagetool';

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = w; }
    else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

export default function MemeGenerator() {
  const { data, error, load, loadSample } = useLoadedImage();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [top, setTop] = useState('WHEN THE CODE WORKS');
  const [bottom, setBottom] = useState('ON THE FIRST TRY');
  const [size, setSize] = useState(9); // % of width
  const [uppercase, setUppercase] = useState(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!data || !canvas) return;
    canvas.width = data.width; canvas.height = data.height;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(data.img, 0, 0);
    const fontPx = Math.max(14, (data.width * size) / 100);
    ctx.font = `900 ${fontPx}px Impact, "Arial Black", system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = Math.max(2, fontPx / 7);
    ctx.fillStyle = '#ffffff';
    const draw = (raw: string, atTop: boolean) => {
      const text = (uppercase ? raw.toUpperCase() : raw).trim();
      if (!text) return;
      const lines = wrap(ctx, text, data.width * 0.94);
      const lh = fontPx * 1.12;
      lines.forEach((line, i) => {
        const y = atTop ? fontPx * 0.35 + i * lh : data.height - fontPx * 0.35 - (lines.length - 1 - i) * lh;
        ctx.textBaseline = atTop ? 'top' : 'bottom';
        ctx.strokeText(line, data.width / 2, y);
        ctx.fillText(line, data.width / 2, y);
      });
    };
    draw(top, true);
    draw(bottom, false);
  }, [data, top, bottom, size, uppercase]);

  return (
    <div className="space-y-5">
      <ImageUpload data={data} error={error} load={load} loadSample={loadSample}
        hint="Drop a meme template image, or load the sample. Processed locally." />
      {data && (
        <>
          <div className="panel space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="meme-top">Top text</label>
                <input id="meme-top" className="input" value={top} maxLength={120} onChange={(e) => setTop(e.target.value)} />
              </div>
              <div>
                <label className="label" htmlFor="meme-bottom">Bottom text</label>
                <input id="meme-bottom" className="input" value={bottom} maxLength={120} onChange={(e) => setBottom(e.target.value)} />
              </div>
            </div>
            <div className="flex flex-wrap items-end gap-4">
              <Slider id="meme-size" label="Text size" value={size} min={4} max={16} unit="% of width" onChange={setSize} />
              <label className="flex cursor-pointer items-center gap-2 pb-2 text-sm font-medium">
                <input type="checkbox" checked={uppercase} onChange={(e) => setUppercase(e.target.checked)} className="h-4 w-4 accent-violet-600" />
                ALL CAPS (classic meme style)
              </label>
            </div>
          </div>
          <CanvasPreview canvasRef={canvasRef} fileName={data.file.name} suffix="meme" />
        </>
      )}
    </div>
  );
}
