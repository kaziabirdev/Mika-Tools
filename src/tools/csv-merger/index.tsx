import { useMemo, useState } from 'react';
import { AreaField, CheckField, Note, parseCsv, toCsv } from '../../components/batch28';
import { ErrorBox, OutputPanel } from '../../components/devtool';
import { Dropzone } from '../../components/ui/primitives';

const SAMPLE_A = `name,city,score
Ayesha,Dhaka,92
Rahim,Chattogram,85`;
const SAMPLE_B = `name,city,score
Maria,Lisbon,97
Kenji,Kyoto,88`;

export default function CsvMerger() {
  const [a, setA] = useState(SAMPLE_A);
  const [b, setB] = useState(SAMPLE_B);
  const [extra, setExtra] = useState<string[]>([]);
  const [header, setHeader] = useState(true);
  const [dedupe, setDedupe] = useState(false);

  const result = useMemo(() => {
    const sources = [a, b, ...extra].map(parseCsv).filter((r) => r.length);
    if (!sources.length) return { error: 'Paste at least one CSV, or drop .csv files.', output: '', rows: 0 };
    const head = header ? sources[0][0] : null;
    if (header) {
      const mismatch = sources.findIndex((s) => JSON.stringify(s[0]) !== JSON.stringify(head));
      if (mismatch > 0) {
        return { error: `CSV ${mismatch + 1} has different headers (${sources[mismatch][0].join(', ')}) than the first (${head!.join(', ')}). Fix the headers or turn off header matching.`, output: '', rows: 0 };
      }
    }
    let rows = sources.flatMap((s) => (header ? s.slice(1) : s));
    if (dedupe) {
      const seen = new Set<string>();
      rows = rows.filter((r) => { const k = JSON.stringify(r); if (seen.has(k)) return false; seen.add(k); return true; });
    }
    return { error: '', output: toCsv(head ? [head, ...rows] : rows), rows: rows.length };
  }, [a, b, extra, header, dedupe]);

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <Dropzone accept=".csv,text/csv" multiple compact hint="Drop several .csv files to merge them all"
          onFiles={async (files) => {
            const texts = await Promise.all(files.map((f) => f.text()));
            setA(texts[0] ?? ''); setB(texts[1] ?? ''); setExtra(texts.slice(2));
          }} />
        <div className="grid gap-4 sm:grid-cols-2">
          <AreaField label="CSV 1" value={a} onChange={setA} rows={6} mono />
          <AreaField label="CSV 2" value={b} onChange={setB} rows={6} mono />
        </div>
        {extra.length > 0 && <p className="text-sm opacity-70">Plus {extra.length} more file{extra.length === 1 ? '' : 's'} loaded from drop.</p>}
        <div className="flex flex-wrap gap-5">
          <CheckField label="First row is a header (must match in all files)" checked={header} onChange={setHeader} />
          <CheckField label="Remove exact duplicate rows" checked={dedupe} onChange={setDedupe} />
        </div>
        <ErrorBox message={result.error} />
        {!result.error && <p className="text-sm opacity-70">Merged result: {result.rows} data rows.</p>}
      </div>
      <OutputPanel label="merged.csv" value={result.output} downloadName="merged.csv" />
      <Note>Headers must match exactly when header mode is on — merging files with different columns silently would corrupt your data, so the tool refuses and tells you which file differs.</Note>
    </div>
  );
}
