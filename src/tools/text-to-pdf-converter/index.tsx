import { useState } from 'react';
import { AreaField, buildTextPdf, grid3, Note, SelectField, TextField, type PdfLine } from '../../components/batch28';
import { ErrorBox } from '../../components/devtool';
import { DownloadButton, Dropzone } from '../../components/ui/primitives';
import { downloadBlob } from '../../lib/utils';

const SAMPLE = `Meeting notes — 19 December 2026

We shipped the new tools batch and verified every calculator against known answers. Publish is waiting on one approval.

Next steps:
- Approve the publish card
- Verify the live site
- Continue toward 600 tools`;

export default function TextToPdfConverter() {
  const [title, setTitle] = useState('Meeting notes');
  const [text, setText] = useState(SAMPLE);
  const [size, setSize] = useState('11');
  const [pageSize, setPageSize] = useState<'a4' | 'letter'>('a4');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  const words = text.trim() ? text.trim().split(/\s+/).length : 0;

  const generate = async () => {
    setError(''); setStatus('');
    if (!text.trim()) { setError('Add some text first.'); return; }
    try {
      const lines: PdfLine[] = [];
      if (title.trim()) lines.push({ text: title.trim(), size: 18, bold: true, gapBefore: 6 });
      for (const para of text.split(/\n{2,}/)) {
        lines.push({ text: para, size: Number(size), gapBefore: 8 });
      }
      const { bytes, pages } = await buildTextPdf(lines, pageSize, title.trim() || undefined);
      downloadBlob(new Blob([bytes as BlobPart], { type: 'application/pdf' }), `${title.trim() || 'document'}.pdf`);
      setStatus(`PDF created — ${pages} page${pages === 1 ? '' : 's'}, ${words.toLocaleString()} words.`);
    } catch {
      setError('Could not build the PDF. Very long documents can run out of memory — try splitting the text.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <Dropzone accept=".txt,.md,text/plain" compact hint="Or drop a .txt file to load it"
          onFiles={async (files) => setText(await files[0].text())} />
        <div className={grid3}>
          <TextField label="Document title" value={title} onChange={setTitle} />
          <SelectField label="Font size" value={size} onChange={setSize}
            options={['10', '11', '12', '14'].map((v) => ({ value: v, label: `${v} pt` }))} />
          <SelectField label="Page size" value={pageSize} onChange={setPageSize} options={[
            { value: 'a4', label: 'A4' }, { value: 'letter', label: 'US Letter' },
          ]} />
        </div>
        <AreaField label="Text" value={text} onChange={setText} rows={10} />
        <ErrorBox message={error} />
        <div className="flex flex-wrap items-center gap-3">
          <DownloadButton label="Download PDF" onClick={generate} />
          <span className="text-sm opacity-70">{words.toLocaleString()} words{status ? ` · ${status}` : ''}</span>
        </div>
      </div>
      <Note>Text is wrapped and paginated automatically with real selectable text (not a screenshot). Standard PDF fonts cover Latin scripts; characters outside that range are dropped, so check Bengali/emoji-heavy text after download.</Note>
    </div>
  );
}
