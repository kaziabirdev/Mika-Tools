import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { AlertTriangle, Crop, Link2, Link2Off, RotateCcw } from 'lucide-react';
import { DownloadButton, Dropzone, LoadingSpinner, useToast } from '../../components/ui/primitives';
import { baseName, canvasToBlob, downloadBlob, formatBytes, loadImage } from '../../lib/utils';

type Format = 'image/png' | 'image/jpeg' | 'image/webp';
interface Rect { x: number; y: number; w: number; h: number } // fractions of image size

const ASPECTS: { label: string; ratio: number | null }[] = [
  { label: 'Free', ratio: null },
  { label: '1:1', ratio: 1 },
  { label: '16:9', ratio: 16 / 9 },
  { label: '9:16', ratio: 9 / 16 },
  { label: '4:5', ratio: 4 / 5 },
  { label: '3:2', ratio: 3 / 2 },
];
const FORMATS: { value: Format; label: string; ext: string }[] = [
  { value: 'image/png', label: 'PNG', ext: 'png' },
  { value: 'image/jpeg', label: 'JPG', ext: 'jpg' },
  { value: 'image/webp', label: 'WebP', ext: 'webp' },
];
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export default function ImageResizerCropper() {
  const toast = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState('');
  const [dims, setDims] = useState<{ w: number; h: number } | null>(null);
  const [crop, setCrop] = useState<Rect>({ x: 0, y: 0, w: 1, h: 1 });
  const [aspect, setAspect] = useState<string>('Free');
  const [outW, setOutW] = useState('');
  const [outH, setOutH] = useState('');
  const [lock, setLock] = useState(true);
  const [percent, setPercent] = useState(100);
  const [format, setFormat] = useState<Format>('image/png');
  const [quality, setQuality] = useState(90);
  const [result, setResult] = useState<{ blob: Blob; url: string; w: number; h: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const imgRef = useRef<HTMLImageElement | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const urlRef = useRef('');
  const resultUrlRef = useRef('');
  const dragRef = useRef<{
    kind: 'move' | 'nw' | 'ne' | 'sw' | 'se';
    startX: number; startY: number; start: Rect;
  } | null>(null);

  const setResultSafe = useCallback((r: { blob: Blob; url: string; w: number; h: number } | null) => {
    if (resultUrlRef.current) URL.revokeObjectURL(resultUrlRef.current);
    resultUrlRef.current = r?.url ?? '';
    setResult(r);
  }, []);

  useEffect(() => () => {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    if (resultUrlRef.current) URL.revokeObjectURL(resultUrlRef.current);
  }, []);

  const cropPx = dims
    ? {
        w: Math.max(1, Math.round(crop.w * dims.w)),
        h: Math.max(1, Math.round(crop.h * dims.h)),
        x: Math.round(crop.x * dims.w),
        y: Math.round(crop.y * dims.h),
      }
    : null;

  const syncOutputsToCrop = useCallback((rect: Rect, d: { w: number; h: number }) => {
    setOutW(String(Math.max(1, Math.round(rect.w * d.w))));
    setOutH(String(Math.max(1, Math.round(rect.h * d.h))));
    setPercent(100);
  }, []);

  const clear = () => {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = '';
    imgRef.current = null;
    setFile(null);
    setUrl('');
    setDims(null);
    setCrop({ x: 0, y: 0, w: 1, h: 1 });
    setAspect('Free');
    setOutW('');
    setOutH('');
    setResultSafe(null);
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
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      const u = URL.createObjectURL(f);
      urlRef.current = u;
      imgRef.current = img;
      const d = { w: img.naturalWidth, h: img.naturalHeight };
      setFile(f);
      setUrl(u);
      setDims(d);
      setCrop({ x: 0, y: 0, w: 1, h: 1 });
      setAspect('Free');
      syncOutputsToCrop({ x: 0, y: 0, w: 1, h: 1 }, d);
      setResultSafe(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not read that image.');
    } finally {
      setBusy(false);
    }
  };

  const pickAspect = (label: string, ratio: number | null) => {
    setAspect(label);
    if (!dims) return;
    let rect: Rect;
    if (ratio === null) {
      rect = { x: 0, y: 0, w: 1, h: 1 };
    } else {
      // Largest centered rect with pixel aspect = ratio.
      const imgRatio = dims.w / dims.h;
      let w: number;
      let h: number;
      if (imgRatio > ratio) { h = 1; w = ratio / imgRatio; } else { w = 1; h = imgRatio / ratio; }
      rect = { x: (1 - w) / 2, y: (1 - h) / 2, w, h };
    }
    setCrop(rect);
    syncOutputsToCrop(rect, dims);
    setResultSafe(null);
  };

  const onPointerDown = (kind: 'move' | 'nw' | 'ne' | 'sw' | 'se') => (e: ReactPointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragRef.current = { kind, startX: e.clientX, startY: e.clientY, start: { ...crop } };
  };

  const onPointerMove = (e: ReactPointerEvent) => {
    const drag = dragRef.current;
    const wrap = wrapRef.current;
    if (!drag || !wrap || !dims) return;
    const box = wrap.getBoundingClientRect();
    const dx = (e.clientX - drag.startX) / box.width;
    const dy = (e.clientY - drag.startY) / box.height;
    const s = drag.start;
    const ratio = ASPECTS.find((a) => a.label === aspect)?.ratio ?? null;
    // Fraction-space ratio: w/h in fractions = pixelRatio * imgH/imgW.
    const fracRatio = ratio ? ratio * (dims.h / dims.w) : null;
    const MIN = 0.03;
    let next: Rect;

    if (drag.kind === 'move') {
      next = {
        ...s,
        x: clamp(s.x + dx, 0, 1 - s.w),
        y: clamp(s.y + dy, 0, 1 - s.h),
      };
    } else {
      const anchorX = drag.kind.includes('w') ? s.x + s.w : s.x;
      const anchorY = drag.kind.includes('n') ? s.y + s.h : s.y;
      let w = drag.kind.includes('w') ? s.w - dx : s.w + dx;
      let h = drag.kind.includes('n') ? s.h - dy : s.h + dy;
      w = clamp(w, MIN, drag.kind.includes('w') ? anchorX : 1 - anchorX);
      h = clamp(h, MIN, drag.kind.includes('n') ? anchorY : 1 - anchorY);
      if (fracRatio) {
        h = w / fracRatio;
        const maxH = drag.kind.includes('n') ? anchorY : 1 - anchorY;
        if (h > maxH) { h = maxH; w = h * fracRatio; }
        if (h < MIN) { h = MIN; w = h * fracRatio; }
      }
      next = {
        w,
        h,
        x: drag.kind.includes('w') ? anchorX - w : anchorX,
        y: drag.kind.includes('n') ? anchorY - h : anchorY,
      };
    }
    setCrop(next);
  };

  const onPointerUp = () => {
    if (dragRef.current && dims) {
      syncOutputsToCrop(crop, dims);
      setResultSafe(null);
    }
    dragRef.current = null;
  };

  const editWidth = (v: string) => {
    setOutW(v);
    const n = Number(v);
    if (lock && cropPx && Number.isFinite(n) && n > 0) {
      setOutH(String(Math.max(1, Math.round(n * (cropPx.h / cropPx.w)))));
    }
    if (cropPx && Number.isFinite(n) && n > 0) setPercent(Math.round((n / cropPx.w) * 100));
  };
  const editHeight = (v: string) => {
    setOutH(v);
    const n = Number(v);
    if (lock && cropPx && Number.isFinite(n) && n > 0) {
      setOutW(String(Math.max(1, Math.round(n * (cropPx.w / cropPx.h)))));
    }
    if (cropPx && Number.isFinite(n) && n > 0) setPercent(Math.round((n / cropPx.h) * 100));
  };
  const editPercent = (p: number) => {
    setPercent(p);
    if (!cropPx) return;
    setOutW(String(Math.max(1, Math.round(cropPx.w * (p / 100)))));
    setOutH(String(Math.max(1, Math.round(cropPx.h * (p / 100)))));
  };

  const apply = async () => {
    const img = imgRef.current;
    if (!img || !dims || !cropPx) return;
    const w = Math.round(Number(outW));
    const h = Math.round(Number(outH));
    if (!Number.isFinite(w) || !Number.isFinite(h) || w < 1 || h < 1 || w > 12000 || h > 12000) {
      setError('Enter an output width and height between 1 and 12000 pixels.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas is not available in this browser.');
      if (format === 'image/jpeg') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
      }
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, cropPx.x, cropPx.y, cropPx.w, cropPx.h, 0, 0, w, h);
      const blob = await canvasToBlob(canvas, format, format === 'image/png' ? undefined : quality / 100);
      if (blob.type !== format) throw new Error('This browser cannot encode that format. Try PNG.');
      setResultSafe({ blob, url: URL.createObjectURL(blob), w, h });
      toast('Result ready');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not create the result.');
    } finally {
      setBusy(false);
    }
  };

  const ext = FORMATS.find((f) => f.value === format)?.ext ?? 'png';
  const handleCls =
    'absolute z-10 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-violet-600 shadow touch-none cursor-nwse-resize';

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
                  Original {dims?.w} × {dims?.h} px · {formatBytes(file.size)}
                  {cropPx && <> · crop selection {cropPx.w} × {cropPx.h} px</>}
                </p>
              </div>
              <button type="button" className="btn-secondary" onClick={clear}>
                <RotateCcw className="h-4 w-4" /> Clear / new image
              </button>
            </div>

            <div>
              <span className="label">Aspect ratio — drag the box to move, drag corners to resize</span>
              <div className="flex flex-wrap gap-2">
                {ASPECTS.map((a) => (
                  <button key={a.label} type="button"
                    className={`chip ${aspect === a.label ? 'chip-active' : ''}`}
                    onClick={() => pickAspect(a.label, a.ratio)}>
                    {a.label}
                  </button>
                ))}
              </div>
            </div>

            <div ref={wrapRef} className="relative mx-auto w-fit max-w-full select-none overflow-hidden rounded-xl">
              <img src={url} alt="Image to crop" draggable={false}
                className="block max-h-[520px] w-auto max-w-full" />
              {/* dimmed area outside crop */}
              <div className="pointer-events-none absolute inset-0" aria-hidden>
                <div className="absolute left-0 top-0 w-full bg-black/50" style={{ height: `${crop.y * 100}%` }} />
                <div className="absolute bottom-0 left-0 w-full bg-black/50" style={{ height: `${(1 - crop.y - crop.h) * 100}%` }} />
                <div className="absolute left-0 bg-black/50"
                  style={{ top: `${crop.y * 100}%`, height: `${crop.h * 100}%`, width: `${crop.x * 100}%` }} />
                <div className="absolute right-0 bg-black/50"
                  style={{ top: `${crop.y * 100}%`, height: `${crop.h * 100}%`, width: `${(1 - crop.x - crop.w) * 100}%` }} />
              </div>
              <div
                role="slider" aria-label="Crop area. Drag to move."
                className="absolute cursor-move touch-none border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.4)]"
                style={{
                  left: `${crop.x * 100}%`, top: `${crop.y * 100}%`,
                  width: `${crop.w * 100}%`, height: `${crop.h * 100}%`,
                }}
                onPointerDown={onPointerDown('move')}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
              >
                <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3" aria-hidden>
                  {Array.from({ length: 9 }).map((_, i) => (
                    <div key={i} className="border-white/30 [&:not(:nth-child(3n))]:border-r [&:nth-child(-n+6)]:border-b" />
                  ))}
                </div>
                {(['nw', 'ne', 'sw', 'se'] as const).map((corner) => (
                  <span key={corner} aria-hidden className={handleCls}
                    style={{
                      left: corner.includes('w') ? 0 : '100%',
                      top: corner.includes('n') ? 0 : '100%',
                      cursor: corner === 'nw' || corner === 'se' ? 'nwse-resize' : 'nesw-resize',
                    }}
                    onPointerDown={onPointerDown(corner)}
                    onPointerMove={onPointerMove}
                    onPointerUp={onPointerUp}
                    onPointerCancel={onPointerUp}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="panel space-y-4">
            <div className="grid gap-4 sm:grid-cols-[1fr_auto_1fr] sm:items-end">
              <div>
                <label className="label" htmlFor="irc-w">Output width (px)</label>
                <input id="irc-w" type="number" min={1} max={12000} inputMode="numeric"
                  className="input" value={outW} onChange={(e) => editWidth(e.target.value)} />
              </div>
              <button type="button" onClick={() => setLock((v) => !v)}
                aria-pressed={lock} title={lock ? 'Aspect ratio locked' : 'Aspect ratio unlocked'}
                className={`chip justify-center ${lock ? 'chip-active' : ''}`}>
                {lock ? <Link2 className="h-4 w-4" /> : <Link2Off className="h-4 w-4" />}
                {lock ? 'Locked' : 'Unlocked'}
              </button>
              <div>
                <label className="label" htmlFor="irc-h">Output height (px)</label>
                <input id="irc-h" type="number" min={1} max={12000} inputMode="numeric"
                  className="input" value={outH} onChange={(e) => editHeight(e.target.value)} />
              </div>
            </div>

            <div>
              <label className="label" htmlFor="irc-pct">Scale — {percent}% of crop size</label>
              <input id="irc-pct" type="range" min={5} max={200} value={clamp(percent, 5, 200)}
                onChange={(e) => editPercent(Number(e.target.value))} className="w-full" />
            </div>

            <div className="flex flex-wrap items-end gap-6">
              <div>
                <span className="label">Export format</span>
                <div className="flex flex-wrap gap-2">
                  {FORMATS.map((f) => (
                    <button key={f.value} type="button"
                      className={`chip ${format === f.value ? 'chip-active' : ''}`}
                      onClick={() => { setFormat(f.value); setResultSafe(null); }}>
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>
              {format !== 'image/png' && (
                <div className="min-w-44 flex-1">
                  <label className="label" htmlFor="irc-q">Quality — {quality}%</label>
                  <input id="irc-q" type="range" min={10} max={100} value={quality}
                    onChange={(e) => { setQuality(Number(e.target.value)); setResultSafe(null); }} className="w-full" />
                </div>
              )}
            </div>

            <button type="button" className="btn-primary" disabled={busy} onClick={apply}>
              <Crop className="h-4 w-4" /> Apply crop &amp; resize
            </button>
          </div>

          {busy && <LoadingSpinner label="Working…" />}

          {result && (
            <div className="panel space-y-3">
              <p className="label">
                Result — {result.w} × {result.h} px · {formatBytes(result.blob.size)}
                {dims && <> (original {dims.w} × {dims.h} px)</>}
              </p>
              <img src={result.url} alt="Cropped and resized result"
                className="mx-auto max-h-96 w-auto max-w-full rounded-xl" />
              <DownloadButton label={`Download ${ext.toUpperCase()}`}
                onClick={() => {
                  downloadBlob(result.blob, `${baseName(file.name)}-${result.w}x${result.h}.${ext}`);
                  toast('Download started');
                }} />
            </div>
          )}
        </>
      )}

      {error && (
        <p className="flex items-start gap-2 rounded-2xl border border-red-300 bg-red-50 p-4 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300" role="alert">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> {error}
        </p>
      )}
    </div>
  );
}
