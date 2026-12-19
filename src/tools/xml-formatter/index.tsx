import { useMemo, useState } from 'react';
import { Chips, TextIO } from '../../components/texttool';

const SAMPLE = '<catalog><book id="1"><title>Mika Tools Guide</title><author>Kazi Abir</author><price>0</price></book><book id="2"><title>Browser Tools</title><author>Maria</author></book></catalog>';

function formatXml(xml: string, indentSize: number): string {
  const doc = new DOMParser().parseFromString(xml, 'application/xml');
  const err = doc.querySelector('parsererror');
  if (err) throw new Error(err.textContent?.split('\n')[0] ?? 'Invalid XML');
  const pad = (n: number) => ' '.repeat(indentSize * n);
  const walk = (node: Node, depth: number): string[] => {
    if (node.nodeType === Node.TEXT_NODE) {
      const t = node.textContent?.trim();
      return t ? [pad(depth) + t] : [];
    }
    if (node.nodeType === Node.COMMENT_NODE) return [`${pad(depth)}<!--${node.textContent}-->`];
    if (node.nodeType !== Node.ELEMENT_NODE) return [];
    const el = node as Element;
    const attrs = [...el.attributes].map((a) => ` ${a.name}="${a.value.replace(/"/g, '&quot;')}"`).join('');
    const children = [...el.childNodes];
    const onlyText = children.length === 1 && children[0].nodeType === Node.TEXT_NODE;
    if (!children.length) return [`${pad(depth)}<${el.tagName}${attrs}/>`];
    if (onlyText) return [`${pad(depth)}<${el.tagName}${attrs}>${children[0].textContent?.trim()}</${el.tagName}>`];
    return [`${pad(depth)}<${el.tagName}${attrs}>`, ...children.flatMap((c) => walk(c, depth + 1)), `${pad(depth)}</${el.tagName}>`];
  };
  return walk(doc.documentElement, 0).join('\n');
}

export default function XmlFormatter() {
  const [input, setInput] = useState(SAMPLE);
  const [mode, setMode] = useState<'pretty' | 'minify'>('pretty');
  const { output, error } = useMemo(() => {
    if (!input.trim()) return { output: '', error: '' };
    try {
      if (mode === 'pretty') return { output: formatXml(input, 2), error: '' };
      const doc = new DOMParser().parseFromString(input, 'application/xml');
      if (doc.querySelector('parsererror')) throw new Error('Invalid XML — check for unclosed or mismatched tags.');
      return { output: new XMLSerializer().serializeToString(doc).replace(/>\s+</g, '><'), error: '' };
    } catch (e) { return { output: '', error: e instanceof Error ? e.message : 'Invalid XML' }; }
  }, [input, mode]);
  return (
    <TextIO input={input} onInput={setInput} output={output} sample={SAMPLE} mono error={error}
      inputLabel="XML" outputLabel={mode === 'pretty' ? 'Formatted XML' : 'Minified XML'} downloadName="data.xml"
      options={<Chips label="Mode" value={mode} onChange={setMode} options={[{ id: 'pretty', label: 'Pretty print' }, { id: 'minify', label: 'Minify' }]} />} />
  );
}
