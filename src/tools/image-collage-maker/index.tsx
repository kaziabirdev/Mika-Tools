import { useEffect, useRef, useState } from 'react';
import { Trash2, X } from 'lucide-react';
import { Dropzone } from '../../components/ui/primitives';
import { CanvasPreview, Slider, sampleImageFile } from '../../components/imagetool';
import { loadImage } from '../../lib/utils';

interface Item { id: number; file: File; img: HTMLImageElement; url: string }
let nextId = 1;

const LAYOUTS: Record<string, { label: string; cols: number }> = {
  auto: { label: 'Auto grid', cols: 0 },
  '2': { label: '2 columns', cols: 2 },
  '3': { label: '3 columns', cols: 3 },
  '4': { label: '4 columns', cols: 4 },
};

export default function ImageCollageMaker() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [layout, setLayout] = useState('auto');
  const [gap, setGap] = useState(12);
  const [bg, setBg] = useState('#ffffff');
  const [cell, setCell] = useState(480);
  const [error, setError] = useState('');

  const add = async (files: File[]) => {
    const imgs = files.filter((f) => f.type.startsWith('image/'));
    if (!imgs.length) { setError('Please choose image files.'); return; }
    setError('');
    const loaded: Item[] = [];
    for (const file of imgs.slice(0, 9)) {
      try { loaded.push({ id: nextId++, file, img: await loadImage(file), url: URL.createObjectURL(file) }); }
      catch { setError(`Could not read ${file.name}`); }
    }
    setItems((prev) => [...prev, ...loaded].slice(0, 9));
  };

  const loadSamples = async () => {
    const files = await Promise.all([
      sampleImageFile('sample-1.png', 800, 600),
      sampleImageFile('sample-2.png', 600, 800),
      sampleImageFile('sample-3.png', 800, 800),
      sampleImageFile('sample-4.png', 900, 600),
    ]);
    add(files);
  };

  const cols = layout === 'auto'
    ? Math.max(1, Math.ceil(Math.sqrt(items.length || 1)))
    : Math.min(LAYOUTS[layout].cols, Math.max(1, items.length));
  const rows = Math.max(1, Math.ceil(items.length / cols));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !items.length) return;
    const w = cols * cell + gap * (cols + 1);
    const h = rows * cell + gap * (rows + 1);
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    items.forEach((it, i) => {
      const cx = gap + (i % cols) * (cell + gap);
      const cy = gap + Math.floor(i / cols) * (cell + gap);
      const s = Math.max(cell / it.img.naturalWidth, cell / it.img.naturalHeight);
      const iw = it.img.naturalWidth * s, ih = it.img.naturalHeight * s;
      ctx.save();
      ctx.beginPath(); ctx.rect(cx, cy, cell, cell); ctx.clip();
      ctx.drawImage(it.img, cx + (cell - iw) / 2, cy + (cell - ih) / 2, iw, ih);
      ctx.restore();
    });
  }, [items, cols, rows, gap, bg, cell]);

  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <Dropzone accept="image/*" multiple compact={items.length > 0} onFiles={add}
          hint="Drop 2–9 images. Each is center-cropped into a square cell. Processed locally." />
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-secondary" onClick={loadSamples}>Load 4 sample images</button>
          {items.length > 0 && (
            <button type="button" className="btn-secondary" onClick={() => setItems([])}><Trash2 className="h-4 w-4" /> Clear all</button>
          )}
        </div>
        {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
        {items.length > 0 && (
          <ul className="flex flex-wrap gap-2">
            {items.map((it) => (
              <li key={it.id} className="relative">
                <img src={it.url} alt={it.file.name} className="h-16 w-16 rounded-xl object-cover" />
                <button type="button" aria-label={`Remove ${it.file.name}`}
                  className="absolute -right-1.5 -top-1.5 rounded-full bg-neutral-900 p-1 text-white dark:bg-white dark:text-neutral-900"
                  onClick={() => setItems((p) => p.filter((x) => x.id !== it.id))}>
                  <X className="h-3 w-3" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {items.length > 0 && (
        <>
          <div className="panel space-y-4">
            <div>
              <span className="label">Layout</span>
              <div className="flex flex-wrap gap-2">
                {Object.entries(LAYOUTS).map(([k, v]) => (
                  <button key={k} type="button" aria-pressed={layout === k}
                    className={`chip ${layout === k ? 'chip-active' : ''}`} onClick={() => setLayout(k)}>{v.label}</button>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap items-end gap-4">
              <Slider id="col-gap" label="Gap" value={gap} min={0} max={60} unit="px" onChange={setGap} />
              <Slider id="col-cell" label="Cell size" value={cell} min={200} max={900} step={20} unit="px" onChange={setCell} />
              <div>
                <label className="label" htmlFor="col-bg">Background</label>
                <input id="col-bg" type="color" value={bg} onChange={(e) => setBg(e.target.value)} />
              </div>
            </div>
            <p className="text-sm opacity-70" aria-live="polite">
              {items.length} images · {cols} × {rows} grid · output {cols * cell + gap * (cols + 1)} × {rows * cell + gap * (rows + 1)} px
            </p>
          </div>
          <CanvasPreview canvasRef={canvasRef} fileName="collage.png" suffix={`${cols}x${rows}`} />
        </>
      )}
    </div>
  );
}
