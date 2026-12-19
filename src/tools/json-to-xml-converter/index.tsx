import { useMemo, useState } from 'react';
import { ErrorBox, Field, OutputPanel } from '../../components/devtool';

const SAMPLE = '{\n  "book": {\n    "@id": "bk101",\n    "title": "XML Guide",\n    "price": 44.95,\n    "tag": ["reference", "web"]\n  }\n}';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const validName = (s: string) => /^[A-Za-z_][\w.-]*$/.test(s) ? s : 'item';

function toXml(name: string, value: unknown, depth: number): string {
  const pad = '  '.repeat(depth);
  const tag = validName(name);
  if (Array.isArray(value)) return value.map((v) => toXml(tag, v, depth)).join('\n');
  if (value === null || value === undefined) return `${pad}<${tag}/>`;
  if (typeof value !== 'object') return `${pad}<${tag}>${esc(String(value))}</${tag}>`;
  const obj = value as Record<string, unknown>;
  const attrs = Object.entries(obj).filter(([k]) => k.startsWith('@'))
    .map(([k, v]) => ` ${validName(k.slice(1))}="${esc(String(v))}"`).join('');
  const children = Object.entries(obj).filter(([k]) => !k.startsWith('@') && k !== '#text');
  const text = obj['#text'] !== undefined ? esc(String(obj['#text'])) : '';
  if (children.length === 0) {
    return text ? `${pad}<${tag}${attrs}>${text}</${tag}>` : `${pad}<${tag}${attrs}/>`;
  }
  const inner = children.map(([k, v]) => toXml(k, v, depth + 1)).join('\n');
  return `${pad}<${tag}${attrs}>${text ? '\n' + pad + '  ' + text : ''}\n${inner}\n${pad}</${tag}>`;
}

export default function JsonToXml() {
  const [input, setInput] = useState(SAMPLE);
  const [root, setRoot] = useState('catalog');
  const { output, error } = useMemo(() => {
    if (!input.trim()) return { output: '', error: '' };
    try {
      const data: unknown = JSON.parse(input);
      const body = (data !== null && typeof data === 'object' && !Array.isArray(data) && Object.keys(data).length === 1)
        ? toXml(Object.keys(data)[0], Object.values(data)[0], 0)
        : toXml(root || 'root', data, 0);
      return { output: `<?xml version="1.0" encoding="UTF-8"?>\n${body}`, error: '' };
    } catch (e) {
      return { output: '', error: 'Invalid JSON: ' + (e instanceof Error ? e.message : 'parse error') };
    }
  }, [input, root]);

  return (
    <div className="space-y-5">
      <div className="panel space-y-3">
        <Field label="Root element name (used when JSON has several top-level keys)" hint="Keys starting with @ become attributes; arrays become repeated elements; invalid XML names become <item>.">
          <input aria-label="Root element name" className="input w-full max-w-xs font-mono" value={root}
            onChange={(e) => setRoot(e.target.value)} />
        </Field>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="panel">
          <Field label="JSON">
            <textarea aria-label="JSON" className="input min-h-56 resize-y font-mono text-sm" value={input}
              onChange={(e) => setInput(e.target.value)} placeholder="Paste JSON here…" />
          </Field>
          <div className="mt-3 flex gap-2">
            <button type="button" className="btn-secondary" onClick={() => setInput(SAMPLE)}>Load Sample</button>
            <button type="button" className="btn-secondary" disabled={!input} onClick={() => setInput('')}>Clear</button>
          </div>
        </div>
        <OutputPanel label="XML" value={output} downloadName="converted.xml" />
      </div>
      <ErrorBox message={error} />
    </div>
  );
}
