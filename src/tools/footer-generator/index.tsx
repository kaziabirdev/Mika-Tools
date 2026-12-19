import { useState } from 'react';
import { Note, OutputPanel, SnippetPreview, TextField, esc } from '../../components/batch29';

export default function FooterGenerator() {
  const [brand, setBrand] = useState('Mika Tools');
  const [tagline, setTagline] = useState('Free browser tools, private by design.');
  const [columns, setColumns] = useState('Product: Tools, Pricing, Changelog\nCompany: About, Blog, Contact\nLegal: Privacy, Terms');
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const cols = columns.split('\n').map((line) => {
    const [head, rest] = line.split(':');
    return { head: (head || '').trim(), links: (rest || '').split(',').map((s) => s.trim()).filter(Boolean) };
  }).filter((c) => c.head);
  const html = `<footer class="site-footer">
  <div class="footer-brand">
    <strong>${esc(brand)}</strong>
    <p>${esc(tagline)}</p>
  </div>
${cols.map((c) => `  <div>
    <h4>${esc(c.head)}</h4>
${c.links.map((l) => `    <a href="/${l.toLowerCase().replace(/[^a-z0-9]+/g, '-')}">${esc(l)}</a>`).join('\n')}
  </div>`).join('\n')}
  <p class="footer-copy">© ${esc(year)} ${esc(brand)}. All rights reserved.</p>
</footer>

<style>
.site-footer {
  display: grid; gap: 28px; padding: 40px 24px 24px;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  background: #111827; color: #e5e7eb;
  font-family: system-ui, sans-serif;
}
.site-footer h4 { margin: 0 0 12px; color: #ffffff; }
.site-footer a { display: block; color: #d1d5db; text-decoration: none; margin-bottom: 8px; }
.site-footer a:hover { color: #ffffff; text-decoration: underline; }
.footer-brand p { color: #9ca3af; line-height: 1.6; }
.footer-copy { grid-column: 1 / -1; color: #9ca3af; border-top: 1px solid #374151; padding-top: 16px; margin: 0; }
</style>
`;
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Brand name" value={brand} onChange={setBrand} />
          <TextField label="Copyright year" value={year} onChange={setYear} />
          <TextField label="Tagline" value={tagline} onChange={setTagline} />
        </div>
        <div>
          <span className="label">Link columns (one per line: Heading: Link, Link)</span>
          <textarea aria-label="Link columns" className="input resize-y" rows={4} value={columns}
            onChange={(e) => setColumns(e.target.value)} />
        </div>
      </div>
      <SnippetPreview html={html} height={300} />
      <OutputPanel label="HTML + CSS code" value={html} downloadName="footer.html" />
      <Note>Responsive grid footer. Update href paths to your real pages before publishing.</Note>
    </div>
  );
}
