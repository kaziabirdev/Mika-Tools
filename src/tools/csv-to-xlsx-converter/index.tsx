import { useMemo, useState } from 'react';
import { CalcError } from '../../components/calc';
import { downloadBlob } from '../../components/audiotool';
import { Field, Stat } from '../../components/devtool';
import { Chips } from '../../components/texttool';
import { Dropzone } from '../../components/ui/primitives';

const SAMPLE = 'name,age,city\nKazi Abir,30,Dhaka\n"Smith, Jane",25,"New York"\nRahim,41,Chattogram';

/** RFC 4180 CSV parser (quoted fields, embedded commas/newlines). */
export function parseCsv(text: string, delim: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], field = '', inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; } else inQuotes = false;
      } else field += ch;
    } else if (ch === '"') inQuotes = true;
    else if (ch === delim) { row.push(field); field = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(field); field = '';
      if (row.length > 1 || row[0] !== '') rows.push(row);
      row = [];
    } else field += ch;
  }
  row.push(field);
  if (row.length > 1 || row[0] !== '') rows.push(row);
  return rows;
}

export default function CsvToXlsx() {
  const [input, setInput] = useState(SAMPLE);
  const [delim, setDelim] = useState<',' | ';' | '\t'>(',');
  const [sheetName, setSheetName] = useState('Sheet1');
  const [error, setError] = useState<string | null>(null);
  const rows = useMemo(() => parseCsv(input, delim), [input, delim]);
  const cols = rows.reduce((m, r) => Math.max(m, r.length), 0);

  const download = async () => {
    setError(null);
    try {
      const XLSX = await import('xlsx');
      const typed = rows.map((r) => r.map((v) => {
        const n = Number(v);
        return v.trim() !== '' && Number.isFinite(n) && /^-?\d+(\.\d+)?$/.test(v.trim()) ? n : v;
      }));
      const ws = XLSX.utils.aoa_to_sheet(typed);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, (sheetName || 'Sheet1').slice(0, 31));
      const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' }) as ArrayBuffer;
      downloadBlob(new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'converted.xlsx');
    } catch (e) {
      setError('Conversion failed: ' + (e instanceof Error ? e.message : 'unknown error'));
    }
  };

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <Dropzone accept=".csv,.tsv,text/csv" compact
          onFiles={async (f) => { setInput(await f[0].text()); if (f[0].name.endsWith('.tsv')) setDelim('\t'); }}
          hint="Drop a .csv file, or paste CSV below." />
        <div className="flex flex-wrap items-end gap-4">
          <Chips label="Delimiter" value={delim} onChange={setDelim} options={[
            { id: ',', label: 'Comma ,' }, { id: ';', label: 'Semicolon ;' }, { id: '\t', label: 'Tab' },
          ]} />
          <Field label="Sheet name">
            <input aria-label="Sheet name" className="input w-44" value={sheetName} onChange={(e) => setSheetName(e.target.value)} />
          </Field>
        </div>
        <Field label="CSV data">
          <textarea aria-label="CSV data" className="input min-h-40 resize-y font-mono text-sm" value={input}
            onChange={(e) => setInput(e.target.value)} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Stat label="Rows" value={rows.length} />
          <Stat label="Columns" value={cols} />
        </div>
        <p className="text-sm opacity-70">Numeric cells are written as real Excel numbers. Built with SheetJS, loaded only on this page.</p>
        <CalcError message={error} />
        <button type="button" className="btn-primary" disabled={rows.length === 0} onClick={download}>
          Download .xlsx
        </button>
      </div>
    </div>
  );
}
