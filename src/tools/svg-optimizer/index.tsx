import { useMemo, useState } from 'react';
import { AreaField, CheckField, Note, OutputPanel } from '../../components/batch29';

const SAMPLE = `<?xml version="1.0" encoding="UTF-8"?>
<!-- Created with a design tool -->
<svg xmlns="http://www.w3.org/2000/svg"  width="200"   height="200" viewBox="0 0 200 200">
  <metadata>
    <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"></rdf:RDF>
  </metadata>
  <title>Sample icon</title>
  <circle cx="100" cy="100" r="80" fill="#7c3aed" />
  <path d="M 60 100  L 90 130  L 145 70" stroke="#ffffff" stroke-width="14" fill="none" />
</svg>`;

export default function SvgOptimizer() {
  const [input, setInput] = useState(SAMPLE);
  const [comments, setComments] = useState(true);
  const [metadata, setMetadata] = useState(true);
  const [whitespace, setWhitespace] = useState(true);
  const [editorAttrs, setEditorAttrs] = useState(true);

  const { output, error } = useMemo(() => {
    if (!/<svg[\s>]/i.test(input)) return { output: '', error: 'That does not look like SVG markup (no <svg> tag found).' };
    let s = input;
    if (comments) s = s.replace(/<!--[\s\S]*?-->/g, '');
    if (metadata) s = s.replace(/<metadata[\s\S]*?<\/metadata>/gi, '').replace(/<\?xml[\s\S]*?\?>/g, '');
    if (editorAttrs) s = s.replace(/\s(?:inkscape|sodipodi|sketch|figma):[a-z-]+="[^"]*"/gi, '')
      .replace(/\sxmlns:(?:inkscape|sodipodi|sketch|figma)="[^"]*"/gi, '');
    if (whitespace) s = s.replace(/>\s+</g, '><').replace(/\s{2,}/g, ' ').replace(/\s+\/>/g, '/>').trim();
    return { output: s, error: '' };
  }, [input, comments, metadata, whitespace, editorAttrs]);

  const saved = input.length && output ? Math.max(0, (1 - output.length / input.length) * 100) : 0;
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <AreaField label="SVG markup" value={input} onChange={setInput} rows={10} mono />
        <div className="flex flex-wrap gap-5">
          <CheckField label="Remove comments" checked={comments} onChange={setComments} />
          <CheckField label="Remove metadata + XML declaration" checked={metadata} onChange={setMetadata} />
          <CheckField label="Collapse whitespace" checked={whitespace} onChange={setWhitespace} />
          <CheckField label="Remove editor attributes" checked={editorAttrs} onChange={setEditorAttrs} />
        </div>
        {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
        {output && <p className="text-sm font-medium">{input.length.toLocaleString()} → {output.length.toLocaleString()} characters ({saved.toFixed(1)}% smaller)</p>}
      </div>
      <OutputPanel label="Optimized SVG" value={output} downloadName="optimized.svg" />
      <Note>Basic, safe optimization only: comments, editor metadata/attributes and whitespace. It does not rewrite paths or remove IDs/classes, so rendering stays identical. For deep optimization of complex artwork, a dedicated tool like SVGO goes further.</Note>
    </div>
  );
}
