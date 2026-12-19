import { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { Crop, Download } from 'lucide-react';
import { PdfNotes, PdfUpload, RangeInput, downloadPdf, parseRanges, usePdf } from '../../components/pdftool';
import { Segmented, SliderField } from '../../components/csstool';
import { baseName } from '../../lib/utils';

export default function PdfCropPages() {
  const pdf = usePdf('cropped');
  const [left, setLeft] = useState(36);
  const [right, setRight] = useState(36);
  const [top, setTop] = useState(36);
  const [bottom, setBottom] = useState(36);
  const [scope, setScope] = useState<'all' | 'range'>('all');
  const [range, setRange] = useState('');
  const parsed = pdf.source && scope === 'range' ? parseRanges(range, pdf.source.pageCount) : null;
  const minW = pdf.source ? Math.min(...pdf.source.pageSizes.map((s) => s.width)) : 0;
  const minH = pdf.source ? Math.min(...pdf.source.pageSizes.map((s) => s.height)) : 0;
  const tooMuch = !!pdf.source && (left + right >= minW || top + bottom >= minH);
  const ready = !!pdf.source && !tooMuch && (scope === 'all' || (!!parsed && !parsed.error));

  const apply = () => {
    if (!pdf.source || !ready) return;
    const src = pdf.source;
    pdf.run(async () => {
      const doc = await PDFDocument.load(src.bytes);
      const targets = scope === 'all' ? doc.getPages().map((_, i) => i) : parsed!.pages.map((p) => p - 1);
      for (const i of targets) {
        const page = doc.getPage(i);
        const { width, height } = page.getSize();
        if (left + right >= width || top + bottom >= height)
          throw new Error(`Margins are larger than page ${i + 1} (${Math.round(width)}×${Math.round(height)} pt). Reduce them.`);
        page.setCropBox(left, bottom, width - left - right, height - top - bottom);
      }
      const bytes = await doc.save();
      const first = doc.getPage(targets[0]).getCropBox();
      return `${downloadPdf(bytes, `${baseName(src.name)}-cropped.pdf`)} Cropped ${targets.length} page${targets.length > 1 ? 's' : ''}; first cropped page is now ${Math.round(first.width)}×${Math.round(first.height)} pt.`;
    });
  };

  return (
    <div className="space-y-5">
      <PdfUpload pdf={pdf} />
      {pdf.source && (
        <>
          <div className="grid gap-5 sm:grid-cols-2">
            <SliderField label="Crop from left" value={left} min={0} max={300} unit="pt" onChange={setLeft} />
            <SliderField label="Crop from right" value={right} min={0} max={300} unit="pt" onChange={setRight} />
            <SliderField label="Crop from top" value={top} min={0} max={300} unit="pt" onChange={setTop} />
            <SliderField label="Crop from bottom" value={bottom} min={0} max={300} unit="pt" onChange={setBottom} />
          </div>
          <Segmented label="Apply to" value={scope} onChange={setScope}
            options={[{ value: 'all', label: `All ${pdf.source.pageCount} pages` }, { value: 'range', label: 'Selected pages' }]} />
          {scope === 'range' && <RangeInput label="Pages to crop" value={range} onChange={setRange} total={pdf.source.pageCount} />}
          {tooMuch && <p className="text-sm text-red-600 dark:text-red-400">
            Margins exceed the smallest page ({Math.round(minW)}×{Math.round(minH)} pt) — reduce them.
          </p>}
          <p className="text-sm opacity-60">
            72 pt = 1 inch. Cropping sets the PDF crop box: margins are hidden in viewers and print,
            but the underlying content is not deleted (it can be un-cropped by other tools). Don't rely on
            cropping to redact sensitive content.
          </p>
          <button type="button" disabled={!ready || pdf.working} onClick={apply} className="btn-primary">
            <Crop className="h-4 w-4" /> {pdf.working ? 'Cropping…' : 'Crop & download'} <Download className="h-4 w-4" />
          </button>
        </>
      )}
      <PdfNotes pdf={pdf} />
    </div>
  );
}
