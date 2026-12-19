import { useState } from 'react';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { Download, ListOrdered } from 'lucide-react';
import { Field, PdfNotes, PdfUpload, downloadPdf, usePdf } from '../../components/pdftool';
import { Segmented, SliderField } from '../../components/csstool';
import { baseName } from '../../lib/utils';
import CustomSelect from '../../components/CustomSelect';

type Pos = 'bottom-center' | 'bottom-right' | 'bottom-left' | 'top-center' | 'top-right' | 'top-left';
const FORMATS = [
  { value: '{n}', label: '1' },
  { value: 'Page {n}', label: 'Page 1' },
  { value: '{n} / {total}', label: '1 / 10' },
  { value: '- {n} -', label: '- 1 -' },
];

export default function PdfPageNumberAdder() {
  const pdf = usePdf('numbered');
  const [pos, setPos] = useState<Pos>('bottom-center');
  const [format, setFormat] = useState('{n}');
  const [start, setStart] = useState(1);
  const [size, setSize] = useState(11);
  const [margin, setMargin] = useState(28);
  const [skipFirst, setSkipFirst] = useState(false);

  const apply = () => {
    if (!pdf.source) return;
    const src = pdf.source;
    pdf.run(async () => {
      const doc = await PDFDocument.load(src.bytes);
      const font = await doc.embedFont(StandardFonts.Helvetica);
      const pages = doc.getPages();
      const total = start + pages.length - 1 - (skipFirst ? 1 : 0);
      let numbered = 0;
      pages.forEach((page, i) => {
        if (skipFirst && i === 0) return;
        const n = start + i - (skipFirst ? 1 : 0);
        const text = format.replace('{n}', String(n)).replace('{total}', String(total));
        const { width, height } = page.getSize();
        const w = font.widthOfTextAtSize(text, size);
        const x = pos.endsWith('left') ? margin : pos.endsWith('right') ? width - margin - w : (width - w) / 2;
        const y = pos.startsWith('top') ? height - margin : margin;
        page.drawText(text, { x, y, size, font, color: rgb(0.25, 0.25, 0.25) });
        numbered++;
      });
      const bytes = await doc.save();
      return `${downloadPdf(bytes, `${baseName(src.name)}-numbered.pdf`)} Numbered ${numbered} page${numbered > 1 ? 's' : ''} (${pos.replace('-', ' ')}, starting at ${start}).`;
    });
  };

  return (
    <div className="space-y-5">
      <PdfUpload pdf={pdf} />
      {pdf.source && (
        <>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Position">
              <CustomSelect ariaLabel="Position" value={pos} onChange={(v) => setPos(v as Pos)}
                options={[
                  { value: 'bottom-center', label: 'Bottom center' }, { value: 'bottom-right', label: 'Bottom right' },
                  { value: 'bottom-left', label: 'Bottom left' }, { value: 'top-center', label: 'Top center' },
                  { value: 'top-right', label: 'Top right' }, { value: 'top-left', label: 'Top left' },
                ]} />
            </Field>
            <Segmented label="Format" value={format} onChange={setFormat} options={FORMATS} />
            <SliderField label="Start number" value={start} min={0} max={999} onChange={setStart} />
            <SliderField label="Font size" value={size} min={7} max={24} unit="pt" onChange={setSize} />
            <SliderField label="Margin from edge" value={margin} min={12} max={90} unit="pt" onChange={setMargin} />
            <label className="flex items-center gap-2 self-end pb-2 text-sm font-medium">
              <input type="checkbox" checked={skipFirst} onChange={(e) => setSkipFirst(e.target.checked)} className="h-4 w-4 accent-violet-600" />
              Skip first page (cover)
            </label>
          </div>
          <button type="button" disabled={pdf.working} onClick={apply} className="btn-primary">
            <ListOrdered className="h-4 w-4" /> {pdf.working ? 'Numbering…' : 'Add numbers & download'} <Download className="h-4 w-4" />
          </button>
        </>
      )}
      <PdfNotes pdf={pdf} />
    </div>
  );
}
