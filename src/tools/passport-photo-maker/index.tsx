import { useEffect, useRef, useState } from 'react';
import { ImageUpload, Slider, makeCanvas, useLoadedImage } from '../../components/imagetool';
import { ColorField, Segmented } from '../../components/csstool';
import { baseName, canvasToBlob, downloadBlob } from '../../lib/utils';

const PRESETS = {
  us: { label: 'US 2×2 in', w: 600, h: 600, note: '2 × 2 inch at 300 dpi' },
  ukeu: { label: 'UK/EU 35×45 mm', w: 413, h: 531, note: '35 × 45 mm at 300 dpi' },
  bd: { label: 'Bangladesh 40×50 mm', w: 472, h: 591, note: '40 × 50 mm at 300 dpi' },
  in: { label: 'India 2×2 in', w: 600, h: 600, note: '2 × 2 inch at 300 dpi' },
  cn: { label: 'China 33×48 mm', w: 390, h: 567, note: '33 × 48 mm at 300 dpi' },
} as const;
type PresetId = keyof typeof PRESETS;

export default function PassportPhotoMaker() {
  const { data, error, load, loadSample } = useLoadedImage();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [preset, setPreset] = useState<PresetId>('us');
  const [zoom, setZoom] = useState(100);
  const [offX, setOffX] = useState(0);
  const [offY, setOffY] = useState(0);
  const [bg, setBg] = useState('#ffffff');
  const [guides, setGuides] = useState(true);
  const p = PRESETS[preset];

  const drawPhoto = (ctx: CanvasRenderingContext2D, dx: number, dy: number) => {
    if (!data) return;
    ctx.fillStyle = bg; ctx.fillRect(dx, dy, p.w, p.h);
    const scale = Math.max(p.w / data.width, p.h / data.height) * (zoom / 100);
    const dw = data.width * scale, dh = data.height * scale;
    ctx.save();
    ctx.beginPath(); ctx.rect(dx, dy, p.w, p.h); ctx.clip();
    ctx.drawImage(data.img, dx + (p.w - dw) / 2 + (offX / 100) * p.w, dy + (p.h - dh) / 2 + (offY / 100) * p.h, dw, dh);
    ctx.restore();
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !data) return;
    canvas.width = p.w; canvas.height = p.h;
    drawPhoto(canvas.getContext('2d')!, 0, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, preset, zoom, offX, offY, bg]);

  const downloadSingle = async () => {
    if (!canvasRef.current || !data) return;
    downloadBlob(await canvasToBlob(canvasRef.current, 'image/jpeg', 0.95),
      `${baseName(data.file.name)}-passport-${p.w}x${p.h}.jpg`);
  };
  const downloadSheet = async () => {
    if (!data) return;
    // 4×6 inch print sheet at 300 dpi, as many copies as fit with 24px gutters.
    const [sheet, ctx] = makeCanvas(1800, 1200);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 1800, 1200);
    const gap = 24;
    const cols = Math.floor((1800 + gap) / (p.w + gap));
    const rows = Math.floor((1200 + gap) / (p.h + gap));
    const totalW = cols * p.w + (cols - 1) * gap;
    const totalH = rows * p.h + (rows - 1) * gap;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++)
      drawPhoto(ctx, (1800 - totalW) / 2 + c * (p.w + gap), (1200 - totalH) / 2 + r * (p.h + gap));
    downloadBlob(await canvasToBlob(sheet, 'image/jpeg', 0.95),
      `${baseName(data.file.name)}-passport-sheet-${cols * rows}.jpg`);
  };

  return (
    <div className="space-y-5">
      <ImageUpload data={data} error={error} load={load} loadSample={loadSample}
        hint="Drop a portrait photo. Crop to the official size locally — nothing is uploaded." />
      <div className="panel space-y-4">
        <Segmented label="Photo size preset" value={preset} onChange={setPreset}
          options={(Object.keys(PRESETS) as PresetId[]).map((k) => ({ value: k, label: PRESETS[k].label }))} />
        <p className="text-sm opacity-60">Output {p.w} × {p.h} px ({p.note}).</p>
        <div className="flex flex-wrap gap-4">
          <Slider id="pp-zoom" label="Zoom" value={zoom} min={50} max={300} unit="%" onChange={setZoom} />
          <Slider id="pp-x" label="Move left/right" value={offX} min={-50} max={50} unit="%" onChange={setOffX} />
          <Slider id="pp-y" label="Move up/down" value={offY} min={-50} max={50} unit="%" onChange={setOffY} />
        </div>
        <div className="grid gap-4 sm:grid-cols-3"><ColorField label="Background fill" value={bg} onChange={setBg} /></div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={guides} onChange={(e) => setGuides(e.target.checked)} />
          Show head-position guides (preview only, not in the download)
        </label>
        <p className="rounded-xl bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-200">
          This tool only crops to a size — it cannot guarantee official acceptance. Background, lighting,
          expression, glasses and head-size rules differ by country and change over time.
          Always check the current requirements of the authority you are applying to.
        </p>
      </div>
      {data && (
        <div className="panel space-y-4">
          <div className="relative mx-auto w-fit max-w-full">
            <canvas ref={canvasRef} aria-label="Result preview" className="h-auto max-h-[520px] w-auto max-w-full rounded-lg shadow" />
            {guides && (
              <div className="pointer-events-none absolute inset-0" aria-hidden="true">
                <div className="absolute left-1/2 top-[8%] h-[62%] w-[58%] -translate-x-1/2 rounded-[50%] border-2 border-dashed border-pink-500/80" />
                <div className="absolute left-0 right-0 top-[8%] border-t border-dashed border-pink-500/60" />
                <div className="absolute bottom-[12%] left-0 right-0 border-t border-dashed border-pink-500/60" />
              </div>
            )}
          </div>
          <div className="flex flex-wrap gap-3">
            <button type="button" className="btn-primary" onClick={downloadSingle}>Download photo JPG ({p.w}×{p.h})</button>
            <button type="button" className="btn-secondary" onClick={downloadSheet}>Download 4×6 print sheet</button>
          </div>
        </div>
      )}
    </div>
  );
}
