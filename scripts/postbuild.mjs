// Postbuild SEO prerender for GitHub Pages.
// Copies dist/index.html into per-route folders with unique title/meta/OG,
// generates 404.html, sitemap.xml and robots.txt. Zero React imports:
// tool metadata comes from src/registry/tools-meta.json, categories are
// mirrored here (keep in sync with src/registry/categories.ts).
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const tools = JSON.parse(readFileSync(join(root, 'src/registry/tools-meta.json'), 'utf8'));

const CATEGORIES = [
  { id: 'text', name: 'Text Tools', slug: 'text', description: 'Convert, count, compare and clean text instantly.' },
  { id: 'image', name: 'Image Tools', slug: 'image', description: 'Compress, resize, filter and convert images locally.' },
  { id: 'pdf', name: 'PDF Tools', slug: 'pdf', description: 'Merge, split and build PDFs without uploading them.' },
  { id: 'social', name: 'Social & Mockups', slug: 'social', description: 'Code cards and chat mockups ready to share.' },
  { id: 'developer', name: 'Developer & CSS', slug: 'developer', description: 'JSON, Base64, JWT and CSS generators for builders.' },
  { id: 'security', name: 'Color, QR & Security', slug: 'security', description: 'QR codes, color palettes, passwords and hashes.' },
  { id: 'calculators', name: 'Calculators', slug: 'calculators', description: 'Age, BMI, loans, interest, salary and everyday math.' },
  { id: 'converters', name: 'Converters', slug: 'converters', description: 'Length, weight, temperature, data, sizes and more — exact factors.' },
  { id: 'generators', name: 'Generators', slug: 'generators', description: 'Usernames, barcodes, fake data, sitemaps and random everything.' },
  { id: 'audio-file', name: 'Audio & File', slug: 'audio-file', description: 'Record, trim and visualise audio; zip, merge and analyse files locally.' },
  { id: 'education', name: 'Education & Everyday', slug: 'education', description: 'Study tools: tables, flashcards, chemistry, graphs and calendars.' },
];

const SITE_NAME = 'Mika Tools';
const rawSiteUrl = (process.env.SITE_URL || 'https://kaziabirdev.github.io/Mika-Tools').replace(/\/$/, '');
// Base path the site is served under (mirrors vite.config.ts logic).
const base = process.env.CUSTOM_DOMAIN === 'true'
  ? '/'
  : process.env.GITHUB_REPOSITORY?.includes('/')
    ? `/${process.env.GITHUB_REPOSITORY.split('/')[1]}/`
    : '/';
// SITE_URL already includes the repo base path (…github.io/Mika-Tools), and
// every URL below appends `base` again — strip the duplicate segment so
// canonical/OG/sitemap URLs don't become …/Mika-Tools/Mika-Tools/…
const SITE_URL = base !== '/' && rawSiteUrl.endsWith(base.slice(0, -1))
  ? rawSiteUrl.slice(0, -(base.length - 1))
  : rawSiteUrl;

const templatePath = join(dist, 'index.html');
if (!existsSync(templatePath)) {
  console.error('[postbuild] dist/index.html not found — run vite build first.');
  process.exit(1);
}
const template = readFileSync(templatePath, 'utf8');

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function renderPage({ title, description, path }) {
  const url = `${SITE_URL}${base}${path}`;
  let html = template;
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`);
  html = html.replace(
    /<meta name="description" content="[^"]*"\s*\/>/,
    `<meta name="description" content="${esc(description)}" />`,
  );
  const og = [
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta name="twitter:card" content="summary" />`,
    `<link rel="canonical" href="${url}" />`,
  ].join('\n    ');
  html = html.replace('</head>', `    ${og}\n  </head>`);
  return html;
}

function writePage(relPath, html) {
  const out = join(dist, relPath);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, html);
}

const urls = [`${SITE_URL}${base}`];

// Homepage gets OG/canonical too.
writePage('index.html', renderPage({
  title: `${SITE_NAME} — Free Browser Tools, Private by Design`,
  description: `Free all-in-one online tools that run 100% in your browser. ${tools.length} tools for text, images, PDFs, code, QR and security — no uploads, no sign-up.`,
  path: '',
}));

// Tool pages
for (const tool of tools) {
  const path = `tools/${tool.slug}/`;
  writePage(join(path, 'index.html'), renderPage({
    title: `${tool.name} — Free Online Tool | ${SITE_NAME}`,
    description: `${tool.shortDescription} Free, private and 100% browser-based — no data uploaded.`,
    path,
  }));
  urls.push(`${SITE_URL}${base}${path}`);
}

// Category pages
for (const cat of CATEGORIES) {
  const path = `category/${cat.slug}/`;
  const count = tools.filter((t) => t.categoryId === cat.id).length;
  writePage(join(path, 'index.html'), renderPage({
    title: `${cat.name} — ${count} Free Online Tools | ${SITE_NAME}`,
    description: `${cat.description} ${count} free tools, all running locally in your browser.`,
    path,
  }));
  urls.push(`${SITE_URL}${base}${path}`);
}

// SPA fallback for unknown routes on GitHub Pages.
writeFileSync(join(dist, '404.html'), template);

// Sitemap + robots
const today = new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`;
writeFileSync(join(dist, 'sitemap.xml'), sitemap);
writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}${base}sitemap.xml\n`);

console.log(`[postbuild] ${tools.length} tool pages, ${CATEGORIES.length} category pages, 404.html, sitemap.xml (${urls.length} URLs), robots.txt — base "${base}"`);
