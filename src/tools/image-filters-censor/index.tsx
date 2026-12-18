import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { AlertTriangle, Brush, Eye, EyeOff, RotateCcw, SquareDashed, Undo2 } from 'lucide-react';
import { DownloadButton, Dropzone, LoadingSpinner, useToast } from '../../components/ui/primitives';
import { baseName, canvasToBlob, downloadBlob, loadImage } from '../../lib/utils';

type CensorMode = 'none' | 'brush' | 'box';
type CensorEffect = 'blur' | 'pixelate';
type ExportFormat = 'image/png' | 'image/jpeg';

const MAX_EDGE = 4096;

interface Filters {
  brightness: number;
  contrast: number;
  saturation: number;
  blur: number;
  grayscale: boolean;
  sepia: boolean;
  vintage: boolean;
  grain: boolean;
}
const DEFAULT_FILTERS: Filters = {
  brightness: 100, contrast: 100, saturation: 100, blur: 0,
  grayscale: false, sepia: false, vintage: false, grain: false,
};

function cloneCanvas(src: HTMLCanvasElement): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = src.width;
  c.height = src.height;
  c.getContext('2d')?.drawImage(src, 0, 0);
  return c;
}

export default function ImageFiltersCensor() {
  const toast = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [origUrl, setOrigUrl] = useState('');
  const [dims, setDims] = useState<{ w: number; h: number } | null>(null);
  const [downscaled, setDownscaled] = useState(false);
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [censorMode, setCensorMode] = useState<CensorMode>('none');
  const [effect, setEffect] = useState<CensorEffect>('pixelate');
  const [brushPct, setBrushPct] = useState(8);
  const [undoCount, setUndoCount] = useState(0);
  const [showOriginal, setShowOriginal] = useState(false);
  const [exportFormat, setExportFormat] = useState<ExportFormat>('image/png');
  const [quality, setQuality] = useState(92);
  const [box, setBox] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const imgRef = useRef<HTMLImageElement | null>(null);
  const baseRef = useRef<HTMLCanvasElement | null>(null);
  const displayRef = useRef<HTMLCanvasElement>(null);
  const undoRef = useRef<HTMLCanvasElement[]>([]);
  const grainRef = useRef<HTMLCanvasElement | null>(null);
  const urlRef = useRef('');
  const strokeRef = useRef<{ active: boolean; lastX: number; lastY: number; startX: number; startY: number } | null>(null);
  const filtersRef = useRef(filters);
  filtersRef.current = filters;

  useEffect(() => () => { if (urlRef.current) URL.revokeObjectURL(urlRef.current); }, []);

  const getGrain = () => {
    if (grainRef.current) return grainRef.current;
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    if (ctx) {
      const data = ctx.createImageData(256, 256);
      for (let i = 0; i < data.data.length; i += 4) {
        const v = Math.floor(Math.random() * 256);
        data.data[i] = v;
        data.data[i + 1] = v;
        data.data[i + 2] = v;
        data.data[i + 3] = 255;
      }
      ctx.putImageData(data, 0, 0);
    }
    grainRef.current = c;
    return c;
  };

  const renderTo = useCallback((ctx: CanvasRenderingContext2D, w: number, h: number) => {
    const base = baseRef.current;
    if (!base) return;
    const f = filtersRef.current;
    const scale = Math.max(1, w / 1000);
    const sepia = f.vintage ? Math.max(f.sepia ? 70 : 0, 45) : f.sepia ? 70 : 0;
    const contrast = f.vintage ? f.contrast + 8 : f.contrast;
    const saturation = f.vintage ? Math.round(f.saturation * 0.82) : f.saturation;
    const brightness = f.vintage ? Math.round(f.brightness * 1.04) : f.brightness;
    ctx.save();
    ctx.filter = [
      `brightness(${brightness}%)`,
      `contrast(${contrast}%)`,
      `saturate(${saturation}%)`,
      f.grayscale ? 'grayscale(100%)' : 'grayscale(0%)',
      `sepia(${sepia}%)`,
      f.blur > 0 ? `blur(${(f.blur * scale).toFixed(1)}px)` : 'blur(0px)',
    ].join(' ');
    // Slight overscan so blur doesn't reveal transparent edges.
    const pad = f.blur > 0 ? Math.ceil(f.blur * scale * 2) : 0;
    ctx.drawImage(base, -pad, -pad, w + pad * 2, h + pad * 2);
    ctx.restore();
    if (f.grain || f.vintage) {
      ctx.save();
      ctx.globalAlpha = f.grain ? 0.16 : 0.1;
      ctx.globalCompositeOperation = 'overlay';
      const pattern = ctx.createPattern(getGrain(), 'repeat');
      if (pattern) {
        ctx.fillStyle = pattern;
        ctx.fillRect(0, 0, w, h);
      }
      ctx.restore();
    }
  }, []);

  const render = useCallback(() => {
    const display = displayRef.current;
    const base = baseRef.current;
    if (!display || !base) return;
    if (display.width !== base.width) display.width = base.width;
    if (display.height !== base.height) display.height = base.height;
    const ctx = display.getContext('2d');
    if (ctx) renderTo(ctx, display.width, display.height);
  }, [renderTo]);

  useEffect(() => { render(); }, [filters, dims, render]);

  const clear = () => {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = '';
    imgRef.current = null;
    baseRef.current = null;
    undoRef.current = [];
    setUndoCount(0);
    setFile(null);
    setOrigUrl('');
    setDims(null);
    setFilters(DEFAULT_FILTERS);
    setCensorMode('none');
    setShowOriginal(false);
    setBox(null);
    setError('');
  };

  const onFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    if (!f.type.startsWith('image/')) {
      setError(`"${f.name}" is not an image file.`);
      return;
    }
    setBusy(true);
    setError('');
    try {
      const img = await loadImage(f);
      const scale = Math.min(1, MAX_EDGE / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.max(1, Math.round(img.naturalWidth * scale));
      const h = Math.max(1, Math.round(img.naturalHeight * scale));
      const base = document.createElement('canvas');
      base.width = w;
      base.height = h;
      const ctx = base.getContext('2d');
      if (!ctx) throw new Error('Canvas is not available in this browser.');
      ctx.drawImage(img, 0, 0, w, h);
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      const u = URL.createObjectURL(f);
      urlRef.current = u;
      imgRef.current = img;
      baseRef.current = base;
      undoRef.current = [];
      setUndoCount(0);
      setFile(f);
      setOrigUrl(u);
      setDims({ w, h });
      setDownscaled(scale < 1);
      setFilters(DEFAULT_FILTERS);
      setShowOriginal(false);
      requestAnimationFrame(render);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not read that image.');
    } finally {
      setBusy(false);
    }
  };

  const pushUndo = () => {
    const base = baseRef.current;
    if (!base) return;
    undoRef.current.push(cloneCanvas(base));
    if (undoRef.current.length > 20) undoRef.current.shift();
    setUndoCount(undoRef.current.length);
  };

  const undo = () => {
    const prev = undoRef.current.pop();
    const base = baseRef.current;
    if (!prev || !base) return;
    base.width = prev.width;
    base.height = prev.height;
    base.getContext('2d')?.drawImage(prev, 0, 0);
    setUndoCount(undoRef.current.length);
    render();
  };

  const resetAll = () => {
    const img = imgRef.current;
    const base = baseRef.current;
    if (!img || !base) return;
    pushUndo();
    base.getContext('2d')?.drawImage(img, 0, 0, base.width, base.height);
    setFilters(DEFAULT_FILTERS);
    setShowOriginal(false);
    requestAnimationFrame(render);
    toast('Reset to original (undo can bring edits back)');
  };

  /** Destructively redact a region of the base canvas. */
  const redact = (x: number, y: number, w: number, h: number, circle?: { cx: number; cy: number; r: number }) => {
    const base = baseRef.current;
    if (!base || w < 1 || h < 1) return;
    const ctx = base.getContext('2d');
    if (!ctx) return;
    const sx = Math.max(0, Math.floor(x));
    const sy = Math.max(0, Math.floor(y));
    const sw = Math.min(base.width - sx, Math.ceil(w));
    const sh = Math.min(base.height - sy, Math.ceil(h));
    if (sw < 1 || sh < 1) return;

    const clip = () => {
      ctx.beginPath();
      if (circle) ctx.arc(circle.cx, circle.cy, circle.r, 0, Math.PI * 2);
      else ctx.rect(sx, sy, sw, sh);
      ctx.clip();
    };

    if (effect === 'pixelate') {
      const block = Math.max(8, Math.round(base.width / 90));
      const tiny = document.createElement('canvas');
      tiny.width = Math.max(1, Math.ceil(sw / block));
      tiny.height = Math.max(1, Math.ceil(sh / block));
      const tctx = tiny.getContext('2d');
      if (!tctx) return;
      tctx.drawImage(base, sx, sy, sw, sh, 0, 0, tiny.width, tiny.height);
      ctx.save();
      clip();
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(tiny, 0, 0, tiny.width, tiny.height, sx, sy, sw, sh);
      ctx.restore();
    } else {
      const radius = Math.max(8, Math.round(base.width / 110));
      const pad = radius * 2;
      const tmp = document.createElement('canvas');
      tmp.width = sw + pad * 2;
      tmp.height = sh + pad * 2;
      const tctx = tmp.getContext('2d');
      if (!tctx) return;
      tctx.drawImage(base, sx - pad, sy - pad, tmp.width, tmp.height, 0, 0, tmp.width, tmp.height);
      ctx.save();
      clip();
      ctx.filter = `blur(${radius}px)`;
      ctx.drawImage(tmp, sx - pad, sy - pad);
      ctx.restore();
    }
  };

  const canvasPos = (e: ReactPointerEvent) => {
    const display = displayRef.current;
    if (!display) return { x: 0, y: 0 };
    const rect = display.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * display.width,
      y: ((e.clientY - rect.top) / rect.height) * display.height,
    };
  };

  const brushRadius = () => {
    const base = baseRef.current;
    return base ? Math.max(4, (brushPct / 100) * base.width * 0.5) : 20;
  };

  const stamp = (x: number, y: number) => {
    const r = brushRadius();
    redact(x - r, y - r, r * 2, r * 2, { cx: x, cy: y, r });
  };

  const onPointerDown = (e: ReactPointerEvent) => {
    if (censorMode === 'none' || showOriginal) return;
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    const p = canvasPos(e);
    pushUndo();
    strokeRef.current = { active: true, lastX: p.x, lastY: p.y, startX: p.x, startY: p.y };
    if (censorMode === 'brush') {
      stamp(p.x, p.y);
      render();
    } else {
      setBox({ x: p.x, y: p.y, w: 0, h: 0 });
    }
  };

  const onPointerMove = (e: ReactPointerEvent) => {
    const stroke = strokeRef.current;
    if (!stroke?.active) return;
    const p = canvasPos(e);
    if (censorMode === 'brush') {
      const dist = Math.hypot(p.x - stroke.lastX, p.y - stroke.lastY);
      const step = Math.max(2, brushRadius() / 3);
      const n = Math.max(1, Math.floor(dist / step));
      for (let i = 1; i <= n; i++) {
        stamp(stroke.lastX + ((p.x - stroke.lastX) * i) / n, stroke.lastY + ((p.y - stroke.lastY) * i) / n);
      }
      stroke.lastX = p.x;
      stroke.lastY = p.y;
      render();
    } else if (censorMode === 'box') {
      setBox({
        x: Math.min(stroke.startX, p.x),
        y: Math.min(stroke.startY, p.y),
        w: Math.abs(p.x - stroke.startX),
        h: Math.abs(p.y - stroke.startY),
      });
    }
  };

  const onPointerUp = () => {
    const stroke = strokeRef.current;
    if (!stroke?.active) return;
    strokeRef.current = null;
    if (censorMode === 'box' && box) {
      if (box.w > 4 && box.h > 4) {
        redact(box.x, box.y, box.w, box.h);
        render();
      } else {
        // Nothing applied — drop the undo snapshot we pushed.
        undoRef.current.pop();
        setUndoCount(undoRef.current.length);
      }
      setBox(null);
    }
  };

  const exportImage = async () => {
    const base = baseRef.current;
    if (!base || !file) return;
    setBusy(true);
    setError('');
    try {
      const out = document.createElement('canvas');
      out.width = base.width;
      out.height = base.height;
      const ctx = out.getContext('2d');
      if (!ctx) throw new Error('Canvas is not available in this browser.');
      if (exportFormat === 'image/jpeg') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, out.width, out.height);
      }
      renderTo(ctx, out.width, out.height);
      const blob = await canvasToBlob(out, exportFormat, exportFormat === 'image/png' ? undefined : quality / 100);
      const ext = exportFormat === 'image/png' ? 'png' : 'jpg';
      downloadBlob(blob, `${baseName(file.name)}-edited.${ext}`);
      toast('Download started');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Export failed.');
    } finally {
      setBusy(false);
    }
  };

  const set = (patch: Partial<Filters>) => setFilters((f) => ({ ...f, ...patch }));

  const slider = (
    label: string, key: 'brightness' | 'contrast' | 'saturation' | 'blur',
    min: number, max: number, unit = '%',
  ) => (
    <div>
      <label className="label" htmlFor={`ifc-${key}`}>{label} — {filters[key]}{unit}</label>
      <input id={`ifc-${key}`} type="range" min={min} max={max} value={filters[key]}
        onChange={(e) => set({ [key]: Number(e.target.value) })} className="w-full" />
    </div>
  );

  const toggle = (label: string, key: 'grayscale' | 'sepia' | 'vintage' | 'grain') => (
    <button type="button" aria-pressed={filters[key]}
      className={`chip ${filters[key] ? 'chip-active' : ''}`}
      onClick={() => set({ [key]: !filters[key] })}>
      {label}
    </button>
  );

  return (
    <div className="space-y-5">
      {!file ? (
        <Dropzone accept="image/*" onFiles={onFiles} hint="JPEG, PNG, WebP, GIF… Processed locally — nothing is uploaded." />
      ) : (
        <>
          <div className="panel space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate font-semibold">{file.name}</p>
                <p className="text-sm opacity-60">
                  {dims?.w} × {dims?.h} px
                  {downscaled && ` (working copy capped at ${MAX_EDGE}px for smooth editing)`}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" className={`chip ${showOriginal ? 'chip-active' : ''}`}
                  aria-pressed={showOriginal} onClick={() => setShowOriginal((v) => !v)}>
                  {showOriginal ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  {showOriginal ? 'Showing original' : 'Before / after'}
                </button>
                <button type="button" className="btn-secondary" disabled={undoCount === 0} onClick={undo}>
                  <Undo2 className="h-4 w-4" /> Undo{undoCount > 0 ? ` (${undoCount})` : ''}
                </button>
                <button type="button" className="btn-secondary" onClick={resetAll}>
                  <RotateCcw className="h-4 w-4" /> Reset
                </button>
                <button type="button" className="btn-secondary" onClick={clear}>Clear</button>
              </div>
            </div>

            <div className="relative mx-auto w-fit max-w-full overflow-hidden rounded-xl">
              <canvas ref={displayRef}
                className={`block h-auto max-h-[560px] w-auto max-w-full ${showOriginal ? 'invisible' : ''} ${
                  censorMode !== 'none' && !showOriginal ? 'cursor-crosshair touch-none' : ''
                }`}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
                aria-label={censorMode === 'none' ? 'Edited image preview' : 'Draw on the image to censor areas'}
              />
              {showOriginal && (
                <img src={origUrl} alt="Original before edits"
                  className="absolute inset-0 h-full w-full object-contain" />
              )}
              {box && dims && (
                <div aria-hidden className="pointer-events-none absolute border-2 border-dashed border-red-500 bg-red-500/20"
                  style={{
                    left: `${(box.x / dims.w) * 100}%`, top: `${(box.y / dims.h) * 100}%`,
                    width: `${(box.w / dims.w) * 100}%`, height: `${(box.h / dims.h) * 100}%`,
                  }} />
              )}
            </div>
            {censorMode !== 'none' && !showOriginal && (
              <p className="text-center text-sm opacity-60">
                {censorMode === 'brush'
                  ? `Paint over anything sensitive to ${effect} it. Redaction is permanent in the export.`
                  : `Drag a box over the area to ${effect}. Redaction is permanent in the export.`}
              </p>
            )}
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="panel space-y-4">
              <h3 className="font-semibold">Filters</h3>
              {slider('Brightness', 'brightness', 0, 200)}
              {slider('Contrast', 'contrast', 0, 200)}
              {slider('Saturation', 'saturation', 0, 200)}
              {slider('Blur', 'blur', 0, 20, 'px')}
              <div className="flex flex-wrap gap-2">
                {toggle('Grayscale', 'grayscale')}
                {toggle('Sepia', 'sepia')}
                {toggle('Vintage', 'vintage')}
                {toggle('Film grain', 'grain')}
              </div>
              <button type="button" className="btn-secondary" onClick={() => setFilters(DEFAULT_FILTERS)}>
                Reset filters only
              </button>
            </div>

            <div className="panel space-y-4">
              <h3 className="font-semibold">Censor / redact</h3>
              <div className="flex flex-wrap gap-2">
                <button type="button" className={`chip ${censorMode === 'none' ? 'chip-active' : ''}`}
                  onClick={() => setCensorMode('none')}>Off</button>
                <button type="button" className={`chip ${censorMode === 'brush' ? 'chip-active' : ''}`}
                  onClick={() => { setCensorMode('brush'); setShowOriginal(false); }}>
                  <Brush className="h-4 w-4" /> Brush
                </button>
                <button type="button" className={`chip ${censorMode === 'box' ? 'chip-active' : ''}`}
                  onClick={() => { setCensorMode('box'); setShowOriginal(false); }}>
                  <SquareDashed className="h-4 w-4" /> Box select
                </button>
              </div>
              <div>
                <span className="label">Redaction effect</span>
                <div className="flex flex-wrap gap-2">
                  <button type="button" className={`chip ${effect === 'pixelate' ? 'chip-active' : ''}`}
                    onClick={() => setEffect('pixelate')}>Pixelate</button>
                  <button type="button" className={`chip ${effect === 'blur' ? 'chip-active' : ''}`}
                    onClick={() => setEffect('blur')}>Blur</button>
                </div>
              </div>
              <div>
                <label className="label" htmlFor="ifc-brush">
                  Brush size — {brushPct}% of width{dims ? ` (≈${Math.round((brushPct / 100) * dims.w)}px)` : ''}
                </label>
                <input id="ifc-brush" type="range" min={2} max={30} value={brushPct}
                  disabled={censorMode !== 'brush'}
                  onChange={(e) => setBrushPct(Number(e.target.value))} className="w-full" />
              </div>
              <p className="text-sm opacity-60">
                Pixelate is the safer choice for text and faces — heavy blur can sometimes be partially reversed.
              </p>
            </div>
          </div>

          <div className="panel flex flex-wrap items-end gap-6">
            <div>
              <span className="label">Export format</span>
              <div className="flex flex-wrap gap-2">
                <button type="button" className={`chip ${exportFormat === 'image/png' ? 'chip-active' : ''}`}
                  onClick={() => setExportFormat('image/png')}>PNG</button>
                <button type="button" className={`chip ${exportFormat === 'image/jpeg' ? 'chip-active' : ''}`}
                  onClick={() => setExportFormat('image/jpeg')}>JPG</button>
              </div>
            </div>
            {exportFormat === 'image/jpeg' && (
              <div className="min-w-44 flex-1">
                <label className="label" htmlFor="ifc-q">JPG quality — {quality}%</label>
                <input id="ifc-q" type="range" min={10} max={100} value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))} className="w-full" />
              </div>
            )}
            <DownloadButton label={`Download ${exportFormat === 'image/png' ? 'PNG' : 'JPG'}`}
              disabled={busy} onClick={exportImage} />
          </div>
        </>
      )}

      {busy && <LoadingSpinner label="Working…" />}
      {error && (
        <p className="flex items-start gap-2 rounded-2xl border border-red-300 bg-red-50 p-4 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300" role="alert">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> {error}
        </p>
      )}
    </div>
  );
}
