import { useEffect, useRef, useState } from 'react';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { Download, Eraser, PenLine } from 'lucide-react';
import { Field, PdfNotes, PdfUpload, downloadPdf, usePdf } from '../../components/pdftool';
import { ColorField, Segmented, SliderField, hexToRgb } from '../../components/csstool';
import { baseName, canvasToBlob } from '../../lib/utils';
import CustomSelect from '../../components/CustomSelect';

type Pos = 'bottom-right' | 'bottom-left' | 'bottom-center' | 'top-right';

export default function PdfSignatureAdder() {
  const pdf = usePdf('signed');
  const padRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const [hasInk, setHasInk] = useState(false);
  const [mode, setMode] = useState<'draw' | 'type'>('draw');
  const [typed, setTyped] = useState('Kazi Abir');
  const [pageNo, setPageNo] = useState(1);
  const [pos, setPos] = useState<Pos>('bottom-right');
  const [widthPt, setWidthPt] = useState(180);
  const [color, setColor] = useState('#1e3a8a');

  useEffect(() => {
    const c = padRef.current;
    if (!c) return;
    c.width = 720; c.height = 240;
    const ctx = c.getContext('2d')!;
    ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  }, [mode]);

  const point = (e: React.PointerEvent) => {
    const c = padRef.current!;
    const rect = c.getBoundingClientRect();
    return { x: ((e.clientX - rect.left) / rect.width) * c.width, y: ((e.clientY - rect.top) / rect.height) * c.height };
  };
  const clearPad = () => {
    const c = padRef.current;
    if (c) c.getContext('2d')!.clearRect(0, 0, c.width, c.height);
    setHasInk(false);
  };

  const ready = !!pdf.source && (mode === 'type' ? typed.trim().length > 0 : hasInk);

  const apply = () => {
    if (!pdf.source || !ready) return;
    const src = pdf.source;
    pdf.run(async () => {
      const doc = await PDFDocument.load(src.bytes);
      const idx = Math.min(Math.max(1, pageNo), doc.getPageCount()) - 1;
      const page = doc.getPage(idx);
      const { width, height } = page.getSize();
      const margin = 48;
      const x = pos.endsWith('left') ? margin
        : pos.endsWith('center') ? (width - widthPt) / 2
        : width - margin - widthPt;
      const { r, g, b } = hexToRgb(color);
      let sigH: number;
      if (mode === 'draw') {
        const blob = await canvasToBlob(padRef.current!, 'image/png');
        const img = await doc.embedPng(await blob.arrayBuffer());
        sigH = widthPt * (240 / 720);
        const y = pos.startsWith('top') ? height - margin - sigH : margin;
        page.drawImage(img, { x, y, width: widthPt, height: sigH });
      } else {
        const font = await doc.embedFont(StandardFonts.TimesRomanItalic);
        const size = Math.max(14, widthPt / Math.max(4, typed.trim().length) * 1.6);
        sigH = size;
        const y = pos.startsWith('top') ? height - margin - size : margin;
        page.drawText(typed.trim(), { x, y, size, font, color: rgb(r / 255, g / 255, b / 255) });
      }
      const bytes = await doc.save();
      return `${downloadPdf(bytes, `${baseName(src.name)}-signed.pdf`)} Visual signature stamped on page ${idx + 1} (${pos.replace('-', ' ')}). This is a picture of a signature, not a cryptographic digital signature.`;
    });
  };

  return (
    <div className="space-y-5">
      <PdfUpload pdf={pdf} />
      <div className="panel space-y-4">
        <Segmented label="Signature style" value={mode} onChange={setMode}
          options={[{ value: 'draw', label: 'Draw it' }, { value: 'type', label: 'Type it' }]} />
        {mode === 'draw' ? (
          <>
            <canvas ref={padRef} aria-label="Signature drawing pad"
              className="h-40 w-full touch-none rounded-xl border-2 border-dashed border-neutral-300 bg-white dark:border-neutral-700"
              onPointerDown={(e) => {
                drawing.current = true;
                (e.target as HTMLElement).setPointerCapture(e.pointerId);
                const ctx = padRef.current!.getContext('2d')!;
                ctx.strokeStyle = color;
                const p = point(e); ctx.beginPath(); ctx.moveTo(p.x, p.y);
              }}
              onPointerMove={(e) => {
                if (!drawing.current) return;
                const ctx = padRef.current!.getContext('2d')!;
                const p = point(e); ctx.lineTo(p.x, p.y); ctx.stroke();
                setHasInk(true);
              }}
              onPointerUp={() => { drawing.current = false; }} />
            <button type="button" className="btn-secondary" onClick={clearPad}>
              <Eraser className="h-4 w-4" /> Clear signature
            </button>
          </>
        ) : (
          <Field label="Your name (rendered in italic serif)">
            <input className="input" value={typed} aria-label="Typed signature"
              onChange={(e) => setTyped(e.target.value)} />
          </Field>
        )}
        <div className="grid gap-5 sm:grid-cols-3">
          <ColorField label="Ink colour" value={color} onChange={setColor} />
          <SliderField label="Signature width" value={widthPt} min={60} max={360} unit="pt" onChange={setWidthPt} />
          <Field label="Position">
            <CustomSelect ariaLabel="Signature position" value={pos}
              onChange={(v) => setPos(v as Pos)}
              options={[
                { value: 'bottom-right', label: 'Bottom right' }, { value: 'bottom-left', label: 'Bottom left' },
                { value: 'bottom-center', label: 'Bottom center' }, { value: 'top-right', label: 'Top right' },
              ]} />
          </Field>
          {pdf.source && (
            <Field label={`Page (1–${pdf.source.pageCount})`}>
              <input type="number" className="input" min={1} max={pdf.source.pageCount} value={pageNo}
                aria-label="Signature page"
                onChange={(e) => setPageNo(Math.max(1, Math.min(pdf.source!.pageCount, Number(e.target.value) || 1)))} />
            </Field>
          )}
        </div>
        <p className="text-sm opacity-60">
          The signature is stamped as a visual image/text. It is <strong>not</strong> a cryptographic
          digital signature and proves nothing about identity or document integrity.
        </p>
      </div>
      <button type="button" disabled={!ready || pdf.working} onClick={apply} className="btn-primary">
        <PenLine className="h-4 w-4" /> {pdf.working ? 'Stamping…' : 'Stamp signature & download'} <Download className="h-4 w-4" />
      </button>
      <PdfNotes pdf={pdf} />
    </div>
  );
}
