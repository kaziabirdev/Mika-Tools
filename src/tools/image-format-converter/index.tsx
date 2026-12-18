import { useCallback, useEffect, useRef, useState } from 'react';
import JSZip from 'jszip';
import { AlertTriangle, Archive, CheckCircle2, FileImage, Trash2, X } from 'lucide-react';
import { DownloadButton, Dropzone, LoadingSpinner, useToast } from '../../components/ui/primitives';
import { baseName, canvasToBlob, downloadBlob, formatBytes, loadImage } from '../../lib/utils';

type Format = 'image/png' | 'image/jpeg' | 'image/webp';
type Status = 'idle' | 'converting' | 'done' | 'error';

const FORMATS: { value: Format; label: string; ext: string }[] = [
  { value: 'image/png', label: 'PNG', ext: 'png' },
  { value: 'image/jpeg', label: 'JPEG', ext: 'jpg' },
  { value: 'image/webp', label: 'WebP', ext: 'webp' },
];

interface Item {
  id: number;
  file: File;
  thumbUrl: string;
  status: Status;
  result: Blob | null;
  resultUrl: string;
  width: number | null;
  height: number | null;
  error: string;
}

let nextId = 1;

export default function ImageFormatConverter() {
  const toast = useToast();
  const [items, setItems] = useState<Item[]>([]);
  const [format, setFormat] = useState<Format>('image/png');
  const [quality, setQuality] = useState(90);
  const [converting, setConverting] = useState(false);
  const [zipping, setZipping] = useState(false);
  const itemsRef = useRef<Item[]>([]);
  itemsRef.current = items;

  const revokeItem = (it: Item) => {
    URL.revokeObjectURL(it.thumbUrl);
    if (it.resultUrl) URL.revokeObjectURL(it.resultUrl);
  };

  useEffect(() => () => { itemsRef.current.forEach(revokeItem); }, []);

  const addFiles = (files: File[]) => {
    const newItems: Item[] = files.map((file) => {
      const isImage = file.type.startsWith('image/');
      return {
        id: nextId++,
        file,
        thumbUrl: URL.createObjectURL(file),
        status: isImage ? 'idle' : 'error',
        result: null,
        resultUrl: '',
        width: null,
        height: null,
        error: isImage ? '' : 'Not an image file — skipped.',
      };
    });
    setItems((prev) => [...prev, ...newItems]);
  };

  const clearResults = useCallback(() => {
    setItems((prev) => prev.map((it) => {
      if (it.resultUrl) URL.revokeObjectURL(it.resultUrl);
      return it.status === 'error' && !it.file.type.startsWith('image/')
        ? it
        : { ...it, status: 'idle' as Status, result: null, resultUrl: '', error: '' };
    }));
  }, []);

  const changeFormat = (f: Format) => { setFormat(f); clearResults(); };
  const changeQuality = (q: number) => { setQuality(q); clearResults(); };

  const removeItem = (id: number) => {
    setItems((prev) => {
      const it = prev.find((x) => x.id === id);
      if (it) revokeItem(it);
      return prev.filter((x) => x.id !== id);
    });
  };

  const clearAll = () => {
    itemsRef.current.forEach(revokeItem);
    setItems([]);
  };

  const convertOne = async (item: Item): Promise<Item> => {
    try {
      const img = await loadImage(item.file);
      const w = img.naturalWidth;
      const h = img.naturalHeight;
      if (!w || !h) throw new Error('Image has no readable dimensions (some SVGs need an explicit width/height).');
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas is not available in this browser.');
      if (format === 'image/jpeg') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
      }
      ctx.drawImage(img, 0, 0);
      const blob = await canvasToBlob(canvas, format, format === 'image/png' ? undefined : quality / 100);
      if (blob.type !== format) {
        throw new Error(`This browser cannot encode ${FORMATS.find((f) => f.value === format)?.label}. Try PNG instead.`);
      }
      return {
        ...item, status: 'done', result: blob, resultUrl: URL.createObjectURL(blob),
        width: w, height: h, error: '',
      };
    } catch (e) {
      return {
        ...item, status: 'error', result: null, resultUrl: '',
        error: e instanceof Error ? e.message : 'Conversion failed for this file.',
      };
    }
  };

  const convertAll = async () => {
    const pending = itemsRef.current.filter((it) => it.file.type.startsWith('image/'));
    if (pending.length === 0) { toast('Add at least one image first'); return; }
    setConverting(true);
    setItems((prev) => prev.map((it) => {
      if (it.resultUrl) URL.revokeObjectURL(it.resultUrl);
      return it.file.type.startsWith('image/')
        ? { ...it, status: 'converting' as Status, result: null, resultUrl: '', error: '' }
        : it;
    }));
    let ok = 0;
    let failed = 0;
    for (const item of pending) {
      const done = await convertOne({ ...item, resultUrl: '' });
      if (done.status === 'done') ok++; else failed++;
      setItems((prev) => prev.map((it) => (it.id === done.id ? done : it)));
    }
    setConverting(false);
    toast(failed ? `Converted ${ok}, ${failed} failed` : `Converted ${ok} image${ok === 1 ? '' : 's'}`);
  };

  const ext = FORMATS.find((f) => f.value === format)?.ext ?? 'png';
  const outName = (file: File) => `${baseName(file.name)}.${ext}`;
  const doneItems = items.filter((it) => it.status === 'done' && it.result);

  const downloadZip = async () => {
    if (doneItems.length === 0) return;
    setZipping(true);
    try {
      const zip = new JSZip();
      const used = new Map<string, number>();
      for (const it of doneItems) {
        let name = outName(it.file);
        const count = used.get(name) ?? 0;
        used.set(name, count + 1);
        if (count > 0) name = `${baseName(it.file.name)}-${count + 1}.${ext}`;
        zip.file(name, it.result as Blob);
      }
      const blob = await zip.generateAsync({ type: 'blob' });
      downloadBlob(blob, `converted-images-${ext}.zip`);
      toast('ZIP download started');
    } catch {
      toast('Could not create the ZIP — try downloading files individually');
    } finally {
      setZipping(false);
    }
  };

  const totalIn = items.reduce((s, it) => s + it.file.size, 0);
  const totalOut = doneItems.reduce((s, it) => s + (it.result?.size ?? 0), 0);

  return (
    <div className="space-y-5">
      <Dropzone accept="image/*" multiple onFiles={addFiles}
        hint="Drop multiple images (JPEG, PNG, WebP, GIF, BMP, SVG…). Processed locally — nothing is uploaded." />

      <div className="panel space-y-4">
        <div className="flex flex-wrap items-end gap-6">
          <div>
            <span className="label">Convert to</span>
            <div className="flex flex-wrap gap-2">
              {FORMATS.map((f) => (
                <button key={f.value} type="button"
                  className={`chip ${format === f.value ? 'chip-active' : ''}`}
                  onClick={() => changeFormat(f.value)}>
                  {f.label}
                </button>
              ))}
            </div>
          </div>
          <div className="min-w-48 flex-1">
            <label className="label" htmlFor="ifc-quality">
              Quality — {quality}%{format === 'image/png' ? ' (PNG is lossless)' : ''}
            </label>
            <input id="ifc-quality" type="range" min={10} max={100} value={quality}
              disabled={format === 'image/png'}
              onChange={(e) => changeQuality(Number(e.target.value))} className="w-full" />
          </div>
        </div>
        <p className="text-sm opacity-60">
          {format === 'image/jpeg' && 'Note: JPEG has no transparency — transparent areas become white. '}
          {format === 'image/png' && 'PNG keeps transparency and full quality, but files are larger. '}
          {format === 'image/webp' && 'WebP keeps transparency with much smaller files than PNG. '}
          Animated GIF/WebP files convert using their first frame.
        </p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-primary" disabled={items.length === 0 || converting} onClick={convertAll}>
            <FileImage className="h-4 w-4" />
            {converting ? 'Converting…' : `Convert ${items.length} image${items.length === 1 ? '' : 's'}`}
          </button>
          <button type="button" className="btn-secondary" disabled={doneItems.length === 0 || zipping} onClick={downloadZip}>
            <Archive className="h-4 w-4" /> {zipping ? 'Zipping…' : `Download all as ZIP (${doneItems.length})`}
          </button>
          <button type="button" className="btn-secondary" disabled={items.length === 0 || converting} onClick={clearAll}>
            <Trash2 className="h-4 w-4" /> Clear all
          </button>
        </div>
      </div>

      {converting && <LoadingSpinner label="Converting images…" />}

      {items.length === 0 ? (
        <p className="text-sm opacity-60">No images yet — add some above to convert them in batch.</p>
      ) : (
        <>
          <p className="text-sm opacity-70">
            {items.length} file{items.length === 1 ? '' : 's'} · {formatBytes(totalIn)} total
            {doneItems.length > 0 && <> · converted {doneItems.length} → {formatBytes(totalOut)}</>}
          </p>
          <ul className="space-y-3">
            {items.map((it) => (
              <li key={it.id} className="panel flex flex-wrap items-center gap-4 !p-4">
                <img src={it.thumbUrl} alt="" className="h-16 w-16 shrink-0 rounded-xl object-cover"
                  onError={(e) => { (e.target as HTMLImageElement).style.visibility = 'hidden'; }} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{it.file.name}</p>
                  <p className="text-sm opacity-60">
                    {formatBytes(it.file.size)}
                    {it.width && it.height ? ` · ${it.width} × ${it.height} px` : ''}
                    {it.status === 'done' && it.result && (
                      <> → <strong>{outName(it.file)}</strong> · {formatBytes(it.result.size)}</>
                    )}
                  </p>
                  {it.status === 'done' && (
                    <p className="flex items-center gap-1 text-sm text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="h-4 w-4" /> Converted
                    </p>
                  )}
                  {it.status === 'converting' && <p className="text-sm opacity-60">Converting…</p>}
                  {it.status === 'idle' && <p className="text-sm opacity-60">Ready to convert</p>}
                  {it.status === 'error' && (
                    <p className="flex items-start gap-1 text-sm text-red-600 dark:text-red-400">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> {it.error}
                    </p>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {it.status === 'done' && it.result && (
                    <DownloadButton label="Download"
                      onClick={() => downloadBlob(it.result as Blob, outName(it.file))} />
                  )}
                  <button type="button" aria-label={`Remove ${it.file.name}`}
                    className="btn-secondary !px-3" onClick={() => removeItem(it.id)}>
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
