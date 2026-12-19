import { useState } from 'react';
import { PDFDocument, StandardFonts, degrees, rgb } from 'pdf-lib';
import { Download, Stamp } from 'lucide-react';
import { Field, PdfNotes, PdfUpload, RangeInput, downloadPdf, parseRanges, usePdf } from '../../components/pdftool';
import { ColorField, Segmented, SliderField, hexToRgb } from '../../components/csstool';
import { baseName } from '../../lib/utils';

export default function PdfWatermarkAdder() {
  const pdf = usePdf('watermarked');
  const [text, setText] = useState('CONFIDENTIAL');
  const [size, setSize] = useState(48);
  const [opacity, setOpacity] = useState(18);
  const [angle, setAngle] = useState(45);
  const [color, setColor] = useState('#808080');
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
      const targets = scope === 'all' ? doc.getPages().map((_, i) => i) : parsed!.pages.map((p) => p - 1);
      for (const i of targets) {
        const page = doc.getPage(i);
        const { width, height } = page.getSize();
        const w = font.widthOfTextAtSize(text.trim(), size);
        const rad = (angle * Math.PI) / 180;
        // Center the rotated text on the page center.
        const x = width / 2 - (w / 2) * Math.cos(rad) + (size / 2) * Math.sin(rad);
        const y = height / 2 - (w / 2) * Math.sin(rad) - (size / 2) * Math.cos(rad);
        page.drawText(text.trim(), {
          x, y, size, font,
          color: rgb(r / 255, g / 255, b / 255),
          opacity: opacity / 100,
          rotate: degrees(angle),
        });
      }
      const bytes = await doc.save();
      return `${downloadPdf(bytes, `${baseName(src.name)}-watermarked.pdf`)} Watermark “${text.trim()}” added to ${targets.length} page${targets.length > 1 ? 's' : ''} at ${opacity}% opacity.`;
    });
  };

  return (
    <div className="space-y-5">
      <PdfUpload pdf={pdf} />
      {pdf.source && (
        <>
          <Field label="Watermark text">
            <input className="input" value={text} onChange={(e) => setText(e.target.value)} aria-label="Watermark text" maxLength={60} />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <SliderField label="Font size" value={size} min={16} max={110} unit="pt" onChange={setSize} />
            <SliderField label="Opacity" value={opacity} min={5} max={80} unit="%" onChange={setOpacity} />
            <SliderField label="Angle" value={angle} min={-60} max={60} unit="°" onChange={setAngle} />
            <ColorField label="Color" value={color} onChange={setColor} />
            <Segmented label="Apply to" value={scope} onChange={setScope}
              options={[{ value: 'all', label: `All ${pdf.source.pageCount} pages` }, { value: 'range', label: 'Selected pages' }]} />
          </div>
          {scope === 'range' && <RangeInput label="Pages to watermark" value={range} onChange={setRange} total={pdf.source.pageCount} />}
          <p className="text-sm opacity-60">
            The watermark is drawn over page content. Latin text only (standard PDF font) — other scripts may not render.
          </p>
          <button type="button" disabled={!ready || pdf.working} onClick={apply} className="btn-primary">
            <Stamp className="h-4 w-4" /> {pdf.working ? 'Adding…' : 'Add watermark & download'} <Download className="h-4 w-4" />
          </button>
        </>
      )}
      <PdfNotes pdf={pdf} />
    </div>
  );
}
