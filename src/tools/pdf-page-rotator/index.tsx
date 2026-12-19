import { useState } from 'react';
import { PDFDocument, degrees } from 'pdf-lib';
import { Download, RotateCw } from 'lucide-react';
import { PdfNotes, PdfUpload, RangeInput, downloadPdf, parseRanges, usePdf } from '../../components/pdftool';
import { Segmented } from '../../components/csstool';
import { baseName } from '../../lib/utils';

export default function PdfPageRotator() {
  const pdf = usePdf('rotated');
  const [angle, setAngle] = useState<'90' | '180' | '270'>('90');
  const [scope, setScope] = useState<'all' | 'range'>('all');
  const [range, setRange] = useState('');
  const parsed = pdf.source && scope === 'range' ? parseRanges(range, pdf.source.pageCount) : null;
  const ready = !!pdf.source && (scope === 'all' || (!!parsed && !parsed.error));

  const apply = () => {
    if (!pdf.source || !ready) return;
    const src = pdf.source;
    pdf.run(async () => {
      const doc = await PDFDocument.load(src.bytes);
      const targets = scope === 'all'
        ? doc.getPages().map((_, i) => i)
        : (parsed!.pages.map((p) => p - 1));
      for (const i of targets) {
        const page = doc.getPage(i);
        page.setRotation(degrees((page.getRotation().angle + Number(angle)) % 360));
      }
      const bytes = await doc.save();
      return `${downloadPdf(bytes, `${baseName(src.name)}-rotated.pdf`)} Rotated ${targets.length} page${targets.length > 1 ? 's' : ''} by ${angle}°.`;
    });
  };

  return (
    <div className="space-y-5">
      <PdfUpload pdf={pdf} />
      {pdf.source && (
        <>
          <div className="grid gap-5 sm:grid-cols-2">
            <Segmented label="Rotate by (clockwise)" value={angle} onChange={setAngle}
              options={[{ value: '90', label: '90°' }, { value: '180', label: '180°' }, { value: '270', label: '270°' }]} />
            <Segmented label="Apply to" value={scope} onChange={setScope}
              options={[{ value: 'all', label: `All ${pdf.source.pageCount} pages` }, { value: 'range', label: 'Selected pages' }]} />
          </div>
          {scope === 'range' && (
            <RangeInput label="Pages to rotate" value={range} onChange={setRange} total={pdf.source.pageCount} />
          )}
          <p className="text-sm opacity-60">
            Rotation is added to each page's existing rotation and stored in the PDF itself — page content is not re-rendered or degraded.
          </p>
          <button type="button" disabled={!ready || pdf.working} onClick={apply} className="btn-primary">
            <RotateCw className="h-4 w-4" /> {pdf.working ? 'Rotating…' : 'Rotate & download'} <Download className="h-4 w-4" />
          </button>
        </>
      )}
      <PdfNotes pdf={pdf} />
    </div>
  );
}
