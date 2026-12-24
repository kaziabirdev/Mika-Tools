// Axe WCAG 2.1 AA check on key pages of the built site (route interception).
import { chromium } from 'playwright';
import { readFile, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

const DIST = '/home/hatch/workspace/mika-tools/dist';
const AXE = '/home/hatch/workspace/accessibility-auditor/node_modules/axe-core/axe.min.js';
const MIME = { '.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/manifest+json','.xml':'application/xml','.txt':'text/plain','.ico':'image/x-icon','.woff2':'font/woff2' };
const BASE = 'https://mika.test';
const browser = await chromium.launch({
  executablePath: '/home/hatch/workspace/accessibility-auditor/.browsers/chrome/linux-159.0.8154.112/chrome-linux64/chrome',
  args: ['--no-sandbox'],
});
const axeSrc = await readFile(AXE, 'utf8');
for (const [name, url, dark] of [
  ['home-light', '/', false], ['home-dark', '/', true],
  ['category-pdf', '/category/pdf/', false],
  ['tool-json', '/tools/json-formatter/', false],
  ['about', '/about/', false],
]) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 }, colorScheme: dark ? 'dark' : 'light' });
  await ctx.route(BASE + '/**', async (route) => {
    const urlPath = decodeURIComponent(new URL(route.request().url()).pathname);
    let file = path.join(DIST, urlPath);
    const st = await stat(file).catch(() => null);
    if (st?.isDirectory()) file = path.join(file, 'index.html');
    else if (!st || !existsSync(file)) file = path.join(DIST, '404.html');
    const body = await readFile(file).catch(() => Buffer.from('nf'));
    await route.fulfill({ status: 200, contentType: MIME[path.extname(file)] || 'application/octet-stream', body });
  });
  const page = await ctx.newPage();
  await page.addInitScript((d) => localStorage.setItem('mika-tools:theme', d ? '"dark"' : '"light"'), dark);
  await page.goto(BASE + url, { waitUntil: 'networkidle' }).catch(() => {});
  await page.waitForTimeout(800);
  await page.addScriptTag({ content: axeSrc });
  const res = await page.evaluate(async () => {
    const r = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } });
    return {
      violations: r.violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, samples: v.nodes.slice(0,20).map(n=>n.html.slice(0,140)) })),
      incomplete: r.incomplete.map(v => ({ id: v.id, nodes: v.nodes.length, samples: v.nodes.slice(0,5).map(n=>n.html.slice(0,140)) })),
    };
  });
  console.log(`\n== ${name} ${url} ==`);
  console.log('violations:', res.violations.map(v=>v.id+' x'+v.nodes).join(', ') || 'NONE');
  console.log('incomplete:', res.incomplete.map(v=>v.id+' x'+v.nodes).join(', ') || 'NONE');
  await ctx.close();
}
await browser.close();
