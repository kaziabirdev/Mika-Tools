import { useCallback, useMemo, useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import JSZip from 'jszip';
import {
  CircleAlert, CircleCheck, Eraser, FileArchive, FileText, Scissors, X,
} from 'lucide-react';
import { Dropzone, LoadingSpinner, useToast } from '../../components/ui/primitives';
import { baseName, downloadBlob, formatBytes } from '../../lib/utils';

interface Source {
  name: string;
  size: number;
  pageCount: number;
  bytes: Uint8Array;
}

type ParseResult = { pages: number[]; error: null } | { pages: []; error: string };

/**
 * Parse "1-3, 5, 7-9" into a de-duplicated list of 1-based page numbers,
 * preserving the order the user wrote them in.
 */
function parseRanges(input: string, totalPages: number): ParseResult {
  const trimmed = input.trim();
  if (!trimmed) return { pages: [], error: 'Enter at least one page or range, e.g. 1-3, 5, 7-9.' };
  const pages: number[] = [];
  const seen = new Set<number>();
  for (const rawToken of trimmed.split(',')) {
    const token = rawToken.trim();
    if (!token) {
      return { pages: [], error: 'There is an empty entry (check for a double or trailing comma).' };
    }
    const match = token.match(/^(\d+)\s*(?:-\s*(\d+))?$/);
    if (!match) {
      return {
        pages: [],
        error: `"${token}" is not a valid page or range. Use numbers and hyphens only, e.g. 1-3, 5, 7-9.`,
      };
    }
    const start = Number(match[1]);
    const end = match[2] === undefined ? start : Number(match[2]);
    if (start < 1 || end < 1) {
      return { pages: [], error: `Page numbers start at 1 — "${token}" is not valid.` };
    }
    if (end < start) {
      return {
        pages: [],
        error: `Range "${token}" is reversed (${start} comes after ${end}). Did you mean ${end}-${start}?`,
      };
    }
    if (start > totalPages || end > totalPages) {
      return {
        pages: [],
        error: `"${token}" is out of range — this PDF only has ${totalPages} page${totalPages > 1 ? 's' : ''}.`,
      };
    }
    for (let p = start; p <= end; p++) {
      if (!seen.has(p)) {
        seen.add(p);
        pages.push(p);
      }
    }
  }
  if (pages.length === 0) return { pages: [], error: 'No pages selected.' };
  return { pages, error: null };
}

export default function PdfSplitter() {
  const toast = useToast();
  const [source, setSource] = useState<Source | null>(null);
  const [error, setError] = useState('');
  const [reading, setReading] = useState(false);
  const [mode, setMode] = useState<'ranges' | 'every'>('ranges');
  const [rangeInput, setRangeInput] = useState('');
  const [working, setWorking] = useState(false);
  const [progress, setProgress] = useState<{ percent: number; label: string } | null>(null);
  const [result, setResult] = useState('');

  const parsed = useMemo<ParseResult | null>(
    () => (source && mode === 'ranges' ? parseRanges(rangeInput, source.pageCount) : null),
    [source, mode, rangeInput],
  );

  const onFiles = useCallback(async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setReading(true);
    setError('');
    setResult('');
    try {
      if (file.type && file.type !== 'application/pdf' && !/\.pdf$/i.test(file.name)) {
        throw new Error('That is not a PDF file. Choose a .pdf file to split.');
      }
      const bytes = new Uint8Array(await file.arrayBuffer());
      const doc = await PDFDocument.load(bytes);
      const pageCount = doc.getPageCount();
      if (pageCount === 0) throw new Error('This PDF has no pages.');
      setSource({ name: file.name, size: file.size, pageCount, bytes });
      setRangeInput(pageCount > 1 ? `1-${pageCount}` : '1');
    } catch (err) {
      setSource(null);
      const msg = err instanceof Error ? err.message : '';
      setError(
        /encrypt/i.test(msg)
          ? 'This PDF is password-protected / encrypted, so it cannot be split here. Remove its password first, then try again.'
          : msg && !/Failed to parse|Invalid|No PDF header/i.test(msg)
            ? msg
            : 'Could not read that file as a PDF. It may be corrupt or not a real PDF.',
      );
    } finally {
      setReading(false);
    }
  }, []);

  const clear = () => {
    setSource(null);
    setError('');
    setRangeInput('');
    setResult('');
    setProgress(null);
    setMode('ranges');
  };

  const extractRanges = async () => {
    if (!source || !parsed || parsed.error || working) return;
    setWorking(true);
    setResult('');
    setProgress({ percent: 10, label: 'Copying selected pages…' });
    try {
      await new Promise((r) => requestAnimationFrame(r));
      const src = await PDFDocument.load(source.bytes);
      const out = await PDFDocument.create();
      const copied = await out.copyPages(src, parsed.pages.map((p) => p - 1));
      copied.forEach((p) => out.addPage(p));
      setProgress({ percent: 80, label: 'Writing PDF…' });
      const bytes = await out.save();
      const name = `${baseName(source.name)}-pages-${parsed.pages.join('-').slice(0, 60)}.pdf`;
      downloadBlob(new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' }), name);
      setResult(
        `Downloaded ${name} — ${parsed.pages.length} page${parsed.pages.length > 1 ? 's' : ''} (${formatBytes(bytes.length)}).`,
      );
      toast('Extracted PDF downloaded');
    } catch {
      setError('Extracting those pages failed. The PDF may be damaged or use features that cannot be copied.');
    } finally {
      setWorking(false);
      setProgress(null);
    }
  };

  const splitEveryPage = async () => {
    if (!source || working) return;
    setWorking(true);
    setResult('');
    try {
      const src = await PDFDocument.load(source.bytes);
      const zip = new JSZip();
      const pad = String(source.pageCount).length;
      for (let i = 0; i < source.pageCount; i++) {
        setProgress({
          percent: Math.round((i / source.pageCount) * 80),
          label: `Splitting page ${i + 1} of ${source.pageCount}…`,
        });
        await new Promise((r) => requestAnimationFrame(r));
        const out = await PDFDocument.create();
        const [page] = await out.copyPages(src, [i]);
        out.addPage(page);
        zip.file(`page-${String(i + 1).padStart(pad, '0')}.pdf`, await out.save());
      }
      const blob = await zip.generateAsync(
        { type: 'blob', compression: 'DEFLATE' },
        (meta) => setProgress({ percent: 80 + Math.round(meta.percent * 0.2), label: 'Zipping pages…' }),
      );
      const name = `${baseName(source.name)}-split.zip`;
      downloadBlob(blob, name);
      setResult(
        `Downloaded ${name} — ${source.pageCount} single-page PDFs (${formatBytes(blob.size)}).`,
      );
      toast('Split ZIP downloaded');
    } catch {
      setError('Splitting failed. The PDF may be damaged or use features that cannot be copied.');
    } finally {
      setWorking(false);
      setProgress(null);
    }
  };

  return (
    <div className="space-y-5">
      <Dropzone
        accept="application/pdf,.pdf"
        onFiles={onFiles}
        hint="Drop one PDF file. Pages are copied losslessly — nothing is uploaded."
      />

      {reading && <LoadingSpinner label="Reading PDF…" />}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200"
        >
          <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <p className="flex-1">{error}</p>
          <button type="button" aria-label="Dismiss error" onClick={() => setError('')}
            className="shrink-0 rounded-full p-0.5 hover:bg-red-100 dark:hover:bg-red-900">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {!source && !reading && (
        <div className="panel text-center text-sm opacity-70">
          No PDF loaded yet. Add one above to extract a page range or split it into single pages.
        </div>
      )}

      {source && (
        <section className="panel space-y-4">
          <div className="flex items-center gap-3">
            <FileText className="h-8 w-8 shrink-0 text-red-500" aria-hidden />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold" title={source.name}>{source.name}</p>
              <p className="text-sm opacity-60">
                {source.pageCount} page{source.pageCount > 1 ? 's' : ''} · {formatBytes(source.size)}
              </p>
            </div>
            <button type="button" className="btn-secondary shrink-0" disabled={working} onClick={clear}>
              <Eraser className="h-4 w-4" /> Clear
            </button>
          </div>

          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Split mode">
            <button type="button" role="tab" aria-selected={mode === 'ranges'}
              className={`chip ${mode === 'ranges' ? 'chip-active' : ''}`}
              onClick={() => { setMode('ranges'); setResult(''); }}>
              <Scissors className="h-4 w-4" /> Extract page ranges
            </button>
            <button type="button" role="tab" aria-selected={mode === 'every'}
              className={`chip ${mode === 'every' ? 'chip-active' : ''}`}
              onClick={() => { setMode('every'); setResult(''); }}>
              <FileArchive className="h-4 w-4" /> Split every page (ZIP)
            </button>
          </div>

          {mode === 'ranges' ? (
            <div>
              <label className="label" htmlFor="split-ranges">
                Pages to extract (1–{source.pageCount})
              </label>
              <input
                id="split-ranges"
                className="input font-mono"
                value={rangeInput}
                onChange={(e) => { setRangeInput(e.target.value); setResult(''); }}
                placeholder="1-3, 5, 7-9"
                aria-invalid={Boolean(parsed?.error)}
                aria-describedby="split-ranges-help"
                autoComplete="off"
                spellCheck={false}
              />
              <div id="split-ranges-help" className="mt-1.5 text-sm">
                {parsed?.error ? (
                  <p className="flex items-start gap-1.5 text-red-600 dark:text-red-400" role="alert">
                    <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" /> {parsed.error}
                  </p>
                ) : parsed ? (
                  <p className="opacity-70">
                    {parsed.pages.length} page{parsed.pages.length > 1 ? 's' : ''} selected
                    {parsed.pages.length <= 30
                      ? `: ${parsed.pages.join(', ')}`
                      : `: ${parsed.pages.slice(0, 30).join(', ')}, …`}
                    {' '}(duplicates are removed, order is kept)
                  </p>
                ) : null}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" className="btn-primary"
                  disabled={working || !parsed || Boolean(parsed.error)}
                  onClick={extractRanges}>
                  <Scissors className="h-4 w-4" />
                  {working ? 'Extracting…' : 'Extract pages as PDF'}
                </button>
                <button type="button" className="chip"
                  onClick={() => setRangeInput(`1-${source.pageCount}`)}>
                  All pages
                </button>
                <button type="button" className="chip" onClick={() => setRangeInput('1')}>
                  First page only
                </button>
              </div>
            </div>
          ) : (
            <div>
              <p className="text-sm opacity-70">
                Creates a ZIP containing {source.pageCount} separate PDF
                {source.pageCount > 1 ? 's' : ''} —{' '}
                <span className="font-mono">page-1.pdf</span>
                {source.pageCount > 1 && (
                  <> … <span className="font-mono">page-{source.pageCount}.pdf</span></>
                )}
                . Each page is copied losslessly.
              </p>
              <button type="button" className="btn-primary mt-3" disabled={working} onClick={splitEveryPage}>
                <FileArchive className="h-4 w-4" />
                {working ? 'Splitting…' : `Split into ${source.pageCount} PDFs (.zip)`}
              </button>
            </div>
          )}

          {progress && (
            <div role="status">
              <div className="h-2 overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-pink-600 to-violet-600 transition-all"
                  style={{ width: `${progress.percent}%` }}
                />
              </div>
              <p className="mt-1.5 text-xs opacity-70">{progress.label}</p>
            </div>
          )}

          {result && (
            <p className="flex items-start gap-2 text-sm font-medium break-all text-emerald-600 dark:text-emerald-400" role="status">
              <CircleCheck className="mt-0.5 h-4 w-4 shrink-0" /> {result}
            </p>
          )}
        </section>
      )}
    </div>
  );
}
