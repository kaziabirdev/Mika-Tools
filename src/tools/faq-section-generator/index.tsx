import { useState } from 'react';
import { Note, OutputPanel, SnippetPreview, esc } from '../../components/batch29';

export default function FaqSectionGenerator() {
  const [items, setItems] = useState(
    'Are the tools really free?\nYes — every tool is free, with no sign-up and no limits.\n\nDo my files get uploaded?\nNo. Everything runs locally in your browser; files never leave your device.\n\nDoes it work offline?\nYes, install it as a PWA and most tools keep working without a connection.');
  const pairs = items.split(/\n\s*\n/).map((block) => {
    const [q, ...rest] = block.split('\n');
    return { q: (q || '').trim(), a: rest.join(' ').trim() };
  }).filter((p) => p.q && p.a);
  const html = `<section class="faq">
  <h2>Frequently asked questions</h2>
${pairs.map((p) => `  <details>
    <summary>${esc(p.q)}</summary>
    <p>${esc(p.a)}</p>
  </details>`).join('\n')}
</section>

<style>
.faq { max-width: 760px; margin: auto; padding: 32px 16px; font-family: system-ui, sans-serif; }
.faq details {
  border: 1px solid #e5e7eb; border-radius: 14px;
  padding: 16px 20px; margin-bottom: 12px; background: #fff;
}
.faq summary { font-weight: 700; cursor: pointer; }
.faq details p { color: #4b5563; line-height: 1.65; margin: 12px 0 2px; }
</style>
`;
  return (
    <div className="space-y-5">
      <div className="panel space-y-3">
        <span className="label">Questions & answers (blank line between pairs; first line = question)</span>
        <textarea aria-label="Questions and answers" className="input resize-y" rows={11} value={items}
          onChange={(e) => setItems(e.target.value)} />
        <p className="text-sm opacity-70">{pairs.length} question{pairs.length === 1 ? '' : 's'} detected.</p>
      </div>
      <SnippetPreview html={html} height={420} />
      <OutputPanel label="HTML + CSS code" value={html} downloadName="faq.html" />
      <Note>Built on native &lt;details&gt;/&lt;summary&gt; — accessible and works with zero JavaScript.</Note>
    </div>
  );
}
