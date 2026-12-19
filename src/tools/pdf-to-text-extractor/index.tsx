import { useState } from 'react';
import { CalcError } from '../../components/calc';
import { OutputPanel } from '../../components/devtool';
import { Dropzone } from '../../components/ui/primitives';

/** Extract embedded text per page with Mozilla PDF.js (lazy). No OCR. */
export default function PdfToText() {
  const [output, setOutput] = useState('');
  const [info, setInfo] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = async (files: File[]) => {
    setBusy(true); setError(null); setOutput(''); setInfo('');
    try {
      const pdfjs = await import('pdfjs-dist');
      const worker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
      pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
      const data = new Uint8Array(await files[0].arrayBuffer());
      const doc = await pdfjs.getDocument({ data }).promise;
      const pages: string[] = [];
      let chars = 0;
      for (let p = 1; p <= doc.numPages; p++) {
        const page = await doc.getPage(p);
        const tc = await page.getTextContent();
        let text = '', lastY: number | null = null;
        for (const item of tc.items) {
          if (!('str' in item)) continue;
          const y = Math.round(item.transform[5]);
          if (lastY !== null && y !== lastY) text += '\n';
          else if (text && !text.endsWith('\n') && !text.endsWith(' ')) text += ' ';
          text += item.str;
          lastY = y;
        }
        chars += text.length;
        pages.push(`----- Page ${p} -----\n${text.trim()}`);
      }
      await doc.destroy();
      setOutput(pages.join('\n\n'));
      setInfo(`${files[0].name}: ${doc.numPages} page(s), ${chars.toLocaleString()} characters extracted.` +
        (chars === 0 ? ' No embedded text found — this looks like a scanned/image PDF, which needs OCR (not included).' : ''));
    } catch (e) {
      setError('Could not read that PDF: ' + (e instanceof Error ? e.message : 'unknown error'));
    } finally { setBusy(false); }
  };

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <Dropzone accept="application/pdf,.pdf" onFiles={load} hint="Extracts the PDF's embedded text layer locally — scanned PDFs need OCR and will return empty." />
        <CalcError message={error} />
        {busy && <p className="text-sm opacity-70">Extracting text…</p>}
        {info && <p className="text-sm opacity-80">{info}</p>}
      </div>
      <OutputPanel label="Extracted text" value={output} downloadName="extracted-text.txt"
        placeholder="Upload a PDF and its text will appear here, page by page…" />
    </div>
  );
}
