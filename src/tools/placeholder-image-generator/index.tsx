import { useEffect, useRef, useState } from 'react';
import { CopyButton } from '../../components/ui/primitives';
import { CanvasPreview } from '../../components/imagetool';

const PRESETS = [
  { label: '800 × 600', w: 800, h: 600 },
  { label: '1200 × 630 (OG)', w: 1200, h: 630 },
  { label: '1920 × 1080', w: 1920, h: 1080 },
  { label: '400 × 400', w: 400, h: 400 },
  { label: '300 × 250 (ad)', w: 300, h: 250 },
  { label: '1080 × 1080', w: 1080, h: 1080 },
];

export default function PlaceholderImageGenerator() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [w, setW] = useState(800);
  const [h, setH] = useState(600);
  const [bg, setBg] = useState('#e5e7eb');
  const [fg, setFg] = useState('#6b7280');
  const [text, setText] = useState('');
  const [grid, setGrid] = useState(false);

  const valid = w >= 1 && w <= 4000 && h >= 1 && h <= 4000;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !valid) return;
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    if (grid) {
      ctx.strokeStyle = fg; ctx.globalAlpha = 0.25; ctx.lineWidth = 1;
      for (let x = 0; x <= w; x += 50) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
      for (let y = 0; y <= h; y += 50) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
      ctx.globalAlpha = 1;
    }
    const label = text.trim() || `${w} × ${h}`;
    const fontPx = Math.max(12, Math.min(w, h) / 8);
    ctx.fillStyle = fg;
    ctx.font = `600 ${fontPx}px system-ui, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(label, w / 2, h / 2, w * 0.92);
  }, [w, h, bg, fg, text, grid, valid]);

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div>
          <span className="label">Size presets</span>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button key={p.label} type="button" aria-pressed={w === p.w && h === p.h}
                className={`chip ${w === p.w && h === p.h ? 'chip-active' : ''}`}
                onClick={() => { setW(p.w); setH(p.h); }}>{p.label}</button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-end gap-4">
          <div className="w-32">
            <label className="label" htmlFor="ph-w">Width (px)</label>
            <input id="ph-w" type="number" className="input" value={w} min={1} max={4000} onChange={(e) => setW(Number(e.target.value))} />
          </div>
          <div className="w-32">
            <label className="label" htmlFor="ph-h">Height (px)</label>
            <input id="ph-h" type="number" className="input" value={h} min={1} max={4000} onChange={(e) => setH(Number(e.target.value))} />
          </div>
          <div>
            <label className="label" htmlFor="ph-bg">Background</label>
            <input id="ph-bg" type="color" value={bg} onChange={(e) => setBg(e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="ph-fg">Text color</label>
            <input id="ph-fg" type="color" value={fg} onChange={(e) => setFg(e.target.value)} />
          </div>
          <label className="flex cursor-pointer items-center gap-2 pb-2 text-sm font-medium">
            <input type="checkbox" checked={grid} onChange={(e) => setGrid(e.target.checked)} className="h-4 w-4 accent-violet-600" />
            Show 50px grid
          </label>
        </div>
        <div>
          <label className="label" htmlFor="ph-text">Custom text (blank = dimensions)</label>
          <input id="ph-text" className="input" value={text} maxLength={60} placeholder={`${w} × ${h}`} onChange={(e) => setText(e.target.value)} />
        </div>
        {!valid && <p className="text-sm text-red-600 dark:text-red-400">Width and height must be between 1 and 4000 px.</p>}
        <CopyButton text={`<img src="placeholder-${w}x${h}.png" width="${w}" height="${h}" alt="Placeholder ${w}×${h}">`} label="Copy HTML snippet" />
      </div>
      {valid && <CanvasPreview canvasRef={canvasRef} fileName={`placeholder-${w}x${h}.png`} suffix="image" />}
    </div>
  );
}
