import { useCallback, useEffect, useRef, useState } from 'react';
import imageCompression from 'browser-image-compression';
import { AlertTriangle, ImagePlus, RotateCcw, SlidersHorizontal, Target } from 'lucide-react';
import { DownloadButton, Dropzone, LoadingSpinner, useToast } from '../../components/ui/primitives';
import { baseName, canvasToBlob, downloadBlob, formatBytes, loadImage } from '../../lib/utils';

type Format = 'image/jpeg' | 'image/webp' | 'image/png';
type Mode = 'quality' | 'target';

const FORMATS: { value: Format; label: string; ext: string }[] = [
  { value: 'image/jpeg', label: 'JPEG', ext: 'jpg' },
  { value: 'image/webp', label: 'WebP', ext: 'webp' },
  { value: 'image/png', label: 'PNG', ext: 'png' },
];
const TARGET_PRESETS = [20, 50, 100, 200];

interface Result {
  blob: Blob;
  url: string;
  width: number;
  height: number;
  qualityUsed: number | null;
  note: string;
}

function encodeAt(img: HTMLImageElement, scale: number, format: Format, quality: number): Promise<Blob> {
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return Promise.reject(new Error('Canvas is not available in this browser.'));
  if (format === 'image/jpeg') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, w, h);
  return canvasToBlob(canvas, format, format === 'image/png' ? undefined : quality).then((blob) => {
    if (blob.type !== format) {
      throw new Error(`This browser cannot encode ${format === 'image/webp' ? 'WebP' : format}. Try JPEG or PNG instead.`);
    }
    return blob;
  });
}

export default function ImageCompressor() {
  const toast = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [origUrl, setOrigUrl] = useState('');
  const [dims, setDims] = useState<{ w: number; h: number } | null>(null);
  const [mode, setMode] = useState<Mode>('quality');
  const [quality, setQuality] = useState(80);
  const [format, setFormat] = useState<Format>('image/jpeg');
  const [targetKB, setTargetKB] = useState(100);
  const [customKB, setCustomKB] = useState('');
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const imgRef = useRef<HTMLImageElement | null>(null);
  const runIdRef = useRef(0);
  const origUrlRef = useRef('');
  const resultUrlRef = useRef('');

  const setResultSafe = useCallback((r: Result | null) => {
    if (resultUrlRef.current) URL.revokeObjectURL(resultUrlRef.current);
    resultUrlRef.current = r?.url ?? '';
    setResult(r);
  }, []);

  useEffect(() => () => {
    if (origUrlRef.current) URL.revokeObjectURL(origUrlRef.current);
    if (resultUrlRef.current) URL.revokeObjectURL(resultUrlRef.current);
  }, []);

  const clear = useCallback(() => {
    runIdRef.current++;
    if (origUrlRef.current) URL.revokeObjectURL(origUrlRef.current);
    origUrlRef.current = '';
    imgRef.current = null;
    setFile(null);
    setOrigUrl('');
    setDims(null);
    setResultSafe(null);
    setError('');
    setBusy(false);
  }, [setResultSafe]);

  const onFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    if (!f.type.startsWith('image/')) {
      setError(`"${f.name}" is not an image file. Please choose a JPEG, PNG, WebP, GIF or similar image.`);
      return;
    }
    setError('');
    setBusy(true);
    try {
      const img = await loadImage(f);
      if (origUrlRef.current) URL.revokeObjectURL(origUrlRef.current);
      const url = URL.createObjectURL(f);
      origUrlRef.current = url;
      imgRef.current = img;
      setFile(f);
      setOrigUrl(url);
      setDims({ w: img.naturalWidth, h: img.naturalHeight });
      setResultSafe(null);
      // Default to a lossy format so quality/target controls actually
      // compress. WebP keeps PNG transparency; JPEG suits photos.
      if (f.type === 'image/png' || f.type === 'image/webp' || f.type === 'image/gif') setFormat('image/webp');
      else setFormat('image/jpeg');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not read that image.');
    } finally {
      setBusy(false);
    }
  };

  const compress = useCallback(async () => {
    const img = imgRef.current;
    if (!file || !img) return;
    const runId = ++runIdRef.current;
    setBusy(true);
    setError('');
    try {
      let blob: Blob;
      let qualityUsed: number | null = null;
      let note = '';
      let scale = 1;

      if (mode === 'quality') {
        if (format === 'image/png') {
          blob = await encodeAt(img, 1, format, 1);
          note = 'PNG is lossless — the quality slider does not apply. Try JPEG or WebP for much smaller files.';
        } else {
          qualityUsed = quality / 100;
          try {
            // Canvas encoding applies the exact requested quality.
            blob = await encodeAt(img, 1, format, qualityUsed);
          } catch (canvasError) {
            // Fall back to browser-image-compression (useWebWorker:false keeps
            // everything local — no CDN fetch for the worker script).
            try {
              blob = await imageCompression(file, {
                maxSizeMB: 1024,
                initialQuality: qualityUsed,
                fileType: format,
                alwaysKeepResolution: true,
                useWebWorker: false,
                maxIteration: 1,
              });
              if (blob.type !== format) throw canvasError;
            } catch {
              throw canvasError;
            }
          }
        }
      } else {
        const targetBytes = Math.max(1, Math.round(targetKB * 1024));
        if (file.size <= targetBytes && file.type === format) {
          blob = file;
          note = `Already under ${targetKB} KB — the original file is kept as-is.`;
        } else if (format === 'image/png') {
          blob = await encodeAt(img, 1, format, 1);
          while (blob.size > targetBytes && scale > 0.02) {
            scale *= Math.max(0.5, Math.min(0.9, Math.sqrt(targetBytes / blob.size) * 0.95));
            blob = await encodeAt(img, scale, format, 1);
          }
          note = blob.size <= targetBytes
            ? 'PNG is lossless, so dimensions were reduced to reach the target. JPEG/WebP usually keep more detail at small sizes.'
            : 'Could not reach the target even after downscaling this PNG. Try JPEG or WebP.';
        } else {
          let found: { blob: Blob; q: number; scale: number } | null = null;
          let smallest: { blob: Blob; q: number; scale: number } | null = null;
          scale = 1;
          for (let attempt = 0; attempt < 12 && !found; attempt++) {
            let lo = 0.03;
            let hi = 0.98;
            let best: { blob: Blob; q: number } | null = null;
            for (let i = 0; i < 9; i++) {
              const q = (lo + hi) / 2;
              const b = await encodeAt(img, scale, format, q);
              if (!smallest || b.size < smallest.blob.size) smallest = { blob: b, q, scale };
              if (b.size <= targetBytes) {
                best = { blob: b, q };
                lo = q;
              } else {
                hi = q;
              }
            }
            if (best) {
              found = { ...best, scale };
            } else {
              const over = smallest && smallest.scale === scale ? smallest.blob.size : targetBytes * 2;
              const factor = Math.max(0.45, Math.min(0.85, Math.sqrt(targetBytes / over) * 0.92));
              const next = scale * factor;
              if (Math.round(img.naturalWidth * next) < 16 || Math.round(img.naturalHeight * next) < 16) break;
              scale = next;
            }
          }
          const chosen = found ?? smallest;
          if (!chosen) throw new Error('Compression failed. Try a different format or a larger target.');
          blob = chosen.blob;
          qualityUsed = chosen.q;
          scale = chosen.scale;
          if (!found) note = `Could not quite reach ${targetKB} KB — this is the smallest result achievable.`;
          else if (scale < 1) note = `Dimensions were reduced to ${Math.round(scale * 100)}% so the file fits under ${targetKB} KB.`;
        }
      }

      if (runId !== runIdRef.current) return;
      const outImg = await loadImage(blob).catch(() => null);
      if (runId !== runIdRef.current) return;
      setResultSafe({
        blob,
        url: URL.createObjectURL(blob),
        width: outImg?.naturalWidth ?? Math.round(img.naturalWidth * scale),
        height: outImg?.naturalHeight ?? Math.round(img.naturalHeight * scale),
        qualityUsed,
        note,
      });
    } catch (e) {
      if (runId === runIdRef.current) {
        setError(e instanceof Error ? e.message : 'Compression failed. Please try another image or format.');
        setResultSafe(null);
      }
    } finally {
      if (runId === runIdRef.current) setBusy(false);
    }
  }, [file, mode, quality, format, targetKB, setResultSafe]);

  useEffect(() => {
    if (!file) return;
    const t = setTimeout(() => { void compress(); }, 350);
    return () => clearTimeout(t);
  }, [file, compress]);

  const ext = FORMATS.find((f) => f.value === format)?.ext ?? 'jpg';
  const savedPct = file && result ? Math.round((1 - result.blob.size / file.size) * 100) : null;

  const applyCustom = () => {
    const v = Number(customKB);
    if (!Number.isFinite(v) || v < 1 || v > 102400) {
      toast('Enter a target between 1 and 102400 KB');
      return;
    }
    setTargetKB(Math.round(v));
  };

  return (
    <div className="space-y-5">
      {!file ? (
        <Dropzone accept="image/*" onFiles={onFiles} hint="JPEG, PNG, WebP, GIF… Processed locally — nothing is uploaded." />
      ) : (
        <>
          <div className="panel space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate font-semibold">{file.name}</p>
                <p className="text-sm opacity-60">
                  {formatBytes(file.size)}{dims ? ` · ${dims.w} × ${dims.h} px` : ''}
                </p>
              </div>
              <button type="button" className="btn-secondary" onClick={clear}>
                <RotateCcw className="h-4 w-4" /> New image
              </button>
            </div>

            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Compression mode">
              <button type="button" role="tab" aria-selected={mode === 'quality'}
                className={`chip ${mode === 'quality' ? 'chip-active' : ''}`} onClick={() => setMode('quality')}>
                <SlidersHorizontal className="h-4 w-4" /> By quality
              </button>
              <button type="button" role="tab" aria-selected={mode === 'target'}
                className={`chip ${mode === 'target' ? 'chip-active' : ''}`} onClick={() => setMode('target')}>
                <Target className="h-4 w-4" /> Exact target size
              </button>
            </div>

            {mode === 'quality' ? (
              <div>
                <label className="label" htmlFor="ic-quality">
                  Quality — {quality}%{format === 'image/png' ? ' (not used for PNG)' : ''}
                </label>
                <input id="ic-quality" type="range" min={5} max={100} value={quality}
                  disabled={format === 'image/png'}
                  onChange={(e) => setQuality(Number(e.target.value))} className="w-full" />
                <div className="flex justify-between text-xs opacity-50"><span>Smaller file</span><span>Better quality</span></div>
              </div>
            ) : (
              <div className="space-y-3">
                <span className="label">Target size (lands at or under)</span>
                <div className="flex flex-wrap items-center gap-2">
                  {TARGET_PRESETS.map((kb) => (
                    <button key={kb} type="button"
                      className={`chip ${targetKB === kb ? 'chip-active' : ''}`}
                      onClick={() => { setTargetKB(kb); setCustomKB(''); }}>
                      {kb} KB
                    </button>
                  ))}
                  <div className="flex items-center gap-2">
                    <input type="number" min={1} inputMode="numeric" placeholder="Custom KB"
                      aria-label="Custom target size in KB" value={customKB}
                      onChange={(e) => setCustomKB(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') applyCustom(); }}
                      className="input w-32" />
                    <button type="button" className="btn-secondary" onClick={applyCustom}>Set</button>
                  </div>
                </div>
                <p className="text-sm opacity-60">
                  Current target: <strong>{targetKB} KB</strong>. Quality is binary-searched first; dimensions are
                  reduced only if minimum quality is still over target.
                </p>
              </div>
            )}

            <div>
              <span className="label">Output format</span>
              <div className="flex flex-wrap gap-2">
                {FORMATS.map((f) => (
                  <button key={f.value} type="button"
                    className={`chip ${format === f.value ? 'chip-active' : ''}`}
                    onClick={() => setFormat(f.value)}>
                    {f.label}
                  </button>
                ))}
              </div>
              {format === 'image/png' && (
                <p className="mt-2 text-sm text-amber-600 dark:text-amber-400">
                  PNG is lossless, so files stay large. For photos, JPEG or WebP compress far better.
                </p>
              )}
              {format === 'image/jpeg' && (
                <p className="mt-2 text-sm opacity-60">Transparent areas become white in JPEG.</p>
              )}
            </div>
          </div>

          {busy && <LoadingSpinner label={mode === 'target' ? 'Searching for the best quality under your target…' : 'Compressing…'} />}

          {!busy && result && (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <figure className="panel">
                  <figcaption className="label">Before — {formatBytes(file.size)}{dims ? ` · ${dims.w} × ${dims.h}` : ''}</figcaption>
                  <img src={origUrl} alt="Original" className="max-h-80 w-full rounded-xl object-contain" />
                </figure>
                <figure className="panel">
                  <figcaption className="label">
                    After — {formatBytes(result.blob.size)} · {result.width} × {result.height}
                    {result.qualityUsed !== null ? ` · quality ${Math.round(result.qualityUsed * 100)}%` : ''}
                  </figcaption>
                  <img src={result.url} alt="Compressed result" className="max-h-80 w-full rounded-xl object-contain" />
                </figure>
              </div>

              <div className="panel flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm">
                  {savedPct !== null && savedPct > 0 && (
                    <><strong className="text-emerald-600 dark:text-emerald-400">{savedPct}% smaller</strong>
                    {' '}({formatBytes(file.size)} → {formatBytes(result.blob.size)})</>
                  )}
                  {savedPct !== null && savedPct <= 0 && (
                    <span className="text-amber-600 dark:text-amber-400">
                      Result is {savedPct === 0 ? 'the same size as' : `${Math.abs(savedPct)}% larger than`} the original —
                      try a lower quality or a different format.
                    </span>
                  )}
                  {mode === 'target' && (
                    <span className="block opacity-70">
                      Target {targetKB} KB — result {formatBytes(result.blob.size)}
                      {result.blob.size <= targetKB * 1024 ? ' ✓ under target' : ' (over target)'}.
                    </span>
                  )}
                  {result.note && <span className="block opacity-70">{result.note}</span>}
                </p>
                <DownloadButton
                  label={`Download ${ext.toUpperCase()}`}
                  onClick={() => {
                    downloadBlob(result.blob, `${baseName(file.name)}-compressed.${ext}`);
                    toast('Download started');
                  }}
                />
              </div>
            </div>
          )}
        </>
      )}

      {error && (
        <p className="flex items-start gap-2 rounded-2xl border border-red-300 bg-red-50 p-4 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300" role="alert">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> {error}
        </p>
      )}

      {!file && !error && (
        <p className="flex items-center gap-2 text-sm opacity-60">
          <ImagePlus className="h-4 w-4" /> Tip: use “Exact target size” for upload limits like 50 KB or 100 KB.
        </p>
      )}
    </div>
  );
}
