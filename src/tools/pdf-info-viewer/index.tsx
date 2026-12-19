import { useEffect, useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { PdfNotes, PdfUpload, usePdf } from '../../components/pdftool';
import { CopyButton } from '../../components/ui/primitives';
import { formatBytes } from '../../lib/utils';

const PT_TO_MM = 25.4 / 72;
const PAPER: [string, number, number][] = [
  ['A4', 595.28, 841.89], ['A5', 419.53, 595.28], ['A3', 841.89, 1190.55],
  ['Letter', 612, 792], ['Legal', 612, 1008], ['Tabloid', 792, 1224],
];
function paperName(w: number, h: number): string {
  for (const [name, pw, ph] of PAPER) {
    if (Math.abs(w - pw) < 3 && Math.abs(h - ph) < 3) return name;
    if (Math.abs(w - ph) < 3 && Math.abs(h - pw) < 3) return `${name} landscape`;
  }
  return 'Custom';
}

export default function PdfInfoViewer() {
  const pdf = usePdf('inspected');
  const [rows, setRows] = useState<[string, string][]>([]);

  useEffect(() => {
    if (!pdf.source) { setRows([]); return; }
    let live = true;
    const src = pdf.source;
    PDFDocument.load(src.bytes).then((doc) => {
      if (!live) return;
      const header = new TextDecoder('latin1').decode(src.bytes.slice(0, 32));
      const version = header.match(/%PDF-(\d+\.\d+)/)?.[1] ?? 'unknown';
      const sizes = src.pageSizes;
      const distinct = [...new Set(sizes.map((s) => `${Math.round(s.width)}×${Math.round(s.height)}`))];
      const first = sizes[0];
      setRows([
        ['File name', src.name],
        ['File size', formatBytes(src.size)],
        ['PDF version', version],
        ['Pages', String(src.pageCount)],
        ['First page size', `${first.width.toFixed(1)} × ${first.height.toFixed(1)} pt (${(first.width * PT_TO_MM).toFixed(1)} × ${(first.height * PT_TO_MM).toFixed(1)} mm) — ${paperName(first.width, first.height)}`],
        ['Distinct page sizes', distinct.join(', ') + ' pt'],
        ['Rotations', [...new Set(sizes.map((s) => `${s.rotation}°`))].join(', ')],
        ['Title', doc.getTitle() || '—'],
        ['Author', doc.getAuthor() || '—'],
        ['Subject', doc.getSubject() || '—'],
        ['Keywords', (doc.getKeywords() ?? '').toString() || '—'],
        ['Creator', doc.getCreator() || '—'],
        ['Producer', doc.getProducer() || '—'],
        ['Created', doc.getCreationDate()?.toLocaleString() ?? '—'],
        ['Modified', doc.getModificationDate()?.toLocaleString() ?? '—'],
      ]);
    }).catch(() => {});
    return () => { live = false; };
  }, [pdf.source]);

  const summary = rows.map(([k, v]) => `${k}: ${v}`).join('\n');

  return (
    <div className="space-y-5">
      <PdfUpload pdf={pdf} />
      {pdf.source && rows.length > 0 && (
        <>
          <div className="overflow-hidden rounded-2xl border border-neutral-200 dark:border-neutral-800">
            <table className="w-full text-sm">
              <tbody>
                {rows.map(([k, v]) => (
                  <tr key={k} className="border-b border-neutral-100 last:border-0 dark:border-neutral-800/60">
                    <th className="w-44 px-4 py-2.5 text-left align-top font-semibold opacity-70">{k}</th>
                    <td className="px-4 py-2.5 break-words">{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <CopyButton text={summary} label="Copy summary" />
        </>
      )}
      <PdfNotes pdf={pdf} />
    </div>
  );
}
