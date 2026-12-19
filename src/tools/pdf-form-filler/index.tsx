import { useEffect, useState } from 'react';
import {
  PDFCheckBox, PDFDocument, PDFDropdown, PDFOptionList, PDFRadioGroup, PDFTextField, StandardFonts, rgb,
} from 'pdf-lib';
import { Download, FilePen } from 'lucide-react';
import { PdfNotes, PdfUpload, downloadPdf, usePdf } from '../../components/pdftool';
import { baseName } from '../../lib/utils';

interface FieldInfo { name: string; type: 'text' | 'checkbox' | 'dropdown' | 'radio' | 'optionlist' | 'other'; options: string[]; value: string }

async function sampleFormFile(): Promise<File> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([595.28, 841.89]);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  page.drawText('Mika Tools sample form', { x: 50, y: 770, size: 20, font });
  const form = doc.getForm();
  const labels: [string, string, number][] = [
    ['Full name', 'fullName', 700], ['Email', 'email', 650], ['City', 'city', 600],
  ];
  for (const [label, name, y] of labels) {
    page.drawText(label, { x: 50, y: y + 6, size: 12, font });
    const f = form.createTextField(name);
    f.addToPage(page, { x: 160, y, width: 280, height: 22, textColor: rgb(0, 0, 0) });
  }
  page.drawText('Subscribe to updates', { x: 50, y: 556, size: 12, font });
  form.createCheckBox('subscribe').addToPage(page, { x: 210, y: 550, width: 16, height: 16 });
  page.drawText('Plan', { x: 50, y: 506, size: 12, font });
  const dd = form.createDropdown('plan');
  dd.addOptions(['Free', 'Pro', 'Team']);
  dd.addToPage(page, { x: 160, y: 500, width: 180, height: 22 });
  const bytes = await doc.save();
  return new File([bytes.buffer as ArrayBuffer], 'sample-form.pdf', { type: 'application/pdf' });
}

export default function PdfFormFiller() {
  const pdf = usePdf('filled');
  const [fields, setFields] = useState<FieldInfo[] | null>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  const [flatten, setFlatten] = useState(false);

  useEffect(() => {
    if (!pdf.source) { setFields(null); return; }
    let cancelled = false;
    (async () => {
      const doc = await PDFDocument.load(pdf.source!.bytes);
      const infos: FieldInfo[] = doc.getForm().getFields().map((f) => {
        const name = f.getName();
        if (f instanceof PDFTextField) return { name, type: 'text', options: [], value: f.getText() ?? '' };
        if (f instanceof PDFCheckBox) return { name, type: 'checkbox', options: [], value: f.isChecked() ? 'true' : 'false' };
        if (f instanceof PDFDropdown) return { name, type: 'dropdown', options: f.getOptions(), value: f.getSelected()[0] ?? '' };
        if (f instanceof PDFRadioGroup) return { name, type: 'radio', options: f.getOptions(), value: f.getSelected() ?? '' };
        if (f instanceof PDFOptionList) return { name, type: 'optionlist', options: f.getOptions(), value: f.getSelected()[0] ?? '' };
        return { name, type: 'other', options: [], value: '' };
      });
      if (cancelled) return;
      setFields(infos);
      setValues(Object.fromEntries(infos.map((i) => [i.name, i.value])));
    })().catch(() => { if (!cancelled) setFields([]); });
    return () => { cancelled = true; };
  }, [pdf.source]);

  const apply = () => {
    if (!pdf.source || !fields?.length) return;
    const src = pdf.source;
    pdf.run(async () => {
      const doc = await PDFDocument.load(src.bytes);
      const form = doc.getForm();
      let filled = 0;
      for (const info of fields) {
        const v = values[info.name] ?? '';
        try {
          if (info.type === 'text') { form.getTextField(info.name).setText(v); filled++; }
          else if (info.type === 'checkbox') {
            const cb = form.getCheckBox(info.name);
            if (v === 'true') cb.check(); else cb.uncheck();
            filled++;
          } else if (info.type === 'dropdown' && v) { form.getDropdown(info.name).select(v); filled++; }
          else if (info.type === 'radio' && v) { form.getRadioGroup(info.name).select(v); filled++; }
          else if (info.type === 'optionlist' && v) { form.getOptionList(info.name).select(v); filled++; }
        } catch { /* read-only or invalid field: skip, reported in count */ }
      }
      if (flatten) form.flatten();
      const bytes = await doc.save();
      return `${downloadPdf(bytes, `${baseName(src.name)}-filled.pdf`)} Filled ${filled} of ${fields.length} form fields${flatten ? ' and flattened them (no longer editable)' : ''}.`;
    });
  };

  return (
    <div className="space-y-5">
      <PdfUpload pdf={pdf} hint="One PDF with fillable AcroForm fields — processed locally, nothing is uploaded." />
      {!pdf.source && (
        <button type="button" className="btn-secondary"
          onClick={async () => pdf.onFiles([await sampleFormFile()])}>
          Load sample form
        </button>
      )}
      {pdf.source && fields === null && <p className="text-sm opacity-60">Reading form fields…</p>}
      {pdf.source && fields !== null && fields.length === 0 && (
        <p className="rounded-xl bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-200">
          This PDF has no fillable AcroForm fields, so there is nothing to fill. To write on a flat PDF,
          use PDF Text Adder or PDF Signature Adder instead.
        </p>
      )}
      {pdf.source && fields && fields.length > 0 && (
        <>
          <p className="text-sm opacity-70">{fields.length} form fields found:</p>
          <div className="panel space-y-4">
            {fields.map((f) => (
              <div key={f.name}>
                <label className="label" htmlFor={`field-${f.name}`}>{f.name} ({f.type})</label>
                {f.type === 'checkbox' ? (
                  <input id={`field-${f.name}`} type="checkbox" aria-label={f.name}
                    checked={values[f.name] === 'true'}
                    onChange={(e) => setValues((v) => ({ ...v, [f.name]: e.target.checked ? 'true' : 'false' }))} />
                ) : f.options.length > 0 ? (
                  <select id={`field-${f.name}`} className="input" aria-label={f.name}
                    value={values[f.name] ?? ''}
                    onChange={(e) => setValues((v) => ({ ...v, [f.name]: e.target.value }))}>
                    <option value="">— choose —</option>
                    {f.options.map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                ) : f.type === 'text' ? (
                  <input id={`field-${f.name}`} className="input" aria-label={f.name}
                    value={values[f.name] ?? ''}
                    onChange={(e) => setValues((v) => ({ ...v, [f.name]: e.target.value }))} />
                ) : (
                  <p className="text-sm opacity-60">This field type cannot be edited here and will be left as-is.</p>
                )}
              </div>
            ))}
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={flatten} onChange={(e) => setFlatten(e.target.checked)} />
              Flatten after filling (fields become fixed text, no longer editable)
            </label>
          </div>
          <button type="button" disabled={pdf.working} onClick={apply} className="btn-primary">
            <FilePen className="h-4 w-4" /> {pdf.working ? 'Filling…' : 'Fill form & download'} <Download className="h-4 w-4" />
          </button>
        </>
      )}
      <PdfNotes pdf={pdf} />
    </div>
  );
}
