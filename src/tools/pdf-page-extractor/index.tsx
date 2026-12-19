import { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { Download, FileOutput } from 'lucide-react';
import { PdfNotes, PdfUpload, RangeInput, downloadPdf, parseRanges, usePdf } from '../../components/pdftool';
import { baseName } from '../../lib/utils';

export default function PdfPageExtractor() {
  const pdf = usePdf('extracted from');
  const [range, setRange] = useState('');
  const parsed = pdf.source ? parseRanges(range, pdf.source.pageCount) : null;
  const ready = !!pdf.source && !!parsed && !parsed.error;

  const apply = () => {
    if (!pdf.source || !parsed || parsed.error) return;
    const src = pdf.source;
    const pages = parsed.pages;
    pdf.run(async () => {
      const doc = await PDFDocument.load(src.bytes);
      const out = await PDFDocument.create();
      const copied = await out.copyPages(doc, pages.map((p) => p - 1));
      copied.forEach((p) => out.addPage(p));
      const bytes = await out.save();
      const name = `${baseName(src.name)}-extract-${pages.join('-').slice(0, 50)}.pdf`;
      return `${downloadPdf(bytes, name)} Extracted ${pages.length} page${pages.length > 1 ? 's' : ''} into one new PDF, in the order you listed them.`;
    });
  };

  return (
    <div className="space-y-5">
      <PdfUpload pdf={pdf} />
      {pdf.source && (
        <>
          <RangeInput label="Pages to extract" value={range} onChange={setRange} total={pdf.source.pageCount} />
          <p className="text-sm opacity-60">
            Unlike the PDF Splitter (which can produce one file per page), this builds a single new PDF
            containing exactly the pages above — duplicates are included once, order is preserved.
          </p>
          <button type="button" disabled={!ready || pdf.working} onClick={apply} className="btn-primary">
            <FileOutput className="h-4 w-4" /> {pdf.working ? 'Extracting…' : 'Extract & download'} <Download className="h-4 w-4" />
          </button>
        </>
      )}
      <PdfNotes pdf={pdf} />
    </div>
  );
}
