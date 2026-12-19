import { useMemo, useState } from 'react';
import { TextIO, Toggle } from '../../components/texttool';

const SAMPLE = '{\n  "name": "Mika Tools",\n  "tools": 255,\n  "private": true,\n  "tags": ["text", "image"],\n  "owner": { "name": "Kazi", "role": "creator" },\n  "note": null\n}';

function pascal(s: string): string {
  const p = s.replace(/[^a-zA-Z0-9]+(.)/g, (_, c: string) => c.toUpperCase())
    .replace(/^./, (c) => c.toUpperCase()).replace(/[^a-zA-Z0-9]/g, '');
  return /^[0-9]/.test(p) ? 'N' + p : p || 'Value';
}

function generate(root: unknown, rootName: string, exportIt: boolean): string {
  const interfaces = new Map<string, string>();
  const used = new Map<string, number>();

  function nameFor(base: string, shape: string): string {
    for (const [n, body] of interfaces) if (body === shape) return n;
    let name = pascal(base);
    const n = (used.get(name) ?? 0) + 1;
    used.set(name, n);
    if (n > 1) name = name + n;
    interfaces.set(name, shape);
    return name;
  }

  function typeOf(value: unknown, hint: string): string {
    if (value === null) return 'null';
    if (Array.isArray(value)) {
      if (!value.length) return 'unknown[]';
      const types = [...new Set(value.map((v) => typeOf(v, hint.replace(/s$/, '') || 'Item')))];
      const inner = types.length === 1 ? types[0] : `(${types.join(' | ')})`;
      return inner.endsWith('[]') && types.length === 1 ? inner + '[]' : `${inner}[]`;
    }
    if (typeof value === 'object') {
      const obj = value as Record<string, unknown>;
      const lines = Object.entries(obj).map(([k, v]) => {
        const key = /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(k) ? k : JSON.stringify(k);
        return `  ${key}: ${typeOf(v, k)};`;
      });
      return nameFor(hint, lines.join('\n'));
    }
    return typeof value; // string | number | boolean
  }

  // Merge object shapes inside arrays so optional keys are detected.
  function mergeArrayObjects(value: unknown): unknown {
    if (Array.isArray(value)) {
      const items = value.map(mergeArrayObjects);
      if (items.length && items.every((i) => i && typeof i === 'object' && !Array.isArray(i))) {
        const merged: Record<string, unknown> = {};
        for (const item of items as Record<string, unknown>[])
          for (const [k, v] of Object.entries(item)) if (!(k in merged)) merged[k] = v;
        return [merged];
      }
      return items;
    }
    if (value && typeof value === 'object') {
      const out: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(value as Record<string, unknown>))
        out[k] = mergeArrayObjects(v);
      return out;
    }
    return value;
  }

  const prepared = mergeArrayObjects(root);
  const rootType = typeOf(prepared, rootName || 'Root');
  const decls = [...interfaces.entries()].map(
    ([name, body]) => `${exportIt ? 'export ' : ''}interface ${name} {\n${body}\n}`);
  if (!interfaces.has(pascal(rootName || 'Root')) || Array.isArray(prepared) || typeof prepared !== 'object' || prepared === null)
    decls.push(`${exportIt ? 'export ' : ''}type ${pascal(rootName || 'Root')} = ${rootType};`);
  return decls.join('\n\n');
}

export default function JsonToTypescript() {
  const [input, setInput] = useState(SAMPLE);
  const [rootName, setRootName] = useState('Root');
  const [exportIt, setExportIt] = useState(true);

  const r = useMemo(() => {
    if (!input.trim()) return { output: '', error: '' };
    try {
      return { output: generate(JSON.parse(input), rootName.trim() || 'Root', exportIt), error: '' };
    } catch (e) {
      return { output: '', error: 'Invalid JSON — ' + (e instanceof Error ? e.message : 'parse error') };
    }
  }, [input, rootName, exportIt]);

  return (
    <TextIO input={input} onInput={setInput} output={r.output} sample={SAMPLE} mono
      inputLabel="JSON" outputLabel="TypeScript interfaces"
      downloadName="types.ts" error={r.error || undefined}
      options={<div className="flex flex-wrap items-end gap-6">
        <div>
          <label htmlFor="jts-root" className="label">Root type name</label>
          <input id="jts-root" className="input w-44 font-mono" value={rootName}
            onChange={(e) => setRootName(e.target.value)} />
        </div>
        <Toggle label="Add export keyword" checked={exportIt} onChange={setExportIt} />
      </div>}
      below={<p className="text-sm opacity-70">
        Types are inferred from this sample only: a field that is sometimes missing or a different
        type in real data will not be marked optional or unioned unless the sample shows it.
        Arrays of objects are merged into one shape.
      </p>} />
  );
}
