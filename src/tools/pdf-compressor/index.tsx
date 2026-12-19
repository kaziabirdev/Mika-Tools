import { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { Download, Shrink } from 'lucide-react';
import { Field, PdfNotes, PdfUpload, downloadPdf, usePdf } from '../../components/pdftool';
import { Segmented, SliderField } from '../../components/csstool';
import { baseName, formatBytes } from '../../lib/utils';

export default function PdfCompressor() {
  const pdf = usePdf('compressed');
  const [mode, setMode] = useState<'optimize' | 'rasterize'>('optimize');
  const [quality, setQuality] = useState(65);
  const [scale, setScale] = useState<'1' | '1.5' | '2'>('1.5');
  const [stripMeta, setStripMeta] = useState(true);

  const apply = () => {
    if (!pdf.source) return;
    const src = pdf.source;
    pdf.run(async () => {
      let bytes: Uint8Array;
      if (mode === 'optimize') {
        const doc = await PDFDocument.load(src.bytes);
        if (stripMeta) {
          doc.setTitle(''); doc.setAuthor(''); doc.setSubject('');
          doc.setKeywords([]); doc.setProducer('Mika Tools'); doc.setCreator('Mika Tools');
        }
        bytes = await doc.save({ useObjectStreams: true });
      } else {
        const pdfjs = await import('pdfjs-dist');
        const worker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
        pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
        const rendered = await pdfjs.getDocument({ data: src.bytes.slice() }).promise;
        const out = await PDFDocument.create();
        for (let i = 1; i <= rendered.numPages; i++) {
          const page = await rendered.getPage(i);
          const base = page.getViewport({ scale: 1 });
          const vp = page.getViewport({ scale: Number(scale) });
          const canvas = document.createElement('canvas');
          canvas.width = Math.ceil(vp.width); canvas.height = Math.ceil(vp.height);
          const ctx = canvas.getContext('2d')!;
          ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
          await page.render({ canvasContext: ctx, viewport: vp }).promise;
          const blob = await new Promise<Blob | null>((res) =>
            canvas.toBlob(res, 'image/jpeg', quality / 100));
          if (!blob) throw new Error(`Could not encode page ${i}.`);
          const img = await out.embedJpg(await blob.arrayBuffer());
          const p = out.addPage([base.width, base.height]);
          p.drawImage(img, { x: 0, y: 0, width: base.width, height: base.height });
        }
        await rendered.destroy();
        bytes = await out.save({ useObjectStreams: true });
      }
      const pct = ((1 - bytes.length / src.size) * 100).toFixed(1);
      const verdict = bytes.length < src.size
        ? `${pct}% smaller`
        : 'larger than the original — this PDF was already well compressed; keep the original';
      return `${downloadPdf(bytes, `${baseName(src.name)}-compressed.pdf`)} Original ${formatBytes(src.size)} → compressed ${formatBytes(bytes.length)} (${verdict}).`;
    });
  };

  return (
    <div className="space-y-5">
      <PdfUpload pdf={pdf} />
      {pdf.source && (
        <>
          <Segmented label="Compression method" value={mode} onChange={setMode}
            options={[{ value: 'optimize', label: 'Optimize structure (lossless)' },
                      { value: 'rasterize', label: 'Rasterize pages (smaller, lossy)' }]} />
          {mode === 'optimize' ? (
            <>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={stripMeta} onChange={(e) => setStripMeta(e.target.checked)} />
                Strip metadata (title, author, subject, keywords)
              </label>
              <p className="text-sm opacity-60">
                Re-saves with compressed object streams. Text stays selectable and quality is unchanged,
                but savings are often small — the exact result size is reported after download, never promised in advance.
              </p>
            </>
          ) : (
            <>
              <div className="grid gap-5 sm:grid-cols-2">
                <SliderField label="JPEG quality" value={quality} min={20} max={95} unit="%" onChange={setQuality} />
                <Segmented label="Render scale" value={scale} onChange={setScale}
                  options={[{ value: '1', label: '1× (72dpi)' }, { value: '1.5', label: '1.5×' }, { value: '2', label: '2×' }]} />
              </div>
              <p className="rounded-xl bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-200">
                Rasterizing turns every page into a JPEG image: usually much smaller for scan/photo PDFs,
                but text is no longer selectable or searchable and fine detail softens.
              </p>
            </>
          )}
          <Field label="Original size">
            <p className="text-sm">{formatBytes(pdf.source.size)} · {pdf.source.pageCount} pages</p>
          </Field>
          <button type="button" disabled={pdf.working} onClick={apply} className="btn-primary">
            <Shrink className="h-4 w-4" /> {pdf.working ? 'Compressing…' : 'Compress & download'} <Download className="h-4 w-4" />
          </button>
        </>
      )}
      <PdfNotes pdf={pdf} />
    </div>
  );
}
