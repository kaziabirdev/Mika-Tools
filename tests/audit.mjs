// Full QA audit: every tool route render + interaction smoke, overflow,
// a11y basics, internal-link crawl. Run: npm run build && node tests/audit.mjs
import { chromium } from 'playwright';
import { readFile, stat, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url)) + '/..';
const DIST = path.join(ROOT, 'dist');
const BASE = 'https://toolbox.test';
const meta = JSON.parse(await readFile(path.join(ROOT, 'src/registry/tools-meta.json'), 'utf8'));
const cats = [...new Set(meta.map(t => t.categoryId))];
const MIME = { '.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/manifest+json','.xml':'application/xml','.txt':'text/plain' };
const sleep = ms => new Promise(r => setTimeout(r, ms));

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/opt/hatch/bin/hatch-chromium-sandbox', args: ['--no-sandbox'] });

async function makePage(viewport) {
  const ctx = await browser.newContext({ viewport, acceptDownloads: true });
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: BASE }).catch(() => {});
  const page = await ctx.newPage();
  page.setDefaultTimeout(10000);
  await ctx.route('**/*', async route => {
    // External requests (GoatCounter count.js) are not part of dist/.
    if (!route.request().url().startsWith(BASE)) {
      await route.fulfill({ status: 200, contentType: 'text/javascript', body: '' });
      return;
    }
    const urlPath = decodeURIComponent(new URL(route.request().url()).pathname);
    let file = path.join(DIST, urlPath);
    const st = await stat(file).catch(() => null);
    if (st?.isDirectory()) file = path.join(file, 'index.html');
    else if (!st) file = path.join(DIST, '404.html');
    try { await route.fulfill({ status: 200, contentType: MIME[path.extname(file)] || 'application/octet-stream', body: await readFile(file) }); }
    catch { await route.fulfill({ status: 500, body: 'err' }); }
  });
  return { ctx, page };
}

const issues = [];
const links = new Set();
function issue(slug, kind, detail) { issues.push({ slug, kind, detail: String(detail).slice(0, 300) }); }

async function auditPage(page, url, slug, { interact }) {
  const errors = [];
  const onConsole = m => { if (m.type() === 'error') errors.push(m.text()); };
  const onErr = e => errors.push('PAGEERROR ' + e.message);
  page.on('console', onConsole); page.on('pageerror', onErr);
  try {
    await page.goto(url, { waitUntil: 'networkidle', timeout: 20000 }).catch(() => page.goto(url, { waitUntil: 'load' }));
    await sleep(250);
    const data = await page.evaluate(() => {
      const main = document.querySelector('main') || document.body;
      const overflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
      const badButtons = [...document.querySelectorAll('button')].filter(b => {
        const name = (b.getAttribute('aria-label') || b.innerText || b.title || '').trim();
        const r = b.getBoundingClientRect();
        return !name && r.width > 0;
      }).length;
      const unlabeled = [...document.querySelectorAll('input,select,textarea')].filter(el => {
        if (el.type === 'hidden' || el.type === 'file' || el.disabled) return false; // disabled = rendered content (e.g. markdown task lists)
        const r = el.getBoundingClientRect(); if (r.width === 0) return false;
        return !(el.getAttribute('aria-label') || el.placeholder || (el.id && document.querySelector(`label[for="${el.id}"]`)) || el.closest('label'));
      }).length;
      const imgsNoAlt = [...document.querySelectorAll('img')].filter(i => i.alt === '').length;
      const hrefs = [...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href'));
      return { title: document.title, h1: document.querySelector('h1')?.innerText || '', mainLen: main.innerText.trim().length,
        overflow, badButtons, unlabeled, imgsNoAlt, hrefs,
        bodyHasNaN: /[:=]\s*(NaN|Infinity|-Infinity)\b|\bNaN\s*[,}\]]|[:=]\s*undefined\b|\[object Object\]/.test(main.innerText) };
    });
    data.hrefs.forEach(h => { if (h && h.startsWith('/')) links.add(h.split('#')[0].split('?')[0]); });
    if (data.overflow > 1) issue(slug, 'overflow', `+${data.overflow}px`);
    if (data.mainLen < 80) issue(slug, 'blank-main', `len=${data.mainLen}`);
    if (!data.h1) issue(slug, 'no-h1', data.title);
    if (data.badButtons) issue(slug, 'button-no-name', data.badButtons);
    if (data.unlabeled) issue(slug, 'input-no-label', data.unlabeled);
    if (data.imgsNoAlt) issue(slug, 'img-no-alt', data.imgsNoAlt);
    if (data.bodyHasNaN) issue(slug, 'nan-on-load', '');

    if (interact) {
      // fill first few visible inputs with sensible samples
      const inputs = await page.locator('main input:visible, main textarea:visible').all().catch(() => []);
      let filled = 0;
      for (const inp of inputs.slice(0, 4)) {
        try {
          const type = await inp.getAttribute('type').catch(() => null);
          if (['file','checkbox','radio','range','color','date','time','datetime-local','month','week','hidden'].includes(type || '')) continue;
          const val = process.env.AUDIT_FILL !== undefined ? process.env.AUDIT_FILL : type === 'number' ? '10' : type === 'email' ? 'test@example.com' : type === 'url' ? 'https://example.com' : type === 'tel' ? '+8801712345678' : 'Hello world test 123';
          await inp.fill(val, { timeout: 1500 }); filled++;
        } catch {}
      }
      // click a safe primary action button
      const btns = await page.locator('main button:visible').all().catch(() => []);
      for (const b of btns) {
        try {
          const txt = ((await b.innerText().catch(() => '')) || '').trim();
          if (/^(generate|calculate|convert|create|check|analyze|analyse|format|encode|decode|run|process|start|make|build|count|sort|transform|apply|preview|search|find|validate|test|solve|compute|evaluate|extract|compress|resize|merge|split|rotate|flip|random|roll|flip coin|spin|draw|pick|get|show|go|submit|add|update|refresh|shuffle|encrypt|decrypt|hash|minify|beautify|parse|render|scan|detect|measure|compare|diff|translate|summarize|paraphrase|rewrite|expand|shorten)/i.test(txt)
              && !/download|record|camera|delete|clear|reset|remove|print|share/i.test(txt)) {
            await b.click({ timeout: 2000 }); await sleep(350); break;
          }
        } catch {}
      }
      await sleep(150);
      const after = await page.evaluate(() => {
        const main = document.querySelector('main') || document.body;
        return { nan: /[:=]\s*(NaN|Infinity|-Infinity)\b|\bNaN\s*[,}\]]|[:=]\s*undefined\b|\[object Object\]/.test(main.innerText),
                 mainLen: main.innerText.trim().length,
                 overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth };
      });
      if (after.nan && !data.bodyHasNaN) issue(slug, 'nan-after-interact', '');
      if (after.mainLen < 80) issue(slug, 'blank-after-interact', after.mainLen);
      if (after.overflow > 1 && data.overflow <= 1) issue(slug, 'overflow-after-interact', after.overflow);
    }
  } catch (e) { issue(slug, 'audit-exception', e.message); }
  page.off('console', onConsole); page.off('pageerror', onErr);
  // filter benign console noise
  const real = errors.filter(e => !/favicon|Failed to load resource.*404|net::ERR/.test(e));
  if (real.length) issue(slug, 'console-error', real.slice(0, 2).join(' | '));
}

// ---- desktop: all 600 tools, 4 parallel pages ----
const WORKERS = 4;
const FILTER = process.env.AUDIT_FILTER;
const queue = FILTER ? meta.filter(t => FILTER.split(',').includes(t.slug)) : [...meta];
let done = 0;
await Promise.all(Array.from({ length: WORKERS }, async () => {
  const { ctx, page } = await makePage({ width: 1366, height: 900 });
  while (queue.length) {
    const t = queue.shift();
    await auditPage(page, `${BASE}/tools/${t.slug}/`, t.slug, { interact: true });
    if (++done % 100 === 0) console.log(`desktop ${done}/600, issues so far ${issues.length}`);
  }
  await ctx.close();
}));

// ---- home, categories, 404 desktop ----
if (!FILTER) {
  const { ctx, page } = await makePage({ width: 1366, height: 900 });
  await auditPage(page, BASE + '/', 'HOME', { interact: false });
  for (const c of cats) await auditPage(page, `${BASE}/category/${c}/`, 'cat:' + c, { interact: false });
  await auditPage(page, BASE + '/no-such-page-xyz/', '404', { interact: false });
  await ctx.close();
}

// ---- mobile: every 4th tool + all categories + home ----
if (!FILTER) {
  const sample = meta.filter((_, i) => i % 4 === 0);
  const q = [...sample]; let mdone = 0;
  await Promise.all(Array.from({ length: WORKERS }, async () => {
    const { ctx, page } = await makePage({ width: 390, height: 844 });
    while (q.length) {
      const t = q.shift();
      await auditPage(page, `${BASE}/tools/${t.slug}/`, 'mobile:' + t.slug, { interact: false });
      if (++mdone % 50 === 0) console.log(`mobile ${mdone}/${sample.length}`);
    }
    await ctx.close();
  }));
  const { ctx, page } = await makePage({ width: 390, height: 844 });
  await auditPage(page, BASE + '/', 'mobile:HOME', { interact: false });
  for (const c of cats) await auditPage(page, `${BASE}/category/${c}/`, 'mobile:cat:' + c, { interact: false });
  await ctx.close();
}

// ---- internal link validation ----
const valid = new Set(['/', '/about/', '/contact/', '/privacy/', '/terms/', ...meta.map(t => `/tools/${t.slug}/`), ...cats.map(c => `/category/${c}/`)]);
const badLinks = [...links].filter(h => {
  const norm = h.endsWith('/') ? h : h + '/';
  return !valid.has(norm) && !/\.(png|svg|xml|txt|webmanifest|ico)$/.test(h);
});
badLinks.forEach(h => issue('LINKS', 'bad-internal-link', h));

await browser.close();
const byKind = {};
for (const i of issues) (byKind[i.kind] ||= []).push(i);
console.log('\n=== AUDIT SUMMARY ===');
console.log(`tools audited desktop: 600, mobile sample: ${meta.filter((_, i) => i % 4 === 0).length}, categories: ${cats.length}, internal links seen: ${links.size}`);
for (const [k, v] of Object.entries(byKind).sort((a, b) => b[1].length - a[1].length)) {
  console.log(`\n${k}: ${v.length}`);
  v.slice(0, 25).forEach(i => console.log(`  ${i.slug} ${i.detail}`));
  if (v.length > 25) console.log(`  ... +${v.length - 25} more`);
}
await mkdir(path.join(ROOT, 'tests'), { recursive: true });
await writeFile(path.join(ROOT, 'tests/audit-report.json'), JSON.stringify({ issues, badLinks }, null, 1));
console.log(`\nTOTAL issues: ${issues.length}`);
