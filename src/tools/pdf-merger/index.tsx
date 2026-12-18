import { useCallback, useRef, useState, type DragEvent } from 'react';
import { PDFDocument } from 'pdf-lib';
import {
  ArrowDown, ArrowUp, CircleAlert, CircleCheck, Eraser, FileText,
  GripVertical, Merge, Trash2, X,
} from 'lucide-react';
import { Dropzone, LoadingSpinner, useToast } from '../../components/ui/primitives';
import { downloadBlob, formatBytes } from '../../lib/utils';

interface PdfItem {
  id: number;
  name: string;
  size: number;
  pageCount: number;
  bytes: Uint8Array;
}

interface FileError {
  id: number;
  name: string;
  message: string;
}

let nextId = 1;

function describePdfError(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err);
  if (/encrypt/i.test(msg)) {
    return 'This PDF is password-protected / encrypted, so it cannot be merged here. Remove its password first, then try again.';
  }
  return 'Could not read this file as a PDF. It may be corrupt or not a real PDF.';
}

export default function PdfMerger() {
  const toast = useToast();
  const [items, setItems] = useState<PdfItem[]>([]);
  const [errors, setErrors] = useState<FileError[]>([]);
  const [reading, setReading] = useState(0);
  const [merging, setMerging] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number; label: string } | null>(null);
  const [result, setResult] = useState<{ pages: number; size: number } | null>(null);
  const dragIndex = useRef<number | null>(null);
  const [dragOver, setDragOver] = useState<number | null>(null);

  const totalPages = items.reduce((sum, i) => sum + i.pageCount, 0);
  const totalSize = items.reduce((sum, i) => sum + i.size, 0);

  const onFiles = useCallback(async (files: File[]) => {
    setResult(null);
    setReading((n) => n + files.length);
    for (const file of files) {
      const id = nextId++;
      try {
        if (file.type && file.type !== 'application/pdf' && !/\.pdf$/i.test(file.name)) {
          throw new Error('not-pdf');
        }
        const bytes = new Uint8Array(await file.arrayBuffer());
        const doc = await PDFDocument.load(bytes);
        const pageCount = doc.getPageCount();
        if (pageCount === 0) throw new Error('empty');
        setItems((prev) => [...prev, { id, name: file.name, size: file.size, pageCount, bytes }]);
      } catch (err) {
        const message =
          err instanceof Error && err.message === 'not-pdf'
            ? 'Not a PDF file — only .pdf files can be merged.'
            : err instanceof Error && err.message === 'empty'
              ? 'This PDF has no pages.'
              : describePdfError(err);
        setErrors((prev) => [...prev, { id, name: file.name, message }]);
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
    setResult(null);
  };

  const onDragStart = (index: number) => { dragIndex.current = index; };
  const onDragOverItem = (e: DragEvent, index: number) => {
    e.preventDefault();
    setDragOver(index);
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
    setResult(null);
  };

  const remove = (id: number) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
    setResult(null);
  };

  const clear = () => {
    setItems([]);
    setErrors([]);
    setResult(null);
    setProgress(null);
  };

  const merge = async () => {
    if (items.length === 0 || merging) return;
    setMerging(true);
    setResult(null);
    try {
      const out = await PDFDocument.create();
      for (let i = 0; i < items.length; i++) {
        setProgress({ done: i, total: items.length, label: `Adding ${items[i].name}…` });
        // Let the progress UI paint before the (synchronous) copy work.
        await new Promise((r) => requestAnimationFrame(r));
        const src = await PDFDocument.load(items[i].bytes);
        const pages = await out.copyPages(src, src.getPageIndices());
        pages.forEach((p) => out.addPage(p));
      }
      setProgress({ done: items.length, total: items.length, label: 'Writing merged.pdf…' });
      await new Promise((r) => requestAnimationFrame(r));
      const bytes = await out.save();
      const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' });
      downloadBlob(blob, 'merged.pdf');
      setResult({ pages: out.getPageCount(), size: blob.size });
      toast('Merged PDF downloaded');
    } catch (err) {
      toast('Merge failed');
      setErrors((prev) => [
        ...prev,
        { id: nextId++, name: 'Merge', message: `Merging failed: ${describePdfError(err)}` },
      ]);
    } finally {
      setMerging(false);
      setProgress(null);
    }
  };

  return (
    <div className="space-y-5">
      <Dropzone
        accept="application/pdf,.pdf"
        multiple
        onFiles={onFiles}
        hint="Drop two or more PDF files. They are merged in the order listed below — nothing is uploaded."
      />

      {reading > 0 && <LoadingSpinner label={`Reading ${reading} file${reading > 1 ? 's' : ''}…`} />}

      {errors.length > 0 && (
        <div className="space-y-2" role="alert">
          {errors.map((e) => (
            <div
              key={e.id}
              className="flex items-start gap-2 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200"
            >
              <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
              <p className="min-w-0 flex-1">
                <span className="font-semibold break-all">{e.name}</span> — {e.message}
              </p>
              <button
                type="button"
                aria-label={`Dismiss error for ${e.name}`}
                onClick={() => setErrors((prev) => prev.filter((x) => x.id !== e.id))}
                className="shrink-0 rounded-full p-0.5 hover:bg-red-100 dark:hover:bg-red-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {items.length === 0 && reading === 0 ? (
        <div className="panel text-center text-sm opacity-70">
          No PDFs yet. Add files above — each one will show its page count, and you can reorder
          them before merging.
        </div>
      ) : (
        items.length > 0 && (
          <section className="panel space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-semibold">
                {items.length} file{items.length > 1 ? 's' : ''} · {totalPages} page
                {totalPages > 1 ? 's' : ''} · {formatBytes(totalSize)}
              </h2>
              <span className="text-xs opacity-60">Drag rows or use the arrows to reorder</span>
            </div>
            <ol className="space-y-2">
              {items.map((item, index) => (
                <li
                  key={item.id}
                  draggable
                  onDragStart={() => onDragStart(index)}
                  onDragOver={(e) => onDragOverItem(e, index)}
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
                  <FileText className="h-5 w-5 shrink-0 text-red-500" aria-hidden />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium" title={item.name}>{item.name}</p>
                    <p className="text-xs opacity-60">
                      {item.pageCount} page{item.pageCount > 1 ? 's' : ''} · {formatBytes(item.size)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button type="button" aria-label={`Move ${item.name} up`} disabled={index === 0}
                      onClick={() => move(index, -1)}
                      className="rounded-lg p-1.5 hover:bg-neutral-200 disabled:opacity-30 dark:hover:bg-neutral-700">
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button type="button" aria-label={`Move ${item.name} down`} disabled={index === items.length - 1}
                      onClick={() => move(index, 1)}
                      className="rounded-lg p-1.5 hover:bg-neutral-200 disabled:opacity-30 dark:hover:bg-neutral-700">
                      <ArrowDown className="h-4 w-4" />
                    </button>
                    <button type="button" aria-label={`Remove ${item.name}`}
                      onClick={() => remove(item.id)}
                      className="rounded-lg p-1.5 text-red-600 hover:bg-red-100 dark:text-red-400 dark:hover:bg-red-950">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ol>

            {items.length === 1 && (
              <p className="text-sm text-amber-600 dark:text-amber-400">
                Add at least one more PDF to merge — or merge this one alone to re-save it.
              </p>
            )}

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
              <p className="flex items-center gap-2 text-sm font-medium text-emerald-600 dark:text-emerald-400" role="status">
                <CircleCheck className="h-4 w-4" />
                Downloaded merged.pdf — {result.pages} pages, {formatBytes(result.size)}.
              </p>
            )}

            <div className="flex flex-wrap gap-2 pt-1">
              <button type="button" className="btn-primary" disabled={merging || reading > 0} onClick={merge}>
                <Merge className="h-4 w-4" />
                {merging ? 'Merging…' : `Merge ${items.length} PDF${items.length > 1 ? 's' : ''} (${totalPages} pages)`}
              </button>
              <button type="button" className="btn-secondary" disabled={merging} onClick={clear}>
                <Eraser className="h-4 w-4" /> Clear
              </button>
            </div>
          </section>
        )
      )}
    </div>
  );
}
