import { useCallback, useState, type ReactNode } from 'react';
import { PDFDocument } from 'pdf-lib';
import { CircleAlert, CircleCheck, Eraser, FileText } from 'lucide-react';
import { Dropzone, LoadingSpinner } from './ui/primitives';
import { downloadBlob, formatBytes } from '../lib/utils';

/* Shared primitives for the Batch 6 PDF tools. All processing is local. */

export interface PdfSource {
  name: string;
  size: number;
  pageCount: number;
  bytes: Uint8Array;
  pageSizes: { width: number; height: number; rotation: number }[];
}

export type RangeResult = { pages: number[]; error: null } | { pages: []; error: string };

/** Parse "1-3, 5, 7-9" into de-duplicated 1-based page numbers, order preserved. */
export function parseRanges(input: string, totalPages: number): RangeResult {
  const trimmed = input.trim();
  if (!trimmed) return { pages: [], error: 'Enter at least one page or range, e.g. 1-3, 5, 7-9.' };
  const pages: number[] = [];
  const seen = new Set<number>();
  for (const raw of trimmed.split(',')) {
    const token = raw.trim();
    if (!token) return { pages: [], error: 'There is an empty entry (check for a double or trailing comma).' };
    const m = token.match(/^(\d+)\s*(?:-\s*(\d+))?$/);
    if (!m) return { pages: [], error: `"${token}" is not a valid page or range. Use numbers and hyphens only, e.g. 1-3, 5, 7-9.` };
    const start = Number(m[1]);
    const end = m[2] === undefined ? start : Number(m[2]);
    if (start < 1 || end < 1) return { pages: [], error: `Page numbers start at 1 — "${token}" is not valid.` };
    if (end < start) return { pages: [], error: `Range "${token}" is reversed (${start} comes after ${end}). Did you mean ${end}-${start}?` };
    if (start > totalPages || end > totalPages)
      return { pages: [], error: `"${token}" is out of range — this PDF only has ${totalPages} page${totalPages > 1 ? 's' : ''}.` };
    for (let p = start; p <= end; p++) if (!seen.has(p)) { seen.add(p); pages.push(p); }
  }
  if (!pages.length) return { pages: [], error: 'No pages selected.' };
  return { pages, error: null };
}

export function pdfError(err: unknown, verb: string): string {
  const msg = err instanceof Error ? err.message : '';
  if (/encrypt|password/i.test(msg))
    return `This PDF is password-protected / encrypted, so it cannot be ${verb} here. Remove its password first, then try again.`;
  if (msg && !/Failed to parse|Invalid|No PDF header|Missing PDF/i.test(msg)) return msg;
  return 'Could not read that file as a PDF. It may be corrupt or not a real PDF.';
}

export function usePdf(verb: string) {
  const [source, setSource] = useState<PdfSource | null>(null);
  const [error, setError] = useState('');
  const [reading, setReading] = useState(false);
  const [working, setWorking] = useState(false);
  const [result, setResult] = useState('');

  const onFiles = useCallback(async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setReading(true); setError(''); setResult('');
    try {
      if (file.type && file.type !== 'application/pdf' && !/\.pdf$/i.test(file.name))
        throw new Error('That is not a PDF file. Choose a .pdf file.');
      const bytes = new Uint8Array(await file.arrayBuffer());
      const doc = await PDFDocument.load(bytes);
      const pageCount = doc.getPageCount();
      if (pageCount === 0) throw new Error('This PDF has no pages.');
      const pageSizes = doc.getPages().map((p) => {
        const s = p.getSize();
        return { width: s.width, height: s.height, rotation: p.getRotation().angle };
      });
      setSource({ name: file.name, size: file.size, pageCount, bytes, pageSizes });
    } catch (err) {
      setSource(null);
      setError(pdfError(err, verb));
    } finally { setReading(false); }
  }, [verb]);

  const clear = useCallback(() => { setSource(null); setError(''); setResult(''); }, []);

  /** Run an async job that returns a success message; errors surface in the UI. */
  const run = useCallback(async (job: () => Promise<string>) => {
    setWorking(true); setResult(''); setError('');
    try {
      await new Promise((r) => requestAnimationFrame(r));
      setResult(await job());
    } catch (err) {
      setError(pdfError(err, verb));
    } finally { setWorking(false); }
  }, [verb]);

  return { source, error, setError, reading, working, result, setResult, onFiles, clear, run };
}

export type PdfState = ReturnType<typeof usePdf>;

export function PdfUpload({ pdf, hint }: { pdf: PdfState; hint?: string }) {
  if (pdf.reading) return <LoadingSpinner label="Reading PDF…" />;
  if (!pdf.source)
    return (
      <div className="space-y-3">
        <Dropzone accept="application/pdf,.pdf" onFiles={pdf.onFiles}
          hint={hint ?? 'One PDF — processed locally, nothing is uploaded.'} />
        {pdf.error && <ErrorNote text={pdf.error} />}
      </div>
    );
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-neutral-200 px-4 py-3 dark:border-neutral-800">
      <FileText className="h-6 w-6 shrink-0 text-red-500" />
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">{pdf.source.name}</p>
        <p className="text-sm opacity-60">
          {pdf.source.pageCount} page{pdf.source.pageCount > 1 ? 's' : ''} · {formatBytes(pdf.source.size)}
        </p>
      </div>
      <button type="button" onClick={pdf.clear} className="btn-secondary">
        <Eraser className="h-4 w-4" /> Clear
      </button>
    </div>
  );
}

export function ErrorNote({ text }: { text: string }) {
  return (
    <p className="flex items-start gap-2 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300" role="alert">
      <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" /> {text}
    </p>
  );
}

export function ResultNote({ text }: { text: string }) {
  if (!text) return null;
  return (
    <p className="flex items-start gap-2 rounded-xl bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300" role="status">
      <CircleCheck className="mt-0.5 h-4 w-4 shrink-0" /> {text}
    </p>
  );
}

/** Standard footer: error + result notes under the controls. */
export function PdfNotes({ pdf }: { pdf: PdfState }) {
  return (
    <>
      {pdf.source && pdf.error && <ErrorNote text={pdf.error} />}
      <ResultNote text={pdf.result} />
    </>
  );
}

export function downloadPdf(bytes: Uint8Array, name: string): string {
  downloadBlob(new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' }), name);
  return `Downloaded ${name} (${formatBytes(bytes.length)}).`;
}

/** Page-range text input with live validation message. */
export function RangeInput({ label, value, onChange, total, placeholder }: {
  label: string; value: string; onChange: (v: string) => void; total: number; placeholder?: string;
}) {
  const parsed = value.trim() ? parseRanges(value, total) : null;
  return (
    <div>
      <label className="label" htmlFor={label}>{label}</label>
      <input id={label} className="input" value={value} placeholder={placeholder ?? 'e.g. 1-3, 5, 7-9'}
        onChange={(e) => onChange(e.target.value)} inputMode="numeric" />
      {parsed?.error
        ? <p className="mt-1 text-sm text-red-600 dark:text-red-400">{parsed.error}</p>
        : parsed && <p className="mt-1 text-sm opacity-60">{parsed.pages.length} page{parsed.pages.length > 1 ? 's' : ''} selected: {parsed.pages.slice(0, 30).join(', ')}{parsed.pages.length > 30 ? '…' : ''}</p>}
    </div>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <span className="label">{label}</span>
      {children}
    </div>
  );
}
