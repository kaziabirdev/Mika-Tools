import { useMemo, useState } from 'react';
import { Chips, TextIO, Toggle } from '../../components/texttool';

const SAMPLE = 'name,score\nMika,255\nTools,600';

/** Minimal CSV row parser with quoted cells and "" escapes. */
function parseRow(line: string, delim: string): string[] {
  const cells: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (inQuotes) {
      if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (c === '"') inQuotes = false;
      else cur += c;
    } else if (c === '"') inQuotes = true;
    else if (c === delim) { cells.push(cur); cur = ''; }
    else cur += c;
  }
  cells.push(cur);
  return cells.map((c) => c.trim());
}

export default function TableToMarkdown() {
  const [input, setInput] = useState(SAMPLE);
  const [delimiter, setDelimiter] = useState<'auto' | 'comma' | 'tab' | 'semicolon'>('auto');
  const [align, setAlign] = useState<'left' | 'center' | 'right'>('left');
  const [header, setHeader] = useState(true);

  const r = useMemo(() => {
    const lines = input.split(/\r\n?|\n/).filter((l) => l.trim() !== '');
    if (!lines.length) return { output: '', rows: 0, cols: 0 };
    const delim = delimiter === 'comma' ? ',' : delimiter === 'tab' ? '\t'
      : delimiter === 'semicolon' ? ';'
      : lines[0].includes('\t') ? '\t' : lines[0].includes(';') && !lines[0].includes(',') ? ';' : ',';
    const table = lines.map((l) => parseRow(l, delim));
    const cols = Math.max(...table.map((row) => row.length));
    const esc = (c: string) => c.replace(/\|/g, '\\|');
    const render = (row: string[]) =>
      '| ' + Array.from({ length: cols }, (_, i) => esc(row[i] ?? '')).join(' | ') + ' |';
    const sep = align === 'center' ? ':---:' : align === 'right' ? '---:' : '---';
    const head = header ? table[0] : Array.from({ length: cols }, (_, i) => `Column ${i + 1}`);
    const body = header ? table.slice(1) : table;
    const output = [render(head), '| ' + Array(cols).fill(sep).join(' | ') + ' |',
      ...body.map(render)].join('\n');
    return { output, rows: body.length, cols };
  }, [input, delimiter, align, header]);

  return (
    <div className="space-y-5">
      <TextIO input={input} onInput={setInput} output={r.output} sample={SAMPLE} mono
        inputLabel="CSV / TSV data" outputLabel="Markdown table"
        downloadName="table.md" stats={`${r.rows} data rows · ${r.cols} columns`}
        options={<div className="flex flex-wrap items-end gap-6">
          <Chips label="Delimiter" value={delimiter} onChange={setDelimiter} options={[
            { id: 'auto', label: 'Auto-detect' }, { id: 'comma', label: 'Comma' },
            { id: 'tab', label: 'Tab' }, { id: 'semicolon', label: 'Semicolon' },
          ]} />
          <Chips label="Alignment" value={align} onChange={setAlign} options={[
            { id: 'left', label: 'Left' }, { id: 'center', label: 'Center' },
            { id: 'right', label: 'Right' },
          ]} />
          <Toggle label="First row is the header" checked={header} onChange={setHeader} />
        </div>} />
      {r.output && (
        <div className="panel overflow-x-auto">
          <span className="label">Preview</span>
          <pre className="whitespace-pre font-mono text-sm">{r.output}</pre>
        </div>
      )}
    </div>
  );
}
