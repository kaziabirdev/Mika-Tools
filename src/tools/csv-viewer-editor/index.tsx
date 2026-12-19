import { useState } from 'react';
import { CalcError } from '../../components/calc';
import { downloadBlob } from '../../components/audiotool';
import { Dropzone } from '../../components/ui/primitives';

function parseCsv(text: string): string[][] {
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
const esc = (c: string) => /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c;

export default function CsvViewerEditor() {
  const [rows, setRows] = useState<string[][]>([
    ['Name', 'City', 'Score'],
    ['Ayesha', 'Dhaka', '92'],
    ['Rahim', 'Chattogram', '85'],
    ['Maria', 'Lisbon', '97'],
  ]);
  const [name, setName] = useState('data.csv');
  const [error, setError] = useState<string | null>(null);
  const cols = Math.max(...rows.map((r) => r.length), 1);

  const load = async (files: File[]) => {
    setError(null);
    try {
      const parsed = parseCsv(await files[0].text());
      if (!parsed.length) { setError('That file contains no CSV rows.'); return; }
      setRows(parsed.slice(0, 500)); setName(files[0].name);
      if (parsed.length > 500) setError(`Showing first 500 of ${parsed.length} rows to keep editing fast.`);
    } catch { setError('Could not read that file as CSV text.'); }
  };
  const setCell = (r: number, c: number, v: string) =>
    setRows(rows.map((row, i) => i === r ? Array.from({ length: cols }, (_, j) => j === c ? v : row[j] ?? '') : row));
  const download = () => downloadBlob(
    new Blob([rows.map((r) => r.map(esc).join(',')).join('\n')], { type: 'text/csv' }), name);

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <Dropzone accept=".csv,text/csv,text/plain" onFiles={load} hint="Parsed locally — quoted cells with commas are supported." />
        <CalcError message={error} />
        <p className="text-sm opacity-70">{rows.length} rows × {cols} columns · click any cell to edit</p>
        <div className="overflow-x-auto rounded-2xl border border-neutral-200 dark:border-neutral-800">
          <table className="w-full text-sm">
            <tbody>
              {rows.map((row, r) => (
                <tr key={r} className={r === 0 ? 'bg-violet-500/10 font-semibold' : ''}>
                  {Array.from({ length: cols }, (_, c) => (
                    <td key={c} className="border-b border-neutral-100 p-1 dark:border-neutral-800">
                      <input aria-label={`Row ${r + 1} column ${c + 1}`} value={row[c] ?? ''}
                        onChange={(e) => setCell(r, c, e.target.value)}
                        className="w-full min-w-24 rounded bg-transparent px-2 py-1 outline-none focus:bg-violet-500/10" />
                    </td>
                  ))}
                  <td className="p-1">
                    <button type="button" aria-label={`Delete row ${r + 1}`} className="text-red-500"
                      onClick={() => setRows(rows.filter((_, i) => i !== r))}>✕</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="button" className="btn-secondary" onClick={() => setRows([...rows, Array(cols).fill('')])}>Add row</button>
          <button type="button" className="btn-secondary" onClick={() => setRows(rows.map((r) => [...r, '']))}>Add column</button>
          <button type="button" className="btn-primary" onClick={download}>Download CSV</button>
        </div>
      </div>
    </div>
  );
}
