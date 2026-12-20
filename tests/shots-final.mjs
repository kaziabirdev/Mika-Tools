// Visual QA screenshots: home/category/tool samples, light+dark+mobile.
import { chromium } from 'playwright';
import { readFile, stat, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.dirname(fileURLToPath(import.meta.url)) + '/..';
const DIST = path.join(ROOT, 'dist');
const BASE = 'https://toolbox.test';
const MIME = { '.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/manifest+json','.xml':'application/xml','.txt':'text/plain' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
await mkdir(path.join(ROOT, 'tests/screenshots-final'), { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/opt/hatch/bin/hatch-chromium-sandbox', args: ['--no-sandbox'] });
async function shot(name, url, viewport, dark = false, full = false) {
  const ctx = await browser.newContext({ viewport, colorScheme: dark ? 'dark' : 'light' });
  if (dark) await ctx.addInitScript(() => localStorage.setItem('mika-tools:theme', '"dark"'));
  const page = await ctx.newPage();
  await ctx.route('**/*', async route => {
    const urlPath = decodeURIComponent(new URL(route.request().url()).pathname);
    let file = path.join(DIST, urlPath);
    const st = await stat(file).catch(() => null);
    if (st?.isDirectory()) file = path.join(file, 'index.html');
    else if (!st) file = path.join(DIST, '404.html');
    try { await route.fulfill({ status: 200, contentType: MIME[path.extname(file)] || 'application/octet-stream', body: await readFile(file) }); }
    catch { await route.fulfill({ status: 500, body: 'err' }); }
  });
  await page.goto(BASE + url, { waitUntil: 'networkidle' }); await sleep(600);
  await page.screenshot({ path: path.join(ROOT, `tests/screenshots-final/${name}.png`), fullPage: full });
  console.log(name);
  await ctx.close();
}
const D = { width: 1366, height: 900 }, M = { width: 390, height: 844 };
await shot('home-light', '/', D);
await shot('home-dark', '/', D, true);
await shot('home-mobile', '/', M);
await shot('category-pdf', '/category/pdf/', D);
await shot('category-calc-mobile', '/category/calculators/', M);
await shot('tool-qr', '/tools/qr-generator/', D);
await shot('tool-mortgage-dark', '/tools/mortgage-calculator/', D, true);
await shot('tool-chat-mockup-mobile', '/tools/chat-mockup-generator/', M);
await shot('tool-periodic', '/tools/periodic-table-explorer/', D);
await shot('404', '/no-such-page/', D);
// CustomSelect open state, light + dark (Image DPI Converter — user-reported)
for (const dark of [false, true]) {
  const ctx = await browser.newContext({ viewport: D, colorScheme: dark ? 'dark' : 'light' });
  if (dark) await ctx.addInitScript(() => localStorage.setItem('mika-tools:theme', '"dark"'));
  const page = await ctx.newPage();
  await ctx.route('**/*', async route => {
    const urlPath = decodeURIComponent(new URL(route.request().url()).pathname);
    let file = path.join(DIST, urlPath);
    const st = await stat(file).catch(() => null);
    if (st?.isDirectory()) file = path.join(file, 'index.html');
    else if (!st) file = path.join(DIST, '404.html');
    try { await route.fulfill({ status: 200, contentType: MIME[path.extname(file)] || 'application/octet-stream', body: await readFile(file) }); }
    catch { await route.fulfill({ status: 500, body: 'err' }); }
  });
  await page.goto(BASE + '/tools/image-dpi-converter/', { waitUntil: 'networkidle' }); await sleep(600);
  await page.locator('main button[aria-haspopup="listbox"]').first().click(); await sleep(400);
  await page.screenshot({ path: path.join(ROOT, `tests/screenshots-final/dropdown-dpi-${dark ? 'dark' : 'light'}.png`) });
  console.log('dropdown-dpi-' + (dark ? 'dark' : 'light'));
  await ctx.close();
}
await browser.close();
