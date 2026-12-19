import { useMemo, useState } from 'react';
import { ResultPanel, Stat } from '../../components/calc';
import { TextIO } from '../../components/texttool';

const SAMPLE = '{\n  "name": "Mika Tools",\n  "tools": 195,\n  "private": true,\n  "categories": ["text", "image", "pdf"]\n}';
function depth(v: unknown): number {
  if (Array.isArray(v)) return 1 + Math.max(0, ...v.map(depth));
  if (v && typeof v === 'object') return 1 + Math.max(0, ...Object.values(v).map(depth));
  return 0;
}
function countKeys(v: unknown): number {
  if (Array.isArray(v)) return v.reduce((s, x) => s + countKeys(x), 0);
  if (v && typeof v === 'object')
    return Object.keys(v).length + Object.values(v).reduce((s, x) => s + countKeys(x), 0);
  return 0;
}

/** Locate the first syntax error position (native messages omit it in some engines). */
function errorPosition(src: string): number {
  let i = 0;
  const ws = () => { while (i < src.length && ' \t\n\r'.includes(src[i])) i++; };
  const fail = (): never => { throw i; };
  function value(): void {
    ws();
    const c = src[i];
    if (c === '{') { i++; ws(); if (src[i] === '}') { i++; return; }
      for (;;) { ws(); string(); ws(); if (src[i] !== ':') fail(); i++; value(); ws();
        if (src[i] === ',') { i++; continue; } if (src[i] === '}') { i++; return; } fail(); } }
    if (c === '[') { i++; ws(); if (src[i] === ']') { i++; return; }
      for (;;) { value(); ws(); if (src[i] === ',') { i++; continue; }
        if (src[i] === ']') { i++; return; } fail(); } }
    if (c === '"') { string(); return; }
    if (src.startsWith('true', i)) { i += 4; return; }
    if (src.startsWith('false', i)) { i += 5; return; }
    if (src.startsWith('null', i)) { i += 4; return; }
    const m = /^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?/.exec(src.slice(i));
    if (m) { i += m[0].length; return; }
    fail();
  }
  function string(): void {
    if (src[i] !== '"') fail();
    i++;
    while (i < src.length && src[i] !== '"') { if (src[i] === '\\') i++; i++; }
    if (i >= src.length) fail();
    i++;
  }
  try { value(); ws(); if (i < src.length) return i; } catch (pos) { return pos as number; }
  return src.length;
}

export default function JsonValidator() {
  const [text, setText] = useState(SAMPLE);
  const r = useMemo(() => {
    if (!text.trim()) return { valid: false, message: 'Paste JSON to validate.', output: '' };
    try {
      const value: unknown = JSON.parse(text);
      const type = Array.isArray(value) ? 'Array' : value === null ? 'Null' : typeof value;
      return {
        valid: true, message: 'Valid JSON ✓', output: JSON.stringify(value, null, 2),
        type: type[0].toUpperCase() + type.slice(1),
        keys: countKeys(value), depth: depth(value),
        items: Array.isArray(value) ? value.length : value && typeof value === 'object' ? Object.keys(value).length : 1,
      };
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Invalid JSON';
      const posMatch = /position (\d+)/.exec(msg);
      let where = '';
      {
        const pos = posMatch ? Number(posMatch[1]) : errorPosition(text);
        const before = text.slice(0, pos);
        const line = before.split('\n').length;
        const col = pos - before.lastIndexOf('\n');
        where = `Line ${line}, column ${col}`;
      }
      return { valid: false, message: `Invalid JSON — ${msg}`, output: '', where };
    }
  }, [text]);
  return (
    <div className="space-y-5">
      <TextIO input={text} onInput={setText} output={r.output} sample={SAMPLE} mono
        inputLabel="JSON to validate" outputLabel="Formatted (when valid)"
        error={r.valid ? undefined : r.message}
        stats={r.valid ? 'Valid ✓' : 'Invalid ✗'} />
      {r.valid && (
        <ResultPanel copyText={r.output}>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat hero label="Status" value="Valid JSON ✓" />
            <Stat label="Root type" value={r.type!} />
            <Stat label="Top-level items" value={String(r.items)} />
            <Stat label="Total keys / Max depth" value={`${r.keys} / ${r.depth}`} />
          </div>
          <p className="text-sm opacity-70">Syntax validation only — no schema is checked. For formatting options use the JSON Formatter.</p>
        </ResultPanel>
      )}
      {!r.valid && r.where && <p className="text-sm font-medium text-red-600 dark:text-red-400">Error at {r.where}.</p>}
    </div>
  );
}
