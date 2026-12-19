import { useEffect, useRef, useState } from 'react';
import JsBarcode from 'jsbarcode';
import { SelectField } from '../../components/calc';
import { CalcError } from '../../components/calc';
import { DownloadButton } from '../../components/ui/primitives';

type Format = 'CODE128' | 'EAN13' | 'UPC' | 'CODE39';
const HINTS: Record<Format, string> = {
  CODE128: 'Any ASCII text, e.g. MIKA-2026',
  EAN13: '12 digits (check digit added) or 13 digits',
  UPC: '11 digits (check digit added) or 12 digits',
  CODE39: 'Uppercase letters, digits and - . $ / + % space',
};

export default function BarcodeGenerator() {
  const [format, setFormat] = useState<Format>('CODE128');
  const [value, setValue] = useState('MIKA-2026');
  const [error, setError] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) return;
    try {
      JsBarcode(svgRef.current, value || ' ', { format, width: 2, height: 90, displayValue: true, fontSize: 16, margin: 12, background: '#ffffff', lineColor: '#000000' });
      setError(value ? null : 'Enter a value to encode.');
    } catch {
      setError(`Invalid value for ${format}. ${HINTS[format]}.`);
    }
  }, [format, value]);

  const downloadSvg = () => {
    if (!svgRef.current) return;
    const blob = new Blob([new XMLSerializer().serializeToString(svgRef.current)], { type: 'image/svg+xml' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'barcode.svg'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  };
  const downloadPng = () => {
    if (!svgRef.current) return;
    const svg = new XMLSerializer().serializeToString(svgRef.current);
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = img.width * 3; c.height = img.height * 3;
      const ctx = c.getContext('2d')!; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0, c.width, c.height);
      c.toBlob((b) => { if (!b) return; const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'barcode.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); });
    };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  };

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField label="Barcode format" value={format} onChange={(v) => { setFormat(v); setValue(v === 'EAN13' ? '590123412345' : v === 'UPC' ? '03600029145' : v === 'CODE39' ? 'MIKA-2026' : 'MIKA-2026'); }}
            options={[{ value: 'CODE128', label: 'Code 128' }, { value: 'EAN13', label: 'EAN-13' }, { value: 'UPC', label: 'UPC-A' }, { value: 'CODE39', label: 'Code 39' }]} />
          <div>
            <label className="label" htmlFor="bc-val">Value</label>
            <input id="bc-val" aria-label="Value" className="input w-full font-mono" value={value} onChange={(e) => setValue(e.target.value)} />
            <p className="mt-1 text-xs opacity-60">{HINTS[format]}</p>
          </div>
        </div>
      </div>
      <CalcError message={error} />
      <div className="panel space-y-4">
        <div className="overflow-x-auto rounded-xl bg-white p-4 text-center">
          <svg ref={svgRef} role="img" aria-label={`Barcode for ${value}`} className="mx-auto max-w-full" />
        </div>
        <div className="flex flex-wrap gap-2">
          <DownloadButton onClick={downloadPng} label="Download PNG" disabled={!!error} />
          <DownloadButton onClick={downloadSvg} label="Download SVG" disabled={!!error} />
        </div>
      </div>
    </div>
  );
}
