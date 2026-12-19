import { useMemo, useState } from 'react';
import { ErrorBox, Field, OutputPanel } from '../../components/devtool';
import { Toggle } from '../../components/texttool';

const SAMPLE = '<catalog>\n  <book id="bk101" available="true">\n    <title>XML Guide</title>\n    <price>44.95</price>\n    <tag>reference</tag>\n    <tag>web</tag>\n  </book>\n</catalog>';

function coerce(s: string): unknown {
  if (s === 'true') return true;
  if (s === 'false') return false;
  if (s === 'null') return null;
  if (/^-?\d+(\.\d+)?([eE][+-]?\d+)?$/.test(s)) return Number(s);
  return s;
}

function elementToValue(el: Element, typed: boolean): unknown {
  const attrs: Record<string, unknown> = {};
  for (const a of Array.from(el.attributes)) attrs['@' + a.name] = typed ? coerce(a.value) : a.value;
  const children = Array.from(el.children);
  const text = Array.from(el.childNodes)
    .filter((n) => n.nodeType === Node.TEXT_NODE || n.nodeType === Node.CDATA_SECTION_NODE)
    .map((n) => n.textContent ?? '').join('').trim();
  if (children.length === 0) {
    if (Object.keys(attrs).length === 0) return typed ? coerce(text) : text;
    return text ? { ...attrs, '#text': typed ? coerce(text) : text } : attrs;
  }
  const obj: Record<string, unknown> = { ...attrs };
  for (const child of children) {
    const v = elementToValue(child, typed);
    if (child.tagName in obj) {
      const prev = obj[child.tagName];
      obj[child.tagName] = Array.isArray(prev) ? [...prev, v] : [prev, v];
    } else obj[child.tagName] = v;
  }
  if (text) obj['#text'] = typed ? coerce(text) : text;
  return obj;
}

export default function XmlToJson() {
  const [input, setInput] = useState(SAMPLE);
  const [typed, setTyped] = useState(true);
  const { output, error } = useMemo(() => {
    if (!input.trim()) return { output: '', error: '' };
    const doc = new DOMParser().parseFromString(input, 'application/xml');
    const err = doc.querySelector('parsererror');
    if (err) return { output: '', error: 'Invalid XML: ' + (err.textContent ?? '').split('\n')[0].slice(0, 200) };
    const root = doc.documentElement;
    return { output: JSON.stringify({ [root.tagName]: elementToValue(root, typed) }, null, 2), error: '' };
  }, [input, typed]);

  return (
    <div className="space-y-5">
      <div className="panel space-y-3">
        <Toggle label="Convert numbers / true / false / null to JSON types" checked={typed} onChange={setTyped} />
        <p className="text-sm opacity-70">Attributes become <code className="font-mono">@name</code>, repeated elements become arrays, mixed text becomes <code className="font-mono">#text</code>. Parsed with the browser DOMParser — nothing is uploaded.</p>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="panel">
          <Field label="XML">
            <textarea aria-label="XML" className="input min-h-56 resize-y font-mono text-sm" value={input}
              onChange={(e) => setInput(e.target.value)} placeholder="Paste XML here…" />
          </Field>
          <div className="mt-3 flex gap-2">
            <button type="button" className="btn-secondary" onClick={() => setInput(SAMPLE)}>Load Sample</button>
            <button type="button" className="btn-secondary" disabled={!input} onClick={() => setInput('')}>Clear</button>
          </div>
        </div>
        <OutputPanel label="JSON" value={output} downloadName="converted.json" />
      </div>
      <ErrorBox message={error} />
    </div>
  );
}
