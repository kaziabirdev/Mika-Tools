import { useState } from 'react';
import { AreaField, buildTextPdf, grid2, Note, SelectField, type PdfLine } from '../../components/batch28';
import { ErrorBox } from '../../components/devtool';
import { DownloadButton, Dropzone } from '../../components/ui/primitives';
import { downloadBlob } from '../../lib/utils';

const SAMPLE = `# Project Report

## Summary
We shipped **600 tools** and verified them all in a real browser.

## Highlights
- Every tool runs 100% in the browser
- No uploads, no sign-up
- \`npm run test:e2e\` passes fully

> Quality over speed — one batch at a time.

## Next steps
1. Publish the batch
2. Verify live
3. Continue to 600`;

const stripInline = (s: string) => s
  .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
  .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
  .replace(/\*\*([^*]+)\*\*/g, '$1').replace(/__([^_]+)__/g, '$1')
  .replace(/\*([^*]+)\*/g, '$1').replace(/_([^_]+)_/g, '$1')
  .replace(/`([^`]+)`/g, '$1').replace(/~~([^~]+)~~/g, '$1');

function mdLines(md: string): PdfLine[] {
  const lines: PdfLine[] = [];
  let inCode = false;
  for (const raw of md.split('\n')) {
    const line = raw.trimEnd();
    if (line.trim().startsWith('```')) { inCode = !inCode; continue; }
    if (inCode) { lines.push({ text: line || ' ', size: 10, mono: true }); continue; }
    const heading = line.match(/^(#{1,6})\s+(.*)$/);
    if (heading) {
      const level = heading[1].length;
      lines.push({ text: stripInline(heading[2]), size: [20, 16, 13.5, 12, 11, 11][level - 1], bold: true, gapBefore: level === 1 ? 4 : 12 });
      continue;
    }
    if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) { lines.push({ text: '—'.repeat(24), size: 10, gapBefore: 6 }); continue; }
    const bullet = line.match(/^\s*[-*+]\s+(.*)$/);
    if (bullet) { lines.push({ text: stripInline(bullet[1]), size: 11, bullet: true }); continue; }
    const numbered = line.match(/^\s*(\d+)[.)]\s+(.*)$/);
    if (numbered) { lines.push({ text: `${numbered[1]}. ${stripInline(numbered[2])}`, size: 11, bullet: false }); continue; }
    const quote = line.match(/^>\s?(.*)$/);
    if (quote) { lines.push({ text: stripInline(quote[1]), size: 11, gapBefore: 4 }); continue; }
    if (!line.trim()) continue;
    lines.push({ text: stripInline(line), size: 11, gapBefore: 6 });
  }
  return lines;
}

export default function MarkdownToPdf() {
  const [md, setMd] = useState(SAMPLE);
  const [pageSize, setPageSize] = useState<'a4' | 'letter'>('a4');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  const generate = async () => {
    setError(''); setStatus('');
    if (!md.trim()) { setError('Add some Markdown first.'); return; }
    try {
      const title = md.match(/^#\s+(.*)$/m)?.[1]?.trim();
      const { bytes, pages } = await buildTextPdf(mdLines(md), pageSize, title);
      downloadBlob(new Blob([bytes as BlobPart], { type: 'application/pdf' }), `${title || 'document'}.pdf`);
      setStatus(`PDF created — ${pages} page${pages === 1 ? '' : 's'}.`);
    } catch {
      setError('Could not build the PDF from that Markdown.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <Dropzone accept=".md,.markdown,.txt,text/markdown" compact hint="Or drop a .md file to load it"
          onFiles={async (files) => setMd(await files[0].text())} />
        <div className={grid2}>
          <SelectField label="Page size" value={pageSize} onChange={setPageSize} options={[
            { value: 'a4', label: 'A4' }, { value: 'letter', label: 'US Letter' },
          ]} />
        </div>
        <AreaField label="Markdown" value={md} onChange={setMd} rows={12} mono />
        <ErrorBox message={error} />
        <div className="flex flex-wrap items-center gap-3">
          <DownloadButton label="Download PDF" onClick={generate} />
          {status && <span className="text-sm opacity-70">{status}</span>}
        </div>
      </div>
      <Note>Basic Markdown renderer: headings, bold/italic (rendered as plain text), lists, quotes, code blocks and rules become clean selectable PDF text. Tables, images and HTML are not rendered — use your browser's Print → Save as PDF for full styling.</Note>
    </div>
  );
}
