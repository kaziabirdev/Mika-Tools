import { useEffect, useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { Download, Tags } from 'lucide-react';
import { Field, PdfNotes, PdfUpload, downloadPdf, usePdf } from '../../components/pdftool';
import { baseName } from '../../lib/utils';

interface Meta { title: string; author: string; subject: string; keywords: string; creator: string; producer: string }

export default function PdfMetadataEditor() {
  const pdf = usePdf('edited');
  const [meta, setMeta] = useState<Meta | null>(null);
  const [dates, setDates] = useState('');

  useEffect(() => {
    if (!pdf.source) { setMeta(null); setDates(''); return; }
    let live = true;
    PDFDocument.load(pdf.source.bytes).then((doc) => {
      if (!live) return;
      setMeta({
        title: doc.getTitle() ?? '',
        author: doc.getAuthor() ?? '',
        subject: doc.getSubject() ?? '',
        keywords: (doc.getKeywords() ?? '').toString(),
        creator: doc.getCreator() ?? '',
        producer: doc.getProducer() ?? '',
      });
      const c = doc.getCreationDate();
      const m = doc.getModificationDate();
      setDates(`Created: ${c ? c.toLocaleString() : '—'} · Modified: ${m ? m.toLocaleString() : '—'}`);
    }).catch(() => {});
    return () => { live = false; };
  }, [pdf.source]);

  const set = (k: keyof Meta) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setMeta((prev) => (prev ? { ...prev, [k]: e.target.value } : prev));

  const apply = () => {
    if (!pdf.source || !meta) return;
    const src = pdf.source;
    pdf.run(async () => {
      const doc = await PDFDocument.load(src.bytes);
      doc.setTitle(meta.title);
      doc.setAuthor(meta.author);
      doc.setSubject(meta.subject);
      doc.setKeywords(meta.keywords.split(',').map((k) => k.trim()).filter(Boolean));
      doc.setCreator(meta.creator);
      doc.setProducer(meta.producer);
      doc.setModificationDate(new Date());
      const bytes = await doc.save();
      return `${downloadPdf(bytes, `${baseName(src.name)}-metadata.pdf`)} Metadata updated (title: “${meta.title || '—'}”, author: “${meta.author || '—'}”).`;
    });
  };

  return (
    <div className="space-y-5">
      <PdfUpload pdf={pdf} />
      {pdf.source && meta && (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Title"><input className="input" value={meta.title} onChange={set('title')} aria-label="Title" placeholder="Document title" /></Field>
            <Field label="Author"><input className="input" value={meta.author} onChange={set('author')} aria-label="Author" placeholder="Author name" /></Field>
            <Field label="Subject"><input className="input" value={meta.subject} onChange={set('subject')} aria-label="Subject" placeholder="Subject" /></Field>
            <Field label="Keywords (comma-separated)"><input className="input" value={meta.keywords} onChange={set('keywords')} aria-label="Keywords" placeholder="invoice, 2026, finance" /></Field>
            <Field label="Creator"><input className="input" value={meta.creator} onChange={set('creator')} aria-label="Creator" placeholder="Creator application" /></Field>
            <Field label="Producer"><input className="input" value={meta.producer} onChange={set('producer')} aria-label="Producer" placeholder="Producer" /></Field>
          </div>
          {dates && <p className="text-sm opacity-60">{dates}. Saving updates the modification date to now.</p>}
          <button type="button" disabled={pdf.working} onClick={apply} className="btn-primary">
            <Tags className="h-4 w-4" /> {pdf.working ? 'Saving…' : 'Save metadata & download'} <Download className="h-4 w-4" />
          </button>
        </>
      )}
      <PdfNotes pdf={pdf} />
    </div>
  );
}
