import { useMemo, useState } from 'react';
import { Field, OutputPanel } from '../../components/devtool';
import CustomSelect from '../../components/CustomSelect';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

export default function MetaTagGenerator() {
  const [title, setTitle] = useState('Mika Tools — Free Browser Tools');
  const [desc, setDesc] = useState('Free all-in-one online tools that run 100% in your browser. No uploads, no sign-up.');
  const [url, setUrl] = useState('https://kaziabirdev.github.io/Mika-Tools/');
  const [image, setImage] = useState('');
  const [author, setAuthor] = useState('Kazi Abir');
  const [type, setType] = useState('website');
  const html = useMemo(() => {
    const lines = [
      `<title>${esc(title)}</title>`,
      `<meta name="description" content="${esc(desc)}">`,
      author && `<meta name="author" content="${esc(author)}">`,
      url && `<link rel="canonical" href="${esc(url)}">`,
      `<meta property="og:type" content="${type}">`,
      `<meta property="og:title" content="${esc(title)}">`,
      `<meta property="og:description" content="${esc(desc)}">`,
      url && `<meta property="og:url" content="${esc(url)}">`,
      image && `<meta property="og:image" content="${esc(image)}">`,
      `<meta name="twitter:card" content="${image ? 'summary_large_image' : 'summary'}">`,
      `<meta name="twitter:title" content="${esc(title)}">`,
      `<meta name="twitter:description" content="${esc(desc)}">`,
      image && `<meta name="twitter:image" content="${esc(image)}">`,
    ];
    return lines.filter(Boolean).join('\n');
  }, [title, desc, url, image, author, type]);
  const warn = (n: number, lo: number, hi: number) => n === 0 ? 'empty' : n < lo ? 'a bit short' : n > hi ? 'may be truncated in search results' : 'good length';
  return (
    <div className="space-y-5">
      <div className="panel grid gap-4 lg:grid-cols-2">
        <Field label={`Title (${title.length} chars — ${warn(title.length, 30, 60)})`}>
          <input aria-label="Title" className="input" value={title} onChange={(e) => setTitle(e.target.value)} />
        </Field>
        <Field label="Page URL">
          <input aria-label="Page URL" className="input" value={url} onChange={(e) => setUrl(e.target.value)} />
        </Field>
        <Field label={`Description (${desc.length} chars — ${warn(desc.length, 70, 160)})`}>
          <textarea aria-label="Description" className="input min-h-20 resize-y" value={desc} onChange={(e) => setDesc(e.target.value)} />
        </Field>
        <div className="space-y-4">
          <Field label="Social image URL (optional)">
            <input aria-label="Social image URL" className="input" value={image} onChange={(e) => setImage(e.target.value)} placeholder="https://…/og-image.png" />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Author">
              <input aria-label="Author" className="input" value={author} onChange={(e) => setAuthor(e.target.value)} />
            </Field>
            <Field label="OG type">
              <CustomSelect ariaLabel="OG type" value={type} onChange={setType}
                options={[{ value: 'website', label: 'website' }, { value: 'article', label: 'article' }, { value: 'product', label: 'product' }]} />
            </Field>
          </div>
        </div>
      </div>
      <div className="panel">
        <span className="label">Search result preview</span>
        <p className="text-sm text-emerald-700 dark:text-emerald-400">{url || 'https://example.com/'}</p>
        <p className="text-xl text-blue-700 dark:text-blue-400">{title || 'Page title'}</p>
        <p className="text-sm opacity-80">{desc}</p>
      </div>
      <OutputPanel label="HTML meta tags — paste into <head>" value={html} downloadName="meta-tags.html" />
    </div>
  );
}
