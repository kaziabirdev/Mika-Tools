import { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Field, OutputPanel } from '../../components/devtool';

interface Rule { agent: string; disallow: string; allow: string; crawlDelay: string }

export default function RobotsTxtGenerator() {
  const [rules, setRules] = useState<Rule[]>([{ agent: '*', disallow: '/admin/\n/private/', allow: '', crawlDelay: '' }]);
  const [sitemap, setSitemap] = useState('https://kaziabirdev.github.io/Mika-Tools/sitemap.xml');
  const output = useMemo(() => {
    const blocks = rules.filter((r) => r.agent.trim()).map((r) => {
      const lines = [`User-agent: ${r.agent.trim()}`];
      r.disallow.split('\n').map((s) => s.trim()).filter(Boolean).forEach((p) => lines.push(`Disallow: ${p}`));
      r.allow.split('\n').map((s) => s.trim()).filter(Boolean).forEach((p) => lines.push(`Allow: ${p}`));
      if (r.crawlDelay.trim()) lines.push(`Crawl-delay: ${r.crawlDelay.trim()}`);
      if (lines.length === 1) lines.push('Disallow:');
      return lines.join('\n');
    });
    if (sitemap.trim()) blocks.push(`Sitemap: ${sitemap.trim()}`);
    return blocks.join('\n\n') + '\n';
  }, [rules, sitemap]);
  const set = (i: number, patch: Partial<Rule>) => setRules(rules.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  return (
    <div className="space-y-5">
      {rules.map((r, i) => (
        <div key={i} className="panel space-y-4">
          <div className="flex items-center justify-between">
            <span className="label !mb-0">Rule group {i + 1}</span>
            {rules.length > 1 && (
              <button type="button" className="btn-secondary" onClick={() => setRules(rules.filter((_, j) => j !== i))}>
                <Trash2 className="h-4 w-4" /> Remove
              </button>
            )}
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <Field label="User-agent (* = all crawlers)">
              <input aria-label="User-agent" className="input font-mono" value={r.agent} onChange={(e) => set(i, { agent: e.target.value })} />
            </Field>
            <Field label="Crawl-delay seconds (optional)">
              <input aria-label="Crawl-delay" type="number" min={0} className="input" value={r.crawlDelay} onChange={(e) => set(i, { crawlDelay: e.target.value })} />
            </Field>
            <Field label="Disallow paths (one per line)">
              <textarea aria-label="Disallow paths" className="input min-h-20 resize-y font-mono" value={r.disallow} onChange={(e) => set(i, { disallow: e.target.value })} />
            </Field>
            <Field label="Allow paths (one per line)">
              <textarea aria-label="Allow paths" className="input min-h-20 resize-y font-mono" value={r.allow} onChange={(e) => set(i, { allow: e.target.value })} />
            </Field>
          </div>
        </div>
      ))}
      <div className="flex flex-wrap items-end gap-4">
        <button type="button" className="btn-secondary" onClick={() => setRules([...rules, { agent: 'Googlebot', disallow: '', allow: '', crawlDelay: '' }])}>
          <Plus className="h-4 w-4" /> Add rule group
        </button>
        <div className="min-w-72 flex-1">
          <Field label="Sitemap URL (optional)">
            <input aria-label="Sitemap URL" className="input" value={sitemap} onChange={(e) => setSitemap(e.target.value)} />
          </Field>
        </div>
      </div>
      <OutputPanel label="robots.txt — place at your site root" value={output} downloadName="robots.txt" />
    </div>
  );
}
