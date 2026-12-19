import { useState } from 'react';
import JSZip from 'jszip';
import { Download, FileImage } from 'lucide-react';
import { PdfNotes, PdfUpload, RangeInput, parseRanges, usePdf } from '../../components/pdftool';
import { Segmented } from '../../components/csstool';
import { baseName, downloadBlob, formatBytes } from '../../lib/utils';

/**
 * Renders PDF pages to images with Mozilla PDF.js (pdfjs-dist), loaded lazily
 * only on this page. The worker is bundled by Vite as a separate asset.
 */
export default function PdfToImages() {
  const pdf = usePdf('rendered');
  const [format, setFormat] = useState<'png' | 'jpeg'>('png');
  const [scale, setScale] = useState<'1' | '1.5' | '2' | '3'>('2');
  const [scope, setScope] = useState<'all' | 'range'>('all');
  const [range, setRange] = useState('');
  const [progress, setProgress] = useState('');
  const parsed = pdf.source && scope === 'range' ? parseRanges(range, pdf.source.pageCount) : null;
  const ready = !!pdf.source && (scope === 'all' || (!!parsed && !parsed.error));

  const apply = () => {
    if (!pdf.source || !ready) return;
    const src = pdf.source;
    pdf.run(async () => {
      const pdfjs = await import('pdfjs-dist');
      const worker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
      pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
      const doc = await pdfjs.getDocument({ data: src.bytes.slice() }).promise;
      const targets = scope === 'all'
        ? Array.from({ length: doc.numPages }, (_, i) => i + 1)
        : parsed!.pages;
      const ext = format === 'png' ? 'png' : 'jpg';
      const rendered: { name: string; blob: Blob; w: number; h: number }[] = [];
      for (const pageNo of targets) {
        setProgress(`Rendering page ${pageNo} of ${doc.numPages}…`);
        const page = await doc.getPage(pageNo);
        const viewport = page.getViewport({ scale: Number(scale) });
        const canvas = document.createElement('canvas');
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas is not available in this browser.');
        if (format === 'jpeg') { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, canvas.width, canvas.height); }
        await page.render({ canvasContext: ctx, viewport }).promise;
        const blob = await new Promise<Blob | null>((res) =>
          canvas.toBlob(res, format === 'png' ? 'image/png' : 'image/jpeg', 0.92));
        if (!blob) throw new Error(`Could not encode page ${pageNo} as ${ext.toUpperCase()}.`);
        rendered.push({
          name: `${baseName(src.name)}-page-${String(pageNo).padStart(3, '0')}.${ext}`,
          blob, w: canvas.width, h: canvas.height,
        });
      }
      setProgress('');
      await doc.destroy();
      if (rendered.length === 1) {
        downloadBlob(rendered[0].blob, rendered[0].name);
        return `Downloaded ${rendered[0].name} (${rendered[0].w} × ${rendered[0].h} px, ${formatBytes(rendered[0].blob.size)}).`;
      }
      const zip = new JSZip();
      rendered.forEach((r) => zip.file(r.name, r.blob));
      const zipBlob = await zip.generateAsync({ type: 'blob' });
      const zipName = `${baseName(src.name)}-images.zip`;
      downloadBlob(zipBlob, zipName);
      return `Downloaded ${zipName} — ${rendered.length} ${ext.toUpperCase()} images at ${scale}× scale (first: ${rendered[0].w} × ${rendered[0].h} px, ZIP ${formatBytes(zipBlob.size)}).`;
    }).finally(() => setProgress(''));
  };

  return (
    <div className="space-y-5">
      <PdfUpload pdf={pdf} />
      {pdf.source && (
        <>
          <div className="grid gap-5 sm:grid-cols-3">
            <Segmented label="Image format" value={format} onChange={setFormat}
              options={[{ value: 'png', label: 'PNG' }, { value: 'jpeg', label: 'JPG' }]} />
            <Segmented label="Render scale" value={scale} onChange={setScale}
              options={[{ value: '1', label: '1× (72dpi)' }, { value: '1.5', label: '1.5×' }, { value: '2', label: '2×' }, { value: '3', label: '3×' }]} />
            <Segmented label="Pages" value={scope} onChange={setScope}
              options={[{ value: 'all', label: `All ${pdf.source.pageCount}` }, { value: 'range', label: 'Selected' }]} />
          </div>
          {scope === 'range' && <RangeInput label="Pages to render" value={range} onChange={setRange} total={pdf.source.pageCount} />}
          <p className="text-sm opacity-60">
            Pages are rendered with Mozilla PDF.js entirely in your browser. One page downloads as a single
            image; several pages download as a ZIP.
          </p>
          {progress && <p className="text-sm font-medium" role="status">{progress}</p>}
          <button type="button" disabled={!ready || pdf.working} onClick={apply} className="btn-primary">
            <FileImage className="h-4 w-4" /> {pdf.working ? 'Rendering…' : 'Convert & download'} <Download className="h-4 w-4" />
          </button>
        </>
      )}
      <PdfNotes pdf={pdf} />
    </div>
  );
}
