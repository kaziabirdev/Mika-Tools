import { useState } from 'react';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { Download, Type } from 'lucide-react';
import { Field, PdfNotes, PdfUpload, RangeInput, downloadPdf, parseRanges, usePdf } from '../../components/pdftool';
import { ColorField, Segmented, SliderField, hexToRgb } from '../../components/csstool';
import { baseName } from '../../lib/utils';
import CustomSelect from '../../components/CustomSelect';

type Anchor = 'top-left' | 'top-center' | 'top-right' | 'center' | 'bottom-left' | 'bottom-center' | 'bottom-right';

export default function PdfTextAdder() {
  const pdf = usePdf('edited');
  const [text, setText] = useState('Approved');
  const [anchor, setAnchor] = useState<Anchor>('top-right');
  const [offsetX, setOffsetX] = useState(36);
  const [offsetY, setOffsetY] = useState(36);
  const [size, setSize] = useState(14);
  const [color, setColor] = useState('#dc2626');
  const [scope, setScope] = useState<'all' | 'range'>('all');
  const [range, setRange] = useState('');
  const parsed = pdf.source && scope === 'range' ? parseRanges(range, pdf.source.pageCount) : null;
  const ready = !!pdf.source && text.trim().length > 0 && (scope === 'all' || (!!parsed && !parsed.error));

  const apply = () => {
    if (!pdf.source || !ready) return;
    const src = pdf.source;
    pdf.run(async () => {
      const doc = await PDFDocument.load(src.bytes);
      const font = await doc.embedFont(StandardFonts.HelveticaBold);
      const { r, g, b } = hexToRgb(color);
      const lines = text.split('\n').filter((l) => l.length > 0);
      const lineH = size * 1.25;
      const targets = scope === 'all' ? doc.getPages().map((_, i) => i) : parsed!.pages.map((p) => p - 1);
      for (const i of targets) {
        const page = doc.getPage(i);
        const { width, height } = page.getSize();
        const blockW = Math.max(...lines.map((l) => font.widthOfTextAtSize(l, size)));
        const blockH = lineH * lines.length;
        // Anchor gives the block's reference corner/center; offsets move it inward.
        let x = anchor.endsWith('left') ? offsetX
          : anchor.endsWith('right') ? width - offsetX - blockW
          : (width - blockW) / 2 + (anchor === 'center' ? offsetX - 36 : 0);
        let topY = anchor.startsWith('top') ? height - offsetY
          : anchor.startsWith('bottom') ? offsetY + blockH
          : height / 2 + blockH / 2 - (offsetY - 36);
        lines.forEach((line, li) => {
          const w = font.widthOfTextAtSize(line, size);
          const lx = anchor.endsWith('center') || anchor === 'center' ? x + (blockW - w) / 2
            : anchor.endsWith('right') ? x + (blockW - w) : x;
          page.drawText(line, {
            x: lx, y: topY - size - li * lineH, size, font,
            color: rgb(r / 255, g / 255, b / 255),
          });
        });
      }
      const bytes = await doc.save();
      return `${downloadPdf(bytes, `${baseName(src.name)}-with-text.pdf`)} Text added to ${targets.length} page${targets.length > 1 ? 's' : ''} at ${anchor.replace('-', ' ')}.`;
    });
  };

  return (
    <div className="space-y-5">
      <PdfUpload pdf={pdf} />
      {pdf.source && (
        <>
          <Field label="Text to add (one line per row)">
            <textarea className="input" rows={2} value={text} onChange={(e) => setText(e.target.value)} aria-label="Text to add" />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Position anchor">
              <CustomSelect ariaLabel="Position anchor" value={anchor} onChange={(v) => setAnchor(v as Anchor)}
                options={[
                  { value: 'top-left', label: 'Top left' }, { value: 'top-center', label: 'Top center' },
                  { value: 'top-right', label: 'Top right' }, { value: 'center', label: 'Center' },
                  { value: 'bottom-left', label: 'Bottom left' }, { value: 'bottom-center', label: 'Bottom center' },
                  { value: 'bottom-right', label: 'Bottom right' },
                ]} />
            </Field>
            <ColorField label="Color" value={color} onChange={setColor} />
            <SliderField label="Horizontal offset" value={offsetX} min={0} max={200} unit="pt" onChange={setOffsetX} />
            <SliderField label="Vertical offset" value={offsetY} min={0} max={200} unit="pt" onChange={setOffsetY} />
            <SliderField label="Font size" value={size} min={8} max={48} unit="pt" onChange={setSize} />
            <Segmented label="Apply to" value={scope} onChange={setScope}
              options={[{ value: 'all', label: `All ${pdf.source.pageCount} pages` }, { value: 'range', label: 'Selected pages' }]} />
          </div>
          {scope === 'range' && <RangeInput label="Pages to add text to" value={range} onChange={setRange} total={pdf.source.pageCount} />}
          <p className="text-sm opacity-60">
            Placement is by anchor + offsets in PDF points (72 pt = 1 inch), measured inward from the page edges.
            There is no live page preview — download and check, then adjust offsets if needed. Latin text only.
          </p>
          <button type="button" disabled={!ready || pdf.working} onClick={apply} className="btn-primary">
            <Type className="h-4 w-4" /> {pdf.working ? 'Adding…' : 'Add text & download'} <Download className="h-4 w-4" />
          </button>
        </>
      )}
      <PdfNotes pdf={pdf} />
    </div>
  );
}
