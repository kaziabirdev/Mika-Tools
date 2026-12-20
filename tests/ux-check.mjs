// Site UX behavior checks (search, menus, persistence, scroll, bundle).
import { chromium } from 'playwright';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.dirname(fileURLToPath(import.meta.url)) + '/..';
const DIST = path.join(ROOT, 'dist');
const BASE = 'https://toolbox.test';
const MIME = { '.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/manifest+json','.xml':'application/xml','.txt':'text/plain' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/opt/hatch/bin/hatch-chromium-sandbox', args: ['--no-sandbox'] });
const results = [];
const check = (name, cond, ev='') => { results.push([name, !!cond, ev]); console.log(`${cond?'PASS':'FAIL'} ${name} ${ev}`); };

async function makePage(viewport = { width: 1366, height: 900 }) {
  const ctx = await browser.newContext({ viewport, acceptDownloads: true });
  await ctx.grantPermissions(['clipboard-read','clipboard-write'], { origin: BASE }).catch(()=>{});
  const page = await ctx.newPage();
  const reqs = [];
  page.on('request', r => reqs.push(new URL(r.url()).pathname));
  await ctx.route('**/*', async route => {
    const urlPath = decodeURIComponent(new URL(route.request().url()).pathname);
    let file = path.join(DIST, urlPath);
    const st = await stat(file).catch(() => null);
    if (st?.isDirectory()) file = path.join(file, 'index.html');
    else if (!st) file = path.join(DIST, '404.html');
    try { await route.fulfill({ status: 200, contentType: MIME[path.extname(file)] || 'application/octet-stream', body: await readFile(file) }); }
    catch { await route.fulfill({ status: 500, body: 'err' }); }
  });
  return { ctx, page, reqs };
}

const { ctx, page, reqs } = await makePage();
await page.goto(BASE + '/', { waitUntil: 'networkidle' }); await sleep(400);
const toolChunks = reqs.filter(r => /\/assets\/(?!index-|Layout|Home|CategoryPage|ToolPage|HeroScene-)/.test(r) && r.endsWith('.js'));
check('home loads no tool chunks (HeroScene 3D chunk allowed, lazy)', toolChunks.length === 0, toolChunks.join(','));
check('home title', /Mika Tools/.test(await page.title()));

// search no-results + clear
await page.fill('input[aria-label="Search tools"]', 'zzzzqqqq'); await sleep(400);
check('search no-results state', /No tools match/.test(await page.evaluate(()=>document.body.innerText)));
await page.click('button:has-text("Clear search")'); await sleep(300);
check('clear search restores', /Browse by category/.test(await page.evaluate(()=>document.body.innerText)));

// ?q= prefill
await page.goto(BASE + '/?q=qr', { waitUntil: 'networkidle' }); await sleep(400);
check('?q= prefill filters', /tools? found/.test(await page.evaluate(()=>document.body.innerText)));

// All Tools anchor while filtering (categories section hidden)
await page.click('header a:has-text("All Tools")'); await sleep(600);
const afterAnchor = await page.evaluate(() => ({ y: window.scrollY, hasCat: !!document.getElementById('categories'), hasBrowse: !!document.getElementById('browse') }));
check('All Tools anchor works while filtering', afterAnchor.hasCat || afterAnchor.y > 200, JSON.stringify(afterAnchor));

// Ctrl+K open, type, Enter navigate, Esc
await page.goto(BASE + '/', { waitUntil: 'networkidle' }); await sleep(300);
await page.keyboard.press('Control+k'); await sleep(300);
check('Ctrl+K opens search', await page.locator('[role="dialog"] input').isVisible().catch(()=>false));
await page.keyboard.type('word counter'); await sleep(400);
await page.keyboard.press('Enter'); await sleep(800);
check('Ctrl+K Enter navigates', page.url().includes('/tools/word-counter'), page.url());

// favorite persistence
await page.click('button:has-text("Favorite")'); await sleep(200);
await page.reload({ waitUntil: 'networkidle' }); await sleep(500);
check('favorite persists after reload', /Favorited/.test(await page.evaluate(()=>document.body.innerText)));
await page.goto(BASE + '/', { waitUntil: 'networkidle' }); await sleep(400);
check('favorites section on home', /Favorites/.test(await page.evaluate(()=>document.body.innerText)));
check('recently used on home', /Recently used/.test(await page.evaluate(()=>document.body.innerText)));

// theme persistence + no flash class before paint (check inline script presence in served html)
await page.click('button[aria-label="Toggle theme"]'); await sleep(200);
const dark1 = await page.evaluate(() => document.documentElement.classList.contains('dark'));
await page.reload({ waitUntil: 'networkidle' }); await sleep(400);
const dark2 = await page.evaluate(() => document.documentElement.classList.contains('dark'));
check('theme persists', dark1 === dark2 && dark1 === true, `dark=${dark1}/${dark2}`);
const html = await readFile(path.join(DIST, 'index.html'), 'utf8');
check('theme applied before paint (inline script)', /mika-tools:theme/.test(html.split('</head>')[0]));

// scroll restoration: scroll down tool page, click related tool, expect top
await page.goto(BASE + '/tools/word-counter/', { waitUntil: 'networkidle' }); await sleep(400);
await page.evaluate(() => window.scrollTo(0, 1500)); await sleep(200);
await page.locator('text=Related tools').scrollIntoViewIfNeeded();
const rel = page.locator('main a[href^="/tools/"]').last();
await rel.click(); await sleep(900);
const y = await page.evaluate(() => window.scrollY);
check('navigation scrolls to top', y < 50, `scrollY=${y} url=${page.url()}`);

// mega-menu keyboard: focus button, Enter open, Tab into menu, Esc closes + focus back
await page.goto(BASE + '/', { waitUntil: 'networkidle' }); await sleep(300);
await page.focus('button[aria-label="Browse categories"]');
await page.keyboard.press('Enter'); await sleep(300);
check('mega-menu opens via keyboard', await page.locator('#categories-mega-menu').isVisible().catch(()=>false));
await page.keyboard.press('Escape'); await sleep(200);
check('mega-menu Esc closes', !(await page.locator('#categories-mega-menu').isVisible().catch(()=>false)));
await ctx.close();

// mobile drawer + dark screenshot states
const m = await makePage({ width: 390, height: 844 });
await m.page.goto(BASE + '/', { waitUntil: 'networkidle' }); await sleep(400);
await m.page.click('button[aria-label="Menu"]'); await sleep(300);
check('mobile drawer opens', await m.page.locator('#mobile-menu').isVisible().catch(()=>false));
await m.page.click('#mobile-menu a[href="/category/pdf"]'); await sleep(800);
check('mobile drawer navigates + closes', m.page.url().includes('/category/pdf') && !(await m.page.locator('#mobile-menu').isVisible().catch(()=>false)), m.page.url());
await m.ctx.close();

// custom select: open, mouse select changes output, keyboard select, Esc, outside click
{
  const s = await makePage();
  await s.page.goto(BASE + '/tools/image-dpi-converter/', { waitUntil: 'networkidle' }); await sleep(500);
  check('no native select on dpi converter', await s.page.locator('main select').count() === 0);
  const fromBtn = s.page.locator('main button[aria-haspopup="listbox"]');
  const before = await fromBtn.innerText();
  await fromBtn.click(); await sleep(300);
  check('dropdown opens as listbox', await s.page.locator('[role="listbox"]').isVisible().catch(() => false));
  const opts = s.page.locator('[role="option"]');
  const optCount = await opts.count();
  await opts.nth(optCount - 1).click(); await sleep(300);
  const after = await fromBtn.innerText();
  check('mouse select changes value', before !== after, `${before} -> ${after}`);
  // keyboard: focus, ArrowDown open, ArrowDown move, Enter choose
  await fromBtn.focus(); await s.page.keyboard.press('ArrowDown'); await sleep(200);
  await s.page.keyboard.press('ArrowUp'); await sleep(100);
  await s.page.keyboard.press('Enter'); await sleep(300);
  check('keyboard select works', (await fromBtn.innerText()) !== after, await fromBtn.innerText());
  await fromBtn.click(); await sleep(200);
  await s.page.keyboard.press('Escape'); await sleep(200);
  check('Esc closes dropdown', !(await s.page.locator('[role="listbox"]').isVisible().catch(() => false)));
  await fromBtn.click(); await sleep(200);
  await s.page.mouse.click(20, 300); await sleep(200);
  check('outside click closes dropdown', !(await s.page.locator('[role="listbox"]').isVisible().catch(() => false)));
  await s.ctx.close();
}

// offline: service worker serves visited home + tool without network
{
  const o = await makePage();
  await o.page.goto(BASE + '/tools/word-counter/', { waitUntil: 'networkidle' }); await sleep(600);
  await o.page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await o.page.reload({ waitUntil: 'networkidle' }); await sleep(600); // now SW-controlled + cached
  await o.ctx.setOffline(true);
  await o.page.reload({ waitUntil: 'load' }).catch(() => {}); await sleep(800);
  check('visited tool works offline', /Word Counter/.test(await o.page.evaluate(() => document.body.innerText).catch(() => '')));
  await o.ctx.close();
}

await browser.close();
const fails = results.filter(r => !r[1]);
console.log(`\nUX: ${results.length - fails.length}/${results.length} passed`);
if (fails.length) process.exitCode = 1;
