import { useMemo, useState } from 'react';
import { TextIO, Toggle } from '../../components/texttool';

const SAMPLE = 'name,city,score,active\nKazi Abir,Dhaka,98,true\n"Maria, Ana",Lisbon,87,false';

export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], field = '', inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else inQuotes = false; }
      else field += c;
    } else if (c === '"') inQuotes = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field); field = '';
      if (row.length > 1 || row[0] !== '') rows.push(row);
      row = [];
    } else field += c;
  }
  row.push(field);
  if (row.length > 1 || row[0] !== '') rows.push(row);
  return rows;
}

const infer = (s: string): unknown => {
  if (s === '') return null;
  if (/^(true|false)$/i.test(s)) return s.toLowerCase() === 'true';
  if (/^-?\d+(\.\d+)?([eE][+-]?\d+)?$/.test(s)) return Number(s);
  return s;
};

export default function CsvToJson() {
  const [input, setInput] = useState(SAMPLE);
  const [types, setTypes] = useState(true);
  const { output, error } = useMemo(() => {
    if (!input.trim()) return { output: '', error: '' };
    const rows = parseCsv(input);
    if (rows.length < 2) return { output: '', error: 'Need a header row plus at least one data row.' };
    const headers = rows[0].map((h) => h.trim());
    const objs = rows.slice(1).map((r) => Object.fromEntries(headers.map((h, i) => [h, types ? infer((r[i] ?? '').trim()) : (r[i] ?? '')])));
    return { output: JSON.stringify(objs, null, 2), error: '' };
  }, [input, types]);
  return (
    <TextIO input={input} onInput={setInput} output={output} sample={SAMPLE} mono error={error}
      inputLabel="CSV (first row = headers)" outputLabel="JSON" downloadName="data.json"
      options={<Toggle label="Infer numbers & booleans" checked={types} onChange={setTypes} />} />
  );
}
