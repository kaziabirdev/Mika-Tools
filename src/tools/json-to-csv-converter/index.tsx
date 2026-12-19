import { useMemo, useState } from 'react';
import { TextIO, Toggle } from '../../components/texttool';

const SAMPLE = JSON.stringify([
  { name: 'Kazi Abir', city: 'Dhaka', score: 98, address: { zip: '1205' } },
  { name: 'Maria, Ana', city: 'Lisbon', score: 87, address: { zip: '1000' } },
], null, 2);

function flatten(obj: Record<string, unknown>, prefix = '', out: Record<string, unknown> = {}): Record<string, unknown> {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) flatten(v as Record<string, unknown>, key, out);
    else out[key] = v;
  }
  return out;
}
const cell = (v: unknown) => {
  if (v === null || v === undefined) return '';
  const s = typeof v === 'object' ? JSON.stringify(v) : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export default function JsonToCsv() {
  const [input, setInput] = useState(SAMPLE);
  const [flat, setFlat] = useState(true);
  const { output, error } = useMemo(() => {
    if (!input.trim()) return { output: '', error: '' };
    try {
      const data: unknown = JSON.parse(input);
      const rows = Array.isArray(data) ? data : [data];
      if (!rows.length || rows.some((r) => !r || typeof r !== 'object' || Array.isArray(r)))
        return { output: '', error: 'Expected a JSON array of objects (or a single object).' };
      const objs = (rows as Record<string, unknown>[]).map((r) => (flat ? flatten(r) : r));
      const headers = [...new Set(objs.flatMap((o) => Object.keys(o)))];
      const lines = [headers.map(cell).join(','), ...objs.map((o) => headers.map((h) => cell(o[h])).join(','))];
      return { output: lines.join('\n'), error: '' };
    } catch (e) { return { output: '', error: `Invalid JSON: ${e instanceof Error ? e.message : e}` }; }
  }, [input, flat]);
  return (
    <TextIO input={input} onInput={setInput} output={output} sample={SAMPLE} mono error={error}
      inputLabel="JSON (array of objects)" outputLabel="CSV" downloadName="data.csv"
      options={<Toggle label="Flatten nested objects (address.zip)" checked={flat} onChange={setFlat} />} />
  );
}
