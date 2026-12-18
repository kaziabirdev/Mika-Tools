import { useCallback, useEffect, useRef, useState, type DragEvent } from 'react';
import { PDFDocument, type PDFImage } from 'pdf-lib';
import {
  ArrowDown, ArrowUp, CircleAlert, CircleCheck, Eraser, GripVertical,
  ImagePlus, Trash2, X,
} from 'lucide-react';
import { Dropzone, LoadingSpinner, useToast } from '../../components/ui/primitives';
import { canvasToBlob, downloadBlob, formatBytes } from '../../lib/utils';

interface ImageItem {
  id: number;
  file: File;
  url: string;
  width: number;
  height: number;
}

interface FileError {
  id: number;
  name: string;
  message: string;
}

type PageSize = 'a4' | 'letter' | 'fit';
type Orientation = 'auto' | 'portrait' | 'landscape';

// Page sizes in PDF points (1/72 inch), portrait.
const PAGE_SIZES: Record<'a4' | 'letter', { w: number; h: number; label: string }> = {
  a4: { w: 595.28, h: 841.89, label: 'A4 (210 × 297 mm)' },
  letter: { w: 612, h: 792, label: 'Letter (8.5 × 11 in)' },
};

let nextId = 1;

function kindOf(file: File): 'jpg' | 'png' | 'webp' | null {
  if (file.type === 'image/jpeg' || /\.jpe?g$/i.test(file.name)) return 'jpg';
  if (file.type === 'image/png' || /\.png$/i.test(file.name)) return 'png';
  if (file.type === 'image/webp' || /\.webp$/i.test(file.name)) return 'webp';
  return null;
}

function loadFromUrl(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode this image. It may be corrupt.'));
    img.src = url;
  });
}

/** Re-encode an image (e.g. WebP) through a canvas so pdf-lib can embed it. */
async function reencodeAsPng(url: string): Promise<Uint8Array> {
  const img = await loadFromUrl(url);
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas is not available in this browser.');
  ctx.drawImage(img, 0, 0);
  const blob = await canvasToBlob(canvas, 'image/png');
  return new Uint8Array(await blob.arrayBuffer());
}

export default function ImagesToPdf() {
  const toast = useToast();
  const [items, setItems] = useState<ImageItem[]>([]);
  const [errors, setErrors] = useState<FileError[]>([]);
  const [reading, setReading] = useState(0);
  const [pageSize, setPageSize] = useState<PageSize>('a4');
  const [orientation, setOrientation] = useState<Orientation>('auto');
  const [margin, setMargin] = useState(36);
  const [working, setWorking] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number; label: string } | null>(null);
  const [result, setResult] = useState('');
  const dragIndex = useRef<number | null>(null);
  const [dragOver, setDragOver] = useState<number | null>(null);
  const itemsRef = useRef<ImageItem[]>([]);
  itemsRef.current = items;

  // Revoke thumbnail object URLs on unmount.
  useEffect(() => () => { itemsRef.current.forEach((i) => URL.revokeObjectURL(i.url)); }, []);

  const onFiles = useCallback(async (files: File[]) => {
    setResult('');
    setReading((n) => n + files.length);
    for (const file of files) {
      const id = nextId++;
      try {
        if (!kindOf(file)) {
          throw new Error('Unsupported format — only JPG, PNG and WebP images can be added.');
        }
        const url = URL.createObjectURL(file);
        try {
          const img = await loadFromUrl(url);
          if (!img.naturalWidth || !img.naturalHeight) throw new Error('This image has no dimensions.');
          setItems((prev) => [
            ...prev,
            { id, file, url, width: img.naturalWidth, height: img.naturalHeight },
          ]);
        } catch (err) {
          URL.revokeObjectURL(url);
          throw err;
        }
      } catch (err) {
        setErrors((prev) => [
          ...prev,
          {
            id,
            name: file.name,
            message: err instanceof Error ? err.message : 'Could not read this image.',
          },
        ]);
      } finally {
        setReading((n) => Math.max(0, n - 1));
      }
    }
  }, []);

  const move = (index: number, dir: -1 | 1) => {
    setItems((prev) => {
      const target = index + dir;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
    setResult('');
  };

  const onDropItem = (index: number) => {
    const from = dragIndex.current;
    dragIndex.current = null;
    setDragOver(null);
    if (from === null || from === index) return;
    setItems((prev) => {
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(index, 0, moved);
      return next;
    });
    setResult('');
  };

  const remove = (item: ImageItem) => {
    URL.revokeObjectURL(item.url);
    setItems((prev) => prev.filter((i) => i.id !== item.id));
    setResult('');
  };

  const clear = () => {
    items.forEach((i) => URL.revokeObjectURL(i.url));
    setItems([]);
    setErrors([]);
    setResult('');
    setProgress(null);
  };

  const generate = async () => {
    if (items.length === 0 || working) return;
    setWorking(true);
    setResult('');
    const failures: FileError[] = [];
    try {
      const doc = await PDFDocument.create();
      let added = 0;
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        setProgress({ done: i, total: items.length, label: `Adding ${item.file.name}…` });
        await new Promise((r) => requestAnimationFrame(r));
        try {
          const kind = kindOf(item.file);
          let embedded: PDFImage;
          if (kind === 'jpg') {
            embedded = await doc.embedJpg(new Uint8Array(await item.file.arrayBuffer()));
          } else if (kind === 'png') {
            embedded = await doc.embedPng(new Uint8Array(await item.file.arrayBuffer()));
          } else {
            // WebP (or anything else that decoded) → PNG via canvas.
            embedded = await doc.embedPng(await reencodeAsPng(item.url));
          }

          let pageW: number;
          let pageH: number;
          if (pageSize === 'fit') {
            pageW = item.width + margin * 2;
            pageH = item.height + margin * 2;
          } else {
            const base = PAGE_SIZES[pageSize];
            const landscape =
              orientation === 'landscape' ||
              (orientation === 'auto' && item.width > item.height);
            pageW = landscape ? base.h : base.w;
            pageH = landscape ? base.w : base.h;
          }

          const availW = Math.max(1, pageW - margin * 2);
          const availH = Math.max(1, pageH - margin * 2);
          const scale = Math.min(availW / embedded.width, availH / embedded.height);
          const drawW = embedded.width * scale;
          const drawH = embedded.height * scale;
          const page = doc.addPage([pageW, pageH]);
          page.drawImage(embedded, {
            x: (pageW - drawW) / 2,
            y: (pageH - drawH) / 2,
            width: drawW,
            height: drawH,
          });
          added++;
        } catch (err) {
          failures.push({
            id: nextId++,
            name: item.file.name,
            message: `Skipped during PDF creation: ${
              err instanceof Error ? err.message : 'could not embed this image.'
            }`,
          });
        }
      }
      if (failures.length) setErrors((prev) => [...prev, ...failures]);
      if (added === 0) {
        toast('No images could be added to the PDF');
        return;
      }
      setProgress({ done: items.length, total: items.length, label: 'Writing images.pdf…' });
      await new Promise((r) => requestAnimationFrame(r));
      const bytes = await doc.save();
      downloadBlob(new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' }), 'images.pdf');
      setResult(
        `Downloaded images.pdf — ${added} page${added > 1 ? 's' : ''}, ${formatBytes(bytes.length)}` +
          (failures.length ? ` (${failures.length} image${failures.length > 1 ? 's' : ''} skipped, see errors above).` : '.'),
      );
      toast('PDF downloaded');
    } catch {
      toast('PDF creation failed');
      setErrors((prev) => [
        ...prev,
        { id: nextId++, name: 'PDF creation', message: 'Something went wrong while building the PDF. Try fewer or smaller images.' },
      ]);
    } finally {
      setWorking(false);
      setProgress(null);
    }
  };

  return (
    <div className="space-y-5">
      <Dropzone
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        multiple
        onFiles={onFiles}
        hint="Drop JPG, PNG or WebP images. Each image becomes one page — nothing is uploaded."
      />

      {reading > 0 && <LoadingSpinner label={`Reading ${reading} image${reading > 1 ? 's' : ''}…`} />}

      {errors.length > 0 && (
        <div className="space-y-2" role="alert">
          {errors.map((e) => (
            <div key={e.id}
              className="flex items-start gap-2 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
              <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
              <p className="min-w-0 flex-1">
                <span className="font-semibold break-all">{e.name}</span> — {e.message}
              </p>
              <button type="button" aria-label={`Dismiss error for ${e.name}`}
                onClick={() => setErrors((prev) => prev.filter((x) => x.id !== e.id))}
                className="shrink-0 rounded-full p-0.5 hover:bg-red-100 dark:hover:bg-red-900">
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {items.length === 0 && reading === 0 && (
        <div className="panel text-center text-sm opacity-70">
          <ImagePlus className="mx-auto mb-2 h-8 w-8 opacity-40" aria-hidden />
          No images yet. Add some above, arrange them in page order, then create the PDF.
        </div>
      )}

      {items.length > 0 && (
        <>
          <section className="panel space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-semibold">
                {items.length} image{items.length > 1 ? 's' : ''} → {items.length} page
                {items.length > 1 ? 's' : ''}
              </h2>
              <span className="text-xs opacity-60">Drag rows or use the arrows to reorder</span>
            </div>
            <ol className="space-y-2">
              {items.map((item, index) => (
                <li
                  key={item.id}
                  draggable
                  onDragStart={() => { dragIndex.current = index; }}
                  onDragOver={(e: DragEvent) => { e.preventDefault(); setDragOver(index); }}
                  onDragLeave={() => setDragOver(null)}
                  onDrop={() => onDropItem(index)}
                  onDragEnd={() => { dragIndex.current = null; setDragOver(null); }}
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 transition sm:gap-3 ${
                    dragOver === index
                      ? 'border-violet-500 bg-violet-500/10'
                      : 'border-neutral-200 bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-800/50'
                  }`}
                >
                  <GripVertical className="h-4 w-4 shrink-0 cursor-grab opacity-40" aria-hidden />
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-violet-600/10 text-xs font-bold text-violet-700 dark:text-violet-300">
                    {index + 1}
                  </span>
                  <img
                    src={item.url}
                    alt=""
                    className="h-12 w-12 shrink-0 rounded-lg border border-neutral-200 object-cover dark:border-neutral-700"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium" title={item.file.name}>{item.file.name}</p>
                    <p className="text-xs opacity-60">
                      {item.width} × {item.height} px · {formatBytes(item.file.size)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button type="button" aria-label={`Move ${item.file.name} up`} disabled={index === 0}
                      onClick={() => move(index, -1)}
                      className="rounded-lg p-1.5 hover:bg-neutral-200 disabled:opacity-30 dark:hover:bg-neutral-700">
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button type="button" aria-label={`Move ${item.file.name} down`} disabled={index === items.length - 1}
                      onClick={() => move(index, 1)}
                      className="rounded-lg p-1.5 hover:bg-neutral-200 disabled:opacity-30 dark:hover:bg-neutral-700">
                      <ArrowDown className="h-4 w-4" />
                    </button>
                    <button type="button" aria-label={`Remove ${item.file.name}`}
                      onClick={() => remove(item)}
                      className="rounded-lg p-1.5 text-red-600 hover:bg-red-100 dark:text-red-400 dark:hover:bg-red-950">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className="panel space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <span className="label" id="page-size-label">Page size</span>
                <div className="flex flex-wrap gap-2" role="group" aria-labelledby="page-size-label">
                  {(
                    [
                      ['a4', 'A4'],
                      ['letter', 'Letter'],
                      ['fit', 'Fit to image'],
                    ] as [PageSize, string][]
                  ).map(([value, label]) => (
                    <button key={value} type="button" aria-pressed={pageSize === value}
                      className={`chip ${pageSize === value ? 'chip-active' : ''}`}
                      onClick={() => { setPageSize(value); setResult(''); }}>
                      {label}
                    </button>
                  ))}
                </div>
                <p className="mt-1.5 text-xs opacity-60">
                  {pageSize === 'fit'
                    ? 'Each page matches its image size (plus margin).'
                    : PAGE_SIZES[pageSize].label}
                </p>
              </div>
              <div>
                <span className="label" id="orientation-label">Orientation</span>
                <div className="flex flex-wrap gap-2" role="group" aria-labelledby="orientation-label">
                  {(
                    [
                      ['auto', 'Auto'],
                      ['portrait', 'Portrait'],
                      ['landscape', 'Landscape'],
                    ] as [Orientation, string][]
                  ).map(([value, label]) => (
                    <button key={value} type="button" aria-pressed={orientation === value}
                      disabled={pageSize === 'fit'}
                      className={`chip disabled:cursor-not-allowed disabled:opacity-40 ${orientation === value ? 'chip-active' : ''}`}
                      onClick={() => { setOrientation(value); setResult(''); }}>
                      {label}
                    </button>
                  ))}
                </div>
                <p className="mt-1.5 text-xs opacity-60">
                  {pageSize === 'fit'
                    ? 'Not needed when fitting to the image.'
                    : 'Auto matches each image’s shape.'}
                </p>
              </div>
              <div>
                <label className="label" htmlFor="pdf-margin">
                  Margin: {margin} pt ({(margin / 72).toFixed(2)} in)
                </label>
                <input
                  id="pdf-margin"
                  type="range"
                  min={0}
                  max={72}
                  step={2}
                  value={margin}
                  onChange={(e) => { setMargin(Number(e.target.value)); setResult(''); }}
                  className="w-full"
                />
                <div className="flex justify-between text-xs opacity-60">
                  <span>None</span><span>1 inch</span>
                </div>
              </div>
            </div>

            {progress && (
              <div role="status">
                <div className="h-2 overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-pink-600 to-violet-600 transition-all"
                    style={{ width: `${progress.total ? (progress.done / progress.total) * 100 : 0}%` }}
                  />
                </div>
                <p className="mt-1.5 truncate text-xs opacity-70">{progress.label}</p>
              </div>
            )}

            {result && (
              <p className="flex items-start gap-2 text-sm font-medium text-emerald-600 dark:text-emerald-400" role="status">
                <CircleCheck className="mt-0.5 h-4 w-4 shrink-0" /> {result}
              </p>
            )}

            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn-primary" disabled={working || reading > 0} onClick={generate}>
                <ImagePlus className="h-4 w-4" />
                {working ? 'Creating PDF…' : `Create PDF (${items.length} page${items.length > 1 ? 's' : ''})`}
              </button>
              <button type="button" className="btn-secondary" disabled={working} onClick={clear}>
                <Eraser className="h-4 w-4" /> Clear
              </button>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
