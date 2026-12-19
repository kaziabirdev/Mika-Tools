import { useMemo, useState } from 'react';
import { SelectField } from '../../components/calc';
import { OutputPanel } from '../../components/devtool';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export default function SitemapGenerator() {
  const [urls, setUrls] = useState('https://example.com/\nhttps://example.com/about\nhttps://example.com/blog/first-post');
  const [freq, setFreq] = useState('weekly');
  const [priority, setPriority] = useState('0.8');
  const today = new Date().toISOString().slice(0, 10);
  const { xml, valid, invalid } = useMemo(() => {
    const lines = urls.split('\n').map((s) => s.trim()).filter(Boolean);
    const ok: string[] = []; const bad: string[] = [];
    for (const line of lines) {
      try { const u = new URL(line); if (u.protocol === 'http:' || u.protocol === 'https:') ok.push(line); else bad.push(line); }
      catch { bad.push(line); }
    }
    const body = ok.map((u) => `  <url>\n    <loc>${esc(u)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${freq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`).join('\n');
    return { xml: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>`, valid: ok.length, invalid: bad };
  }, [urls, freq, priority, today]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div>
          <label className="label" htmlFor="sm-urls">URLs (one per line)</label>
          <textarea id="sm-urls" aria-label="URLs" className="input min-h-40 w-full resize-y font-mono text-sm" value={urls} onChange={(e) => setUrls(e.target.value)} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField label="Change frequency" value={freq} onChange={setFreq}
            options={['always','hourly','daily','weekly','monthly','yearly','never'].map((f) => ({ value: f, label: f }))} />
          <SelectField label="Priority" value={priority} onChange={setPriority}
            options={['1.0','0.9','0.8','0.7','0.5','0.3'].map((p) => ({ value: p, label: p }))} />
        </div>
        <p className="text-sm opacity-70">{valid} valid URL{valid === 1 ? '' : 's'} included{invalid.length ? ` · skipped invalid: ${invalid.join(', ')}` : ''}. Save as <code>sitemap.xml</code> in your site root.</p>
      </div>
      <OutputPanel label="sitemap.xml" value={xml} downloadName="sitemap.xml" />
    </div>
  );
}
