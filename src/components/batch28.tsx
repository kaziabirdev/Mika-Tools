import type { ReactNode } from 'react';
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib';

export const grid2 = 'grid gap-4 sm:grid-cols-2';
export const grid3 = 'grid gap-4 sm:grid-cols-3';

export function Note({ children }: { children: ReactNode }) {
  return <p className="rounded-xl bg-violet-500/10 px-4 py-3 text-sm leading-relaxed">{children}</p>;
}

export function TextField({ label, value, onChange, placeholder, hint }: {
  label: string; value: string; onChange: (v: string) => void; placeholder?: string; hint?: string;
}) {
  return (
    <div>
      <span className="label">{label}</span>
      <input aria-label={label} className="input" value={value} placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)} />
      {hint && <p className="mt-1 text-xs opacity-60">{hint}</p>}
    </div>
  );
}

export function AreaField({ label, value, onChange, rows = 6, mono = false, placeholder }: {
  label: string; value: string; onChange: (v: string) => void; rows?: number; mono?: boolean; placeholder?: string;
}) {
  return (
    <div>
      <span className="label">{label}</span>
      <textarea aria-label={label} className={`input resize-y ${mono ? 'font-mono text-sm' : ''}`} rows={rows}
        value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

export function SelectField<T extends string>({ label, value, onChange, options }: {
  label: string; value: T; onChange: (v: T) => void; options: { value: T; label: string }[];
}) {
  return (
    <div>
      <span className="label">{label}</span>
      <select aria-label={label} className="input" value={value} onChange={(e) => onChange(e.target.value as T)}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

export function CheckField({ label, checked, onChange }: {
  label: string; checked: boolean; onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm">
      <input type="checkbox" className="h-4 w-4 accent-violet-600" checked={checked}
        onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}

export const slugify = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

/* ---------- CSV (RFC 4180 quoting) ---------- */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = []; let row: string[] = [], cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); cell = '';
      if (row.some((c) => c !== '')) rows.push(row);
      row = [];
    } else cell += ch;
  }
  row.push(cell);
  if (row.some((c) => c !== '')) rows.push(row);
  return rows;
}
const escCell = (c: string) => /[",\n\r]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c;
export const toCsv = (rows: string[][]) => rows.map((r) => r.map(escCell).join(',')).join('\n') + '\n';

/* ---------- PDF text layout (pdf-lib, WinAnsi-safe) ---------- */
export interface PdfLine { text: string; size: number; bold?: boolean; mono?: boolean; gapBefore?: number; bullet?: boolean }

// Standard PDF fonts encode WinAnsi only; map common punctuation, drop the rest honestly.
export const pdfSafe = (s: string) => s
  .replace(/[‘’]/g, "'").replace(/[“”]/g, '"')
  .replace(/–/g, '-').replace(/—/g, '--').replace(/…/g, '...')
  .replace(/[^\x09\x0A\x0D\x20-\x7E\xA0-\xFF]/g, '');

function wrap(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const out: string[] = [];
  for (const para of text.split('\n')) {
    if (!para.trim()) { out.push(''); continue; }
    let line = '';
    for (const word of para.split(/\s+/)) {
      const trial = line ? `${line} ${word}` : word;
      if (font.widthOfTextAtSize(trial, size) <= maxWidth) { line = trial; continue; }
      if (line) out.push(line);
      if (font.widthOfTextAtSize(word, size) <= maxWidth) { line = word; continue; }
      // very long word: hard-split by characters
      let chunk = '';
      for (const ch of word) {
        if (font.widthOfTextAtSize(chunk + ch, size) > maxWidth && chunk) { out.push(chunk); chunk = ch; }
        else chunk += ch;
      }
      line = chunk;
    }
    if (line) out.push(line);
  }
  return out;
}

export async function buildTextPdf(lines: PdfLine[], pageSize: 'a4' | 'letter', title?: string): Promise<{ bytes: Uint8Array; pages: number }> {
  const doc = await PDFDocument.create();
  if (title) doc.setTitle(title);
  doc.setProducer('Mika Tools');
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const mono = await doc.embedFont(StandardFonts.Courier);
  const [w, h] = pageSize === 'a4' ? [595.28, 841.89] : [612, 792];
  const margin = 56;
  let page: PDFPage = doc.addPage([w, h]);
  let y = h - margin;
  const newPage = () => { page = doc.addPage([w, h]); y = h - margin; };
  for (const line of lines) {
    const font = line.mono ? mono : line.bold ? bold : regular;
    const indent = line.bullet ? 16 : 0;
    const wrapped = wrap(pdfSafe(line.text), font, line.size, w - margin * 2 - indent);
    y -= line.gapBefore ?? 0;
    wrapped.forEach((text, i) => {
      const leading = line.size * 1.45;
      if (y - leading < margin) newPage();
      y -= leading;
      if (text) {
        if (line.bullet && i === 0) page.drawText('-', { x: margin + 2, y, size: line.size, font, color: rgb(0.1, 0.1, 0.12) });
        page.drawText(text, { x: margin + indent, y, size: line.size, font, color: rgb(0.1, 0.1, 0.12) });
      }
    });
  }
  const bytes = await doc.save();
  return { bytes, pages: doc.getPageCount() };
}
