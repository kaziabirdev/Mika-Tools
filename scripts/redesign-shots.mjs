// Screenshot harness: serves ~/workspace/mika-tools/dist via route interception.
import { chromium } from 'playwright';
import { readFile, stat, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

const DIST = '/home/hatch/workspace/mika-tools/dist';
const OUT = process.argv[2] || '/home/hatch/workspace/mika-tools/redesign-screenshots';
const PREFIX = process.argv[3] || 'after';
await mkdir(OUT, { recursive: true });
const MIME = { '.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webmanifest':'application/manifest+json','.xml':'application/xml','.txt':'text/plain','.ico':'image/x-icon','.woff2':'font/woff2' };
const BASE = 'https://mika.test';

const browser = await chromium.launch({
  executablePath: '/home/hatch/workspace/accessibility-auditor/.browsers/chrome/linux-159.0.8154.112/chrome-linux64/chrome',
  args: ['--no-sandbox'],
});

async function newPage({ width, height, dark }) {
  const ctx = await browser.newContext({ viewport: { width, height }, colorScheme: dark ? 'dark' : 'light', deviceScaleFactor: 1 });
  await ctx.route(BASE + '/**', async (route) => {
    const urlPath = decodeURIComponent(new URL(route.request().url()).pathname);
    let file = path.join(DIST, urlPath);
    const st = await stat(file).catch(() => null);
    if (st?.isDirectory()) file = path.join(file, 'index.html');
    else if (!st || !existsSync(file)) file = path.join(DIST, '404.html');
    const body = await readFile(file).catch(() => Buffer.from('not found'));
    await route.fulfill({ status: 200, contentType: MIME[path.extname(file)] || 'application/octet-stream', body });
  });
  const page = await ctx.newPage();
  page.on('console', m => { if (m.type() === 'error') console.log('CONSOLE-ERROR', m.text().slice(0,200)); });
  page.on('pageerror', e => console.log('PAGEERROR', String(e).slice(0,200)));
  if (dark) await page.addInitScript(() => localStorage.setItem('mika-tools:theme', '"dark"'));
  else await page.addInitScript(() => localStorage.setItem('mika-tools:theme', '"light"'));
  return { ctx, page };
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function shot(name, opts, url, action) {
  const { ctx, page } = await newPage(opts);
  await page.goto(BASE + url, { waitUntil: 'networkidle' }).catch(()=>{});
  await sleep(700);
  if (action) await action(page);
  await sleep(500);
  await page.screenshot({ path: path.join(OUT, `${PREFIX}-${name}.png`) });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  console.log(name, 'overflowX=', overflow);
  await ctx.close();
}

const D = { width: 1440, height: 1000 };
const M = { width: 390, height: 844 };
await shot('home-desktop-light', { ...D, dark: false }, '/');
await shot('home-desktop-dark', { ...D, dark: true }, '/');
await shot('home-mobile-light', { ...M, dark: false }, '/');
await shot('home-mobile-dark', { ...M, dark: true }, '/');
await shot('home-sections-desktop', { ...D, dark: false }, '/', async p => { await p.evaluate(() => window.scrollTo(0, 1400)); });
await shot('category-pdf-desktop', { ...D, dark: false }, '/category/pdf/');
await shot('tool-json-desktop', { ...D, dark: false }, '/tools/json-formatter/');
await shot('tool-json-mobile', { ...M, dark: false }, '/tools/json-formatter/');
await shot('footer-desktop', { ...D, dark: false }, '/', async p => { await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); });
await shot('footer-mobile', { ...M, dark: false }, '/', async p => { await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); });
await shot('footer-dark', { ...D, dark: true }, '/', async p => { await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); });
await shot('search-ctrlk', { ...D, dark: false }, '/', async p => {
  await p.keyboard.press('Control+k'); await sleep(400);
  await p.keyboard.type('pdf merge', { delay: 40 });
});

await shot('why-compare-desktop', { ...D, dark: false }, '/', async p => { await p.evaluate(() => document.getElementById('why')?.scrollIntoView()); });
await shot('faq-cta-desktop', { ...D, dark: false }, '/', async p => { await p.evaluate(() => document.getElementById('faq')?.scrollIntoView()); });
await shot('hero-dropdown', { ...D, dark: false }, '/', async p => {
  await p.getByLabel('Search tools').last().fill('pdf');
  await sleep(600);
});
await shot('mega-menu', { ...D, dark: false }, '/', async p => {
  await p.getByLabel('Browse categories').hover();
  await sleep(600);
});
await shot('footer-wordmark-closeup', { ...D, dark: false }, '/', async p => {
  await p.evaluate(() => { const el=document.querySelector('.footer-wordmark'); el?.scrollIntoView({block:'end'}); });
});
await shot('tool-json-dark', { ...D, dark: true }, '/tools/json-formatter/');
await shot('about-desktop', { ...D, dark: false }, '/about/');
await browser.close();
console.log('DONE', OUT);
