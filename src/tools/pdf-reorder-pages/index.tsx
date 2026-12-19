import { useEffect, useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { ArrowDown, ArrowUp, Download, ListRestart } from 'lucide-react';
import { PdfNotes, PdfUpload, downloadPdf, usePdf } from '../../components/pdftool';
import { baseName } from '../../lib/utils';

export default function PdfReorderPages() {
  const pdf = usePdf('reordered');
  const [order, setOrder] = useState<number[]>([]); // 0-based page indices in new order

  useEffect(() => {
    setOrder(pdf.source ? pdf.source.pageSizes.map((_, i) => i) : []);
  }, [pdf.source]);

  const move = (pos: number, dir: -1 | 1) => {
    setOrder((prev) => {
      const next = [...prev];
      const j = pos + dir;
      if (j < 0 || j >= next.length) return prev;
      [next[pos], next[j]] = [next[j], next[pos]];
      return next;
    });
  };
  const changed = order.some((p, i) => p !== i);

  const apply = () => {
    if (!pdf.source) return;
    const src = pdf.source;
    pdf.run(async () => {
      const doc = await PDFDocument.load(src.bytes);
      const out = await PDFDocument.create();
      const copied = await out.copyPages(doc, order);
      copied.forEach((p) => out.addPage(p));
      const bytes = await out.save();
      return `${downloadPdf(bytes, `${baseName(src.name)}-reordered.pdf`)} New page order: ${order.map((p) => p + 1).join(', ')}.`;
    });
  };

  return (
    <div className="space-y-5">
      <PdfUpload pdf={pdf} />
      {pdf.source && (
        <>
          <p className="text-sm opacity-60">
            Move pages up or down. Each card shows the original page number and its size in points —
            this tool does not render page thumbnails, so check numbers against your PDF viewer.
          </p>
          <ol className="grid gap-2 sm:grid-cols-2">
            {order.map((pageIdx, pos) => {
              const s = pdf.source!.pageSizes[pageIdx];
              return (
                <li key={pageIdx} className="flex items-center gap-3 rounded-xl border border-neutral-200 px-3 py-2.5 dark:border-neutral-800">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-500/10 font-bold text-red-600 dark:text-red-400">
                    {pageIdx + 1}
                  </span>
                  <span className="min-w-0 flex-1 text-sm">
                    <span className="block font-medium">Position {pos + 1}</span>
                    <span className="block opacity-55">{Math.round(s.width)} × {Math.round(s.height)} pt{s.rotation ? ` · rotated ${s.rotation}°` : ''}</span>
                  </span>
                  <button type="button" aria-label={`Move page ${pageIdx + 1} up`} disabled={pos === 0}
                    onClick={() => move(pos, -1)} className="btn-secondary !px-2 disabled:opacity-35">
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button type="button" aria-label={`Move page ${pageIdx + 1} down`} disabled={pos === order.length - 1}
                    onClick={() => move(pos, 1)} className="btn-secondary !px-2 disabled:opacity-35">
                    <ArrowDown className="h-4 w-4" />
                  </button>
                </li>
              );
            })}
          </ol>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={!changed || pdf.working} onClick={apply} className="btn-primary">
              <ListRestart className="h-4 w-4" /> {pdf.working ? 'Reordering…' : 'Reorder & download'} <Download className="h-4 w-4" />
            </button>
            {changed && (
              <button type="button" className="btn-secondary"
                onClick={() => setOrder(pdf.source!.pageSizes.map((_, i) => i))}>
                Reset order
              </button>
            )}
          </div>
          {!changed && <p className="text-sm opacity-60">Move at least one page to enable download.</p>}
        </>
      )}
      <PdfNotes pdf={pdf} />
    </div>
  );
}
