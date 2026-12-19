import { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { Download, Trash2 } from 'lucide-react';
import { PdfNotes, PdfUpload, RangeInput, downloadPdf, parseRanges, usePdf } from '../../components/pdftool';
import { baseName } from '../../lib/utils';

export default function PdfPageDeleter() {
  const pdf = usePdf('edited');
  const [range, setRange] = useState('');
  const parsed = pdf.source ? parseRanges(range, pdf.source.pageCount) : null;
  const deletesAll = !!pdf.source && !!parsed && !parsed.error && parsed.pages.length >= pdf.source.pageCount;
  const ready = !!pdf.source && !!parsed && !parsed.error && !deletesAll;

  const apply = () => {
    if (!pdf.source || !parsed || parsed.error) return;
    const src = pdf.source;
    const remove = new Set(parsed.pages);
    pdf.run(async () => {
      const doc = await PDFDocument.load(src.bytes);
      // Remove from the end so earlier indices stay valid.
      [...remove].sort((a, b) => b - a).forEach((p) => doc.removePage(p - 1));
      const bytes = await doc.save();
      const kept = src.pageCount - remove.size;
      return `${downloadPdf(bytes, `${baseName(src.name)}-trimmed.pdf`)} Removed ${remove.size} page${remove.size > 1 ? 's' : ''}, kept ${kept}.`;
    });
  };

  return (
    <div className="space-y-5">
      <PdfUpload pdf={pdf} />
      {pdf.source && (
        <>
          <RangeInput label="Pages to delete" value={range} onChange={setRange} total={pdf.source.pageCount} />
          {deletesAll && (
            <p className="text-sm text-red-600 dark:text-red-400">
              That would delete every page. A PDF must keep at least 1 page — narrow the selection.
            </p>
          )}
          {ready && parsed && (
            <p className="text-sm opacity-60">
              Result will have {pdf.source.pageCount - parsed.pages.length} page{pdf.source.pageCount - parsed.pages.length > 1 ? 's' : ''}.
              Your original file is not changed.
            </p>
          )}
          <button type="button" disabled={!ready || pdf.working} onClick={apply} className="btn-primary">
            <Trash2 className="h-4 w-4" /> {pdf.working ? 'Deleting…' : 'Delete pages & download'} <Download className="h-4 w-4" />
          </button>
        </>
      )}
      <PdfNotes pdf={pdf} />
    </div>
  );
}
