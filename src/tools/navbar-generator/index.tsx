import { useState } from 'react';
import { CheckField, Note, OutputPanel, SnippetPreview, TextField, esc } from '../../components/batch29';

export default function NavbarGenerator() {
  const [brand, setBrand] = useState('Mika Tools');
  const [links, setLinks] = useState('Home, Tools, Pricing, About');
  const [cta, setCta] = useState('Get started');
  const [dark, setDark] = useState(false);
  const [sticky, setSticky] = useState(true);
  const items = links.split(',').map((s) => s.trim()).filter(Boolean);
  const bg = dark ? '#111827' : '#ffffff', fg = dark ? '#f9fafb' : '#111827';
  const html = `<header class="site-nav">
  <a class="brand" href="/">${esc(brand)}</a>
  <nav>
${items.map((l) => `    <a href="/${l.toLowerCase().replace(/[^a-z0-9]+/g, '-')}">${esc(l)}</a>`).join('\n')}
  </nav>
  <a class="nav-cta" href="/start">${esc(cta)}</a>
</header>

<style>
.site-nav {
  display: flex; align-items: center; gap: 28px;
  padding: 14px 24px; background: ${bg}; color: ${fg};
  font-family: system-ui, sans-serif;${sticky ? '\n  position: sticky; top: 0; z-index: 50;' : ''}
  box-shadow: 0 1px 0 rgba(0,0,0,0.08);
}
.site-nav .brand { font-weight: 800; font-size: 20px; color: inherit; text-decoration: none; }
.site-nav nav { display: flex; gap: 20px; margin-left: auto; flex-wrap: wrap; }
.site-nav nav a { color: inherit; text-decoration: none; opacity: .85; }
.site-nav nav a:hover { opacity: 1; text-decoration: underline; }
.site-nav .nav-cta {
  background: #7c3aed; color: #fff; padding: 9px 16px;
  border-radius: 10px; text-decoration: none; font-weight: 700;
}
@media (max-width: 640px) { .site-nav nav { display: none; } }
</style>
`;
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Brand name" value={brand} onChange={setBrand} />
          <TextField label="Call-to-action button" value={cta} onChange={setCta} />
          <TextField label="Menu links (comma separated)" value={links} onChange={setLinks} />
        </div>
        <div className="flex flex-wrap gap-5">
          <CheckField label="Dark navbar" checked={dark} onChange={setDark} />
          <CheckField label="Sticky on scroll" checked={sticky} onChange={setSticky} />
        </div>
      </div>
      <SnippetPreview html={html} height={150} />
      <OutputPanel label="HTML + CSS code" value={html} downloadName="navbar.html" />
      <Note>Links collapse under 640px — pair with a hamburger menu for production mobile navigation. Update the href paths to your real pages.</Note>
    </div>
  );
}
