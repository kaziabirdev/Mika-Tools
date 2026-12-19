import { useEffect, useState } from 'react';
import { ErrorBox, Field, OutputPanel } from '../../components/devtool';
import { Chips } from '../../components/texttool';

const SAMPLE = '<h1>Mika Tools</h1>\n<p>Free tools that run <strong>100% in your browser</strong>.</p>\n<ul><li>No uploads</li><li>No sign-up</li></ul>\n<blockquote>Your files never leave your device.</blockquote>\n<p><code>code</code> and <a href="https://kaziabirdev.github.io/Mika-Tools/">a link</a></p>';

export default function HtmlToMarkdown() {
  const [input, setInput] = useState(SAMPLE);
  const [heading, setHeading] = useState<'atx' | 'setext'>('atx');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { default: TurndownService } = await import('turndown');
        const doc = new DOMParser().parseFromString(input, 'text/html');
        doc.querySelectorAll('script, style, iframe, noscript').forEach((n) => n.remove());
        const td = new TurndownService({ headingStyle: heading, codeBlockStyle: 'fenced', bulletListMarker: '-' });
        if (!cancelled) { setOutput(input.trim() ? td.turndown(doc.body.innerHTML) : ''); setError(''); }
      } catch { if (!cancelled) setError('Conversion failed — check the HTML is well-formed.'); }
    })();
    return () => { cancelled = true; };
  }, [input, heading]);

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <Chips label="Heading style" value={heading} onChange={setHeading}
          options={[{ id: 'atx', label: '# ATX' }, { id: 'setext', label: 'Setext ===' }]} />
        <p className="text-sm opacity-70">Powered by Turndown (loaded only on this page). Headings, lists, links, images, emphasis, blockquotes, code and tables convert accurately; scripts/styles are stripped and complex layout markup is flattened to its text content.</p>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="panel">
          <Field label="HTML">
            <textarea aria-label="HTML" className="input min-h-56 resize-y font-mono text-sm" value={input}
              onChange={(e) => setInput(e.target.value)} placeholder="Paste HTML here…" />
          </Field>
          <div className="mt-3 flex gap-2">
            <button type="button" className="btn-secondary" onClick={() => setInput(SAMPLE)}>Load Sample</button>
            <button type="button" className="btn-secondary" disabled={!input} onClick={() => setInput('')}>Clear</button>
          </div>
        </div>
        <OutputPanel label="Markdown" value={output} downloadName="converted.md" />
      </div>
      <ErrorBox message={error} />
    </div>
  );
}
