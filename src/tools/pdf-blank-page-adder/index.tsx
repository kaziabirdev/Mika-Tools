import { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { Download, FilePlus2 } from 'lucide-react';
import { Field, PdfNotes, PdfUpload, downloadPdf, usePdf } from '../../components/pdftool';
import { Segmented, SliderField } from '../../components/csstool';
import { baseName } from '../../lib/utils';
import CustomSelect from '../../components/CustomSelect';

const SIZES = { a4: [595.28, 841.89], letter: [612, 792], a5: [419.53, 595.28] } as const;

export default function PdfBlankPageAdder() {
  const pdf = usePdf('edited');
  const [count, setCount] = useState(1);
  const [position, setPosition] = useState<'start' | 'end' | 'after'>('end');
  const [afterPage, setAfterPage] = useState(1);
  const [sizeMode, setSizeMode] = useState<'match-first' | 'match-last' | 'a4' | 'letter' | 'a5'>('match-first');

  const apply = () => {
    if (!pdf.source) return;
    const src = pdf.source;
    pdf.run(async () => {
      const doc = await PDFDocument.load(src.bytes);
      const size: [number, number] = sizeMode === 'match-first'
        ? [src.pageSizes[0].width, src.pageSizes[0].height]
        : sizeMode === 'match-last'
          ? [src.pageSizes[src.pageCount - 1].width, src.pageSizes[src.pageCount - 1].height]
          : [...SIZES[sizeMode]] as [number, number];
      const at = position === 'start' ? 0
        : position === 'end' ? doc.getPageCount()
        : Math.min(Math.max(1, afterPage), doc.getPageCount());
      for (let i = 0; i < count; i++) doc.insertPage(at + i, size);
      const bytes = await doc.save();
      return `${downloadPdf(bytes, `${baseName(src.name)}-with-blank-pages.pdf`)} Added ${count} blank page${count > 1 ? 's' : ''} (${Math.round(size[0])}×${Math.round(size[1])} pt) — now ${doc.getPageCount()} pages.`;
    });
  };

  return (
    <div className="space-y-5">
      <PdfUpload pdf={pdf} />
      {pdf.source && (
        <>
          <div className="grid gap-5 sm:grid-cols-2">
            <SliderField label="Blank pages to add" value={count} min={1} max={50} onChange={setCount} />
            <Segmented label="Position" value={position} onChange={setPosition}
              options={[{ value: 'start', label: 'At start' }, { value: 'after', label: 'After page…' }, { value: 'end', label: 'At end' }]} />
            {position === 'after' && (
              <Field label={`Insert after page (1–${pdf.source.pageCount})`}>
                <input type="number" className="input" min={1} max={pdf.source.pageCount} value={afterPage}
                  aria-label="Insert after page"
                  onChange={(e) => setAfterPage(Math.max(1, Math.min(pdf.source!.pageCount, Number(e.target.value) || 1)))} />
              </Field>
            )}
            <Field label="Blank page size">
              <CustomSelect ariaLabel="Blank page size" value={sizeMode}
                onChange={(v) => setSizeMode(v as typeof sizeMode)}
                options={[
                  { value: 'match-first', label: `Match first page (${Math.round(pdf.source.pageSizes[0].width)}×${Math.round(pdf.source.pageSizes[0].height)} pt)` },
                  { value: 'match-last', label: 'Match last page' },
                  { value: 'a4', label: 'A4 (595×842 pt)' },
                  { value: 'letter', label: 'US Letter (612×792 pt)' },
                  { value: 'a5', label: 'A5 (420×595 pt)' },
                ]} />
            </Field>
          </div>
          <button type="button" disabled={pdf.working} onClick={apply} className="btn-primary">
            <FilePlus2 className="h-4 w-4" /> {pdf.working ? 'Adding…' : 'Add blank pages & download'} <Download className="h-4 w-4" />
          </button>
        </>
      )}
      <PdfNotes pdf={pdf} />
    </div>
  );
}
