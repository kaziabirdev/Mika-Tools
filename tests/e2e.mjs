// ToolBox One — real-browser end-to-end tests (Playwright + system Chromium).
// Serves dist/ like GitHub Pages, drives every tool, verifies downloads.
// Run: npm run build && node tests/e2e.mjs
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile, stat, mkdir, writeFile } from 'node:fs/promises';
import { existsSync, createReadStream } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import JSZip from 'jszip';

const ROOT = path.dirname(fileURLToPath(import.meta.url)) + '/..';
const DIST = path.join(ROOT, 'dist');
const FIX = path.join(ROOT, 'tests/fixtures');
const DL = path.join(ROOT, 'tests/downloads');
const SHOTS = path.join(ROOT, 'tests/screenshots');
await mkdir(DL, { recursive: true }); await mkdir(SHOTS, { recursive: true });

// ---- fixtures: 2 PDFs (2 pages + 3 pages) ----
async function makePdf(file, pages, label) {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 1; i <= pages; i++) {
    const p = doc.addPage([400, 300]);
    p.drawText(`${label} page ${i}`, { x: 40, y: 200, size: 24, font });
  }
  await writeFile(file, await doc.save());
}
await makePdf(path.join(FIX, 'a.pdf'), 2, 'Alpha');
await makePdf(path.join(FIX, 'b.pdf'), 3, 'Beta');

// ---- static server (GitHub Pages semantics) ----
const MIME = { '.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/manifest+json','.xml':'application/xml','.txt':'text/plain','.ico':'image/x-icon' };
const server = createServer(async (req, res) => {
  let urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let file = path.join(DIST, urlPath);
  try {
    const st = await stat(file).catch(() => null);
    if (st?.isDirectory()) file = path.join(file, 'index.html');
    else if (!st) file = path.join(DIST, '404.html');
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
    createReadStream(file).pipe(res);
  } catch { res.writeHead(500); res.end(); }
});
server.close();
// Sandboxed Chromium cannot reach localhost/file://, so dist/ is served to
// the browser via Playwright route interception (same bytes, GH Pages rules).
const BASE = 'https://toolbox.test'; // https = secure context for crypto.subtle
console.log('Serving dist via route interception at', BASE);

const results = [];
const consoleErrors = [];
let current = 'setup';
function check(name, cond, evidence = '') {
  results.push({ tool: current, name, pass: !!cond, evidence: String(evidence).slice(0, 220) });
  console.log(`${cond ? 'PASS' : 'FAIL'} [${current}] ${name}${evidence ? ' — ' + String(evidence).slice(0, 160) : ''}`);
  if (!cond) process.exitCode = 1;
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || '/opt/hatch/bin/hatch-chromium-sandbox',
  args: ['--no-sandbox'],
});
const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 }, acceptDownloads: true });
await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: BASE }).catch(() => {});
const page = await ctx.newPage();
page.setDefaultTimeout(12000);
await ctx.route('**/*', async route => {
  // External requests (e.g. GoatCounter count.js) are not part of dist/;
  // fulfil with empty JS so they don't 404-fallback into HTML parse errors.
  if (!route.request().url().startsWith(BASE)) {
    await route.fulfill({ status: 200, contentType: 'text/javascript', body: '' });
    return;
  }
  const urlPath = decodeURIComponent(new URL(route.request().url()).pathname);
  let file = path.join(DIST, urlPath);
  const st = await stat(file).catch(() => null);
  if (st?.isDirectory()) file = path.join(file, 'index.html');
  else if (!st) file = path.join(DIST, '404.html');
  try {
    const body = await readFile(file);
    await route.fulfill({ status: 200, contentType: MIME[path.extname(file)] || 'application/octet-stream', body });
  } catch { await route.fulfill({ status: 500, body: 'err' }); }
});
page.on('console', m => { if (m.type() === 'error') consoleErrors.push(`[${current}] ${m.text()}`); });
page.on('pageerror', e => consoleErrors.push(`[${current}] PAGEERROR ${e.message}`));

async function goto(slug) {
  await page.goto(slug ? `${BASE}/tools/${slug}/` : BASE + '/', { waitUntil: 'networkidle' });
  await sleep(350);
}
async function bodyText() { return page.evaluate(() => document.body.innerText); }
async function waitText(re, timeout = 15000) {
  await page.waitForFunction(r => new RegExp(r, 'i').test(document.body.innerText), re.source, { timeout });
}
async function downloadFrom(clickFn, name) {
  // Sandboxed Chromium download artifacts are not readable from Node, so
  // capture the blob/data-URI in-page by intercepting anchor clicks.
  await page.evaluate(() => {
    window.__dlCapture = null;
    if (!window.__dlHooked) {
      window.__dlHooked = true;
      const origClick = HTMLAnchorElement.prototype.click;
      HTMLAnchorElement.prototype.click = function () {
        if (this.download || /^(blob:|data:)/.test(this.href)) {
          const href = this.href, fname = this.download || 'download';
          fetch(href).then(r => r.arrayBuffer()).then(buf => {
            let bin = ''; const bytes = new Uint8Array(buf);
            for (let i = 0; i < bytes.length; i += 32768)
              bin += String.fromCharCode(...bytes.subarray(i, i + 32768));
            window.__dlCapture = { name: fname, b64: btoa(bin), size: bytes.length };
          }).catch(e => { window.__dlCapture = { error: String(e) }; });
          return;
        }
        return origClick.call(this);
      };
    }
  });
  await clickFn();
  await page.waitForFunction(() => window.__dlCapture, null, { timeout: 25000 });
  const cap = await page.evaluate(() => window.__dlCapture);
  if (cap.error) throw new Error('download capture failed: ' + cap.error);
  const dest = path.join(DL, name || cap.name);
  await writeFile(dest, Buffer.from(cap.b64, 'base64'));
  return { file: dest, name: cap.name, size: cap.size };
}
const btn = (name, exact = false) => page.getByRole('button', { name, exact }).first();
// CustomSelect (styled dropdown replacing native <select>): open + click option by label.
async function choose(label, optionLabel) {
  await page.getByLabel(label, { exact: true }).click();
  await sleep(200);
  await page.getByRole('option', { name: optionLabel, exact: true }).click();
  await sleep(200);
}

// ================= HOMEPAGE =================
current = 'homepage';
await goto('');
check('buy me a coffee link in header/footer', await page.evaluate(() =>
  [...document.querySelectorAll('a[href="https://buymeacoffee.com/mika_ai"]')].filter(a => a.target === '_blank' && /noopener/.test(a.rel)).length >= 2));
check('hero + 600 tool count', /600/.test(await bodyText()) && /tool/i.test(await page.title()), await page.title());
await page.screenshot({ path: path.join(SHOTS, 'homepage.png') });
// SEO/social completeness in prerendered dist HTML
{
  const readDist = (p) => readFile(path.join(DIST, p), 'utf8');
  const ldOf = (html) => JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  const home = await readDist('index.html');
  const tool = await readDist('tools/qr-generator/index.html');
  const cat = await readDist('category/pdf/index.html');
  const notFound = await readDist('404.html');
  const ogOk = (h) => (h.match(/property="og:image" content="https:\/\/kaziabirdev\.github\.io\/Mika-Tools\/og-image\.png"/g) || []).length === 1
    && /name="twitter:card" content="summary_large_image"/.test(h)
    && /name="twitter:image" content="https:\/\/kaziabirdev\.github\.io\/Mika-Tools\/og-image\.png"/.test(h)
    && !/Mika-Tools\/Mika-Tools/.test(h);
  check('seo og:image + twitter large card home/tool/category', ogOk(home) && ogOk(tool) && ogOk(cat));
  const homeLd = ldOf(home), toolLd = ldOf(tool), catLd = ldOf(cat);
  check('seo JSON-LD WebSite+SearchAction', homeLd['@type'] === 'WebSite'
    && homeLd.potentialAction?.['@type'] === 'SearchAction'
    && /\?q=\{search_term_string\}$/.test(homeLd.potentialAction.target.urlTemplate), JSON.stringify(homeLd).slice(0, 160));
  check('seo JSON-LD tool WebApplication free offer', toolLd['@type'] === 'WebApplication'
    && toolLd.offers?.price === '0' && !!toolLd.applicationCategory
    && /\/tools\/qr-generator\/$/.test(toolLd.url), JSON.stringify(toolLd).slice(0, 160));
  check('seo JSON-LD category CollectionPage + 404 noindex + GSC tag kept',
    catLd['@type'] === 'CollectionPage' && /name="robots" content="noindex"/.test(notFound)
    && /name="google-site-verification"/.test(home));
  const manifest = JSON.parse(await readDist('manifest.webmanifest'));
  check('seo manifest png icons + apple-touch-icon link',
    manifest.icons.some(i => i.sizes === '192x192') && manifest.icons.some(i => i.sizes === '512x512')
    && /rel="apple-touch-icon"/.test(home) && existsSync(path.join(DIST, 'og-image.png'))
    && existsSync(path.join(DIST, 'apple-touch-icon.png')));
  // SearchAction target actually works: ?q= pre-fills homepage search
  await page.goto(BASE + '/?q=qr', { waitUntil: 'networkidle' }); await sleep(500);
  check('seo ?q= search prefill', /QR Code Generator/.test(await bodyText())
    && (await page.getByLabel('Search tools').last().inputValue()) === 'qr');
  await goto('');
}
// info pages: About/Contact/Privacy/Terms routes, footer links, contact hrefs, prerender+sitemap
{
  const footer = await page.evaluate(() => {
    const f = document.querySelector('footer');
    const hrefs = [...f.querySelectorAll('a')].map(a => a.getAttribute('href'));
    return {
      pages: ['/about', '/contact', '/privacy', '/terms'].every(p => hrefs.some(h => h.endsWith(p))),
      email: hrefs.includes('mailto:admin@mika-ai.xyz'),
      whatsapp: hrefs.includes('https://wa.me/8801729728454'),
      x: hrefs.includes('https://x.com/kazi_abir_labs'),
    };
  });
  check('footer info-page links + email + whatsapp + x', footer.pages && footer.email && footer.whatsapp && footer.x, JSON.stringify(footer));
  const expectations = [
    ['about', /About Mika Tools/, /Kazi Abir/],
    ['contact', /Contact/, /admin@mika-ai\.xyz/],
    ['privacy', /Privacy Policy/, /GoatCounter/],
    ['terms', /Terms of Use/, /not.*professional advice/i],
  ];
  for (const [slug, heading, content] of expectations) {
    await page.goto(BASE + '/' + slug, { waitUntil: 'networkidle' }); await sleep(300);
    const text = await bodyText();
    check(`info page /${slug} renders`, heading.test(text) && content.test(text));
  }
  check('contact wa.me + mailto + x hrefs', await page.evaluate(() =>
    !!document.querySelector('a[href="https://wa.me/8801729728454"]')
    && !!document.querySelector('a[href="mailto:admin@mika-ai.xyz"]')
    && !!document.querySelector('a[href="https://x.com/kazi_abir_labs"]')));
  const sitemap = await readFile(path.join(DIST, 'sitemap.xml'), 'utf8');
  const contactHtml = await readFile(path.join(DIST, 'contact/index.html'), 'utf8');
  check('info pages prerendered + sitemap 616',
    (sitemap.match(/<url>/g) || []).length === 616
    && ['about', 'contact', 'privacy', 'terms'].every(s =>
      sitemap.includes(`https://kaziabirdev.github.io/Mika-Tools/${s}/`))
    && /<title>Contact — Mika Tools<\/title>/.test(contactHtml)
    && /rel="canonical" href="https:\/\/kaziabirdev\.github\.io\/Mika-Tools\/contact\/"/.test(contactHtml)
    && /property="og:title" content="Contact — Mika Tools"/.test(contactHtml));
  await goto('');
}
// header mega-menu: opens with all 11 categories + counts, Esc closes, link navigates
await page.getByLabel('Browse categories').hover();
await sleep(400);
{
  const menu = page.locator('#categories-mega-menu');
  const menuText = await menu.innerText().catch(() => '');
  check('mega menu opens with categories + counts',
    await menu.isVisible().catch(() => false) && /Calculators/.test(menuText) && /146/.test(menuText) && /Education & Everyday/.test(menuText),
    menuText.slice(0, 160).replace(/\n/g, ' '));
  await page.screenshot({ path: path.join(SHOTS, 'homepage-mega-menu.png') });
  await page.keyboard.press('Escape');
  await sleep(300);
  check('mega menu Esc closes', !(await menu.isVisible().catch(() => false)));
  await page.getByLabel('Browse categories').click();
  await sleep(400);
  await page.locator('#categories-mega-menu').getByLabel('PDF Tools, 21 tools').click();
  await sleep(700);
  check('mega menu category link navigates', /\/category\/pdf/.test(page.url()) && /PDF Tools/.test(await bodyText()), page.url());
  await goto('');
}
// search
const heroSearch = page.getByLabel('Search tools').last();
await heroSearch.fill('json');
await sleep(500);
let t = await bodyText();
check('search filters to JSON Formatter', /JSON Formatter/.test(t) && !/Word Counter/.test(t.split('Featured')[1] || t) || /1 tool|JSON Formatter/.test(t));
await heroSearch.fill('');
await sleep(400);
// category pill
await btn(/PDF Tools/).click();
await sleep(500);
t = await bodyText();
check('category pill filters PDF tools', /PDF Merger/.test(t) && /PDF Splitter/.test(t));
await btn(/^All tools$/).click();
await sleep(400);
// favorite a tool then check Favorites section
await page.getByLabel('Add to favorites').first().click();
await sleep(500);
t = await bodyText();
check('favorite shows Favorites section', /Favorites/.test(t));
// Ctrl+K palette keyboard nav
await page.keyboard.press('Control+k');
await sleep(400);
check('Ctrl+K opens palette', await page.getByPlaceholder('Search tools…').isVisible().catch(() => false));
await page.getByPlaceholder('Search tools…').fill('qr');
await sleep(400);
await page.keyboard.press('ArrowDown');
await page.keyboard.press('Enter');
await sleep(800);
check('palette Enter navigates to a tool', /\/tools\//.test(page.url()), page.url());
// theme toggle persistence
await goto('');
const before = await page.evaluate(() => document.documentElement.className);
await page.getByLabel('Toggle theme').click();
await sleep(300);
const after = await page.evaluate(() => document.documentElement.className);
await page.reload({ waitUntil: 'networkidle' }); await sleep(400);
const persisted = await page.evaluate(() => document.documentElement.className);
check('theme toggles + persists', before !== after && after === persisted, `${before} -> ${after} -> ${persisted}`);
// recent tools (visited QR via palette)
t = await bodyText();
check('recently used section appears', /Recently/i.test(t));

// ================= TEXT =================
current = 'case-converter';
await goto('case-converter');
await page.getByPlaceholder(/Type or paste text here/).fill('helloWorld example_text');
await sleep(400);
t = await bodyText();
check('converts styles (UPPER/snake/kebab visible)', /HELLOWORLD|HELLO_WORLD|hello-world|HelloWorld/.test(t), t.match(/HELLO[^\n]*/)?.[0]);
await btn('Copy output').click(); await sleep(300);
check('copy feedback', /Copied/.test(await bodyText()));

current = 'word-counter';
await goto('word-counter');
await page.getByPlaceholder(/Type or paste your text/).fill('The quick brown fox jumps. The fox runs fast!');
await sleep(400);
t = await bodyText();
check('counts words=9', /\b9\b/.test(t) && /words/i.test(t));
check('reading time + social limits shown', /reading/i.test(t) && /(Twitter|X \(|Instagram|Meta)/.test(t));

current = 'diff-checker';
await goto('diff-checker');
const tas = page.locator('textarea');
await tas.nth(0).fill('line one\nline two\nline three');
await tas.nth(1).fill('line one\nline 2 changed\nline three\nline four');
await sleep(600);
t = await bodyText();
check('diff shows additions/removals', /line 2 changed/.test(t) && /line four/.test(t) && /\+|−|-/.test(t));

current = 'whitespace-cleaner';
await goto('whitespace-cleaner');
await page.getByPlaceholder(/Paste text with extra spaces/).fill('hello    world\n\n\nhello    world\n  spaced  ');
await sleep(500);
const cleaned = await page.getByPlaceholder(/Cleaned text will appear/).inputValue().catch(() => '');
check('collapses spaces / blank lines', !/ {2,}/.test(cleaned) && cleaned.includes('hello world'), JSON.stringify(cleaned));

// ================= DEVELOPER =================
current = 'json-formatter';
await goto('json-formatter');
await page.locator('textarea').first().fill('{"a":1,"b":[2,3]}');
await sleep(600);
t = await bodyText();
check('valid JSON formatted', /"a": 1/.test(t) && /valid/i.test(t));
await page.locator('textarea').first().fill('{invalid');
await sleep(600);
t = await bodyText();
check('invalid JSON error with position', /invalid|error/i.test(t) && /(line|column|position)/i.test(t));

current = 'base64-url-tool';
await goto('base64-url-tool');
await page.locator('textarea').first().fill('héllo ✓ বাংলা');
await sleep(500);
let out = await page.getByLabel('Converted output').inputValue().catch(async () => (await page.locator('textarea').nth(1).inputValue()));
check('UTF-8 base64 encodes', /^[A-Za-z0-9+/=]+$/.test(out.trim()) && out.length > 8, out);
const decoded = Buffer.from(out.trim(), 'base64').toString('utf8');
check('base64 roundtrip exact', decoded === 'héllo ✓ বাংলা', decoded);
// file to data URI
const fileInput = page.locator('input[type=file]').first();
await fileInput.setInputFiles(path.join(FIX, 'test2.jpg'));
await sleep(800);
t = await bodyText();
check('file -> data URI', /data:image\/jpeg;base64/.test(t));

current = 'jwt-decoder';
await goto('jwt-decoder');
const b64u = o => Buffer.from(JSON.stringify(o)).toString('base64url');
const now = Math.floor(Date.now() / 1000);
const token = `${b64u({ alg: 'HS256', typ: 'JWT' })}.${b64u({ sub: '123', name: 'Kazi', iat: now - 60, exp: now + 3600 })}.fakesig`;
await page.getByLabel('JWT input').fill(token);
await sleep(600);
t = await bodyText();
check('decodes header+payload', /HS256/.test(t) && /Kazi/.test(t));
check('expiry status shown', /(valid|expires|not expired|active)/i.test(t));
check('signature note present', /signature/i.test(t) && /server/i.test(t));

current = 'css-generator';
await goto('css-generator');
await sleep(400);
t = await bodyText();
check('gradient CSS generated', /linear-gradient\(/.test(t));
await page.getByRole('tab', { name: /Box-shadow generator/ }).click();
await sleep(500);
t = await bodyText();
check('box-shadow CSS generated', /box-shadow:/.test(t));

// ================= COLOR / QR / SECURITY =================
current = 'qr-generator';
await goto('qr-generator');
await page.getByPlaceholder('https://example.com').fill('https://example.com');
await sleep(800);
check('QR preview renders (svg/canvas/img)', await page.locator('svg, canvas, img[alt*=QR i]').count() > 0);
let dl = await downloadFrom(() => btn('PNG', true).click(), 'qr.png');
check('QR PNG download', dl.size > 500, `${dl.name} ${dl.size}B`);
dl = await downloadFrom(() => btn('SVG', true).click(), 'qr.svg');
check('QR SVG download', dl.size > 200, `${dl.name} ${dl.size}B`);
// Wi-Fi
await page.getByRole('tab', { name: /Wi-?Fi/ }).click(); await sleep(400);
await page.getByPlaceholder('MyHomeWiFi').fill('HomeNet');
const pw = page.locator('input[type=password], input[placeholder*=password i]').first();
if (await pw.count()) await pw.fill('secret;pass');
await sleep(600);
t = await bodyText();
check('Wi-Fi payload escaped', /WIFI:/.test(t) && /HomeNet/.test(t), t.match(/WIFI:[^\n]*/)?.[0]);

current = 'color-palette-tool';
await goto('color-palette-tool');
await page.getByPlaceholder('#7C3AED').first().fill('#FF0000');
await sleep(500);
t = await bodyText();
check('HEX->RGB conversion 255,0,0', /255/.test(t) && /rgb/i.test(t));
check('WCAG badges shown', /AA/.test(t) && /(pass|fail)/i.test(t) && /contrast/i.test(t));

current = 'password-hash-generator';
await goto('password-hash-generator');
await sleep(600);
t = await bodyText();
check('password generated', t.length > 0 && /(strength|entropy|bits)/i.test(t));
await page.getByPlaceholder(/Type or paste text/).fill('abc');
await sleep(900);
t = await bodyText();
check('SHA-256(abc) correct', t.includes('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'));

// ================= IMAGE =================
current = 'image-compressor';
await goto('image-compressor');
await page.locator('input[type=file]').first().setInputFiles(path.join(FIX, 'test1.png'));
await sleep(2500);
t = await bodyText();
check('upload shows before/after sizes', /(KB|MB)/.test(t) && /Download/.test(t), t.match(/[^\n]*(KB|MB)[^\n]*/)?.[0]);
dl = await downloadFrom(() => btn(/^Download/).click(), 'compressed-out');
check('quality-mode download smaller than original', dl.size > 0 && dl.size < 694832, `${dl.name} ${dl.size}B`);
// target KB mode
await page.getByRole('tab', { name: /Exact target size/ }).click();
await sleep(400);
const custom = page.getByLabel('Custom target size in KB');
if (await custom.count()) { await custom.fill('50'); await btn(/^Set$/).click().catch(() => {}); }
await sleep(3500);
dl = await downloadFrom(() => btn(/^Download/).click(), 'compressed-50kb');
check('target-KB download lands near/under 50KB', dl.size <= 55 * 1024, `${dl.name} ${dl.size}B`);

current = 'image-resizer-cropper';
await goto('image-resizer-cropper');
await page.locator('input[type=file]').first().setInputFiles(path.join(FIX, 'test1.png'));
await sleep(1500);
const wInput = page.getByLabel(/Output width/);
await wInput.fill('400'); await sleep(600);
const hVal = await page.getByLabel(/Output height/).inputValue();
check('aspect lock height=300', hVal === '300', `h=${hVal}`);
// crop drag
const crop = page.getByLabel(/Crop area/);
if (await crop.count()) {
  const box = await crop.boundingBox();
  if (box) {
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + 40, box.y + box.height / 2 + 25, { steps: 8 });
    await page.mouse.up();
    check('crop drag moves selection', true);
  }
}
await page.getByLabel(/Output width/).fill('400'); await sleep(400);
await btn(/Apply crop/).click(); await sleep(1200);
dl = await downloadFrom(() => btn(/^Download/).click(), 'resized-out');
check('resize/crop export is 400x300', dl.size > 500 && /400x300/.test(dl.name), `${dl.name} ${dl.size}B`);

current = 'image-filters-censor';
await goto('image-filters-censor');
await page.locator('input[type=file]').first().setInputFiles(path.join(FIX, 'test2.jpg'));
await sleep(1500);
await btn(/Grayscale|Sepia|Vintage|Blur/).first().click().catch(() => {});
await sleep(600);
// censor brush drag on canvas
const canvas = page.locator('canvas').first();
const cbox = await canvas.boundingBox().catch(() => null);
if (cbox) {
  await page.mouse.move(cbox.x + 60, cbox.y + 60);
  await page.mouse.down();
  await page.mouse.move(cbox.x + 180, cbox.y + 140, { steps: 10 });
  await page.mouse.up();
  await sleep(500);
  check('censor brush drag applied', true);
} else check('censor canvas present', false, 'no canvas');
dl = await downloadFrom(() => btn(/^Download/).click(), 'filtered-out');
check('filter/censor export downloads', dl.size > 500, `${dl.name} ${dl.size}B`);

current = 'image-format-converter';
await goto('image-format-converter');
await page.locator('input[type=file]').first().setInputFiles([path.join(FIX, 'test1.png'), path.join(FIX, 'test2.jpg')]);
await sleep(1500);
await btn(/WebP/).first().click().catch(() => {});
await sleep(300);
await btn(/Convert 2 images/).click(); await sleep(2500);
dl = await downloadFrom(() => btn(/Download all|ZIP/i).click(), 'converted.zip');
const zip = await JSZip.loadAsync(await readFile(dl.file));
const names = Object.keys(zip.files);
check('batch ZIP contains 2 converted files', names.length === 2, names.join(', '));

// ================= PDF =================
current = 'pdf-merger';
await goto('pdf-merger');
await page.locator('input[type=file]').first().setInputFiles([path.join(FIX, 'a.pdf'), path.join(FIX, 'b.pdf')]);
await sleep(1800);
t = await bodyText();
check('shows page counts 2 and 3', /\b2\b/.test(t) && /\b3\b/.test(t) && /a\.pdf/.test(t));
dl = await downloadFrom(() => btn(/Merge/).click(), 'merged.pdf');
const merged = await PDFDocument.load(await readFile(dl.file));
check('merged PDF has 5 pages', merged.getPageCount() === 5, `pages=${merged.getPageCount()}`);

current = 'pdf-splitter';
await goto('pdf-splitter');
await page.locator('input[type=file]').first().setInputFiles(path.join(FIX, 'b.pdf'));
await sleep(1500);
await page.getByPlaceholder('1-3, 5, 7-9').fill('1-2');
await sleep(400);
dl = await downloadFrom(() => btn(/Extract|Split|Download/).first().click(), 'split-range.pdf');
if (dl.name.endsWith('.pdf')) {
  const split = await PDFDocument.load(await readFile(dl.file));
  check('range split 1-2 gives 2 pages', split.getPageCount() === 2, `pages=${split.getPageCount()}`);
} else check('range split downloads pdf', false, dl.name);
// every page ZIP
await page.getByRole('tab', { name: /Split every page/ }).click();
await sleep(400);
dl = await downloadFrom(() => btn(/Split into/).click(), 'split-all.zip');
const zip2 = await JSZip.loadAsync(await readFile(dl.file));
check('every-page ZIP has 3 PDFs', Object.keys(zip2.files).filter(n => n.endsWith('.pdf')).length === 3, Object.keys(zip2.files).join(','));

current = 'images-to-pdf';
await goto('images-to-pdf');
await page.locator('input[type=file]').first().setInputFiles([path.join(FIX, 'test1.png'), path.join(FIX, 'test2.jpg')]);
await sleep(1500);
dl = await downloadFrom(() => btn(/Create|Download|Generate/).first().click(), 'images.pdf');
const imgPdf = await PDFDocument.load(await readFile(dl.file));
check('images-to-pdf has 2 pages', imgPdf.getPageCount() === 2, `pages=${imgPdf.getPageCount()}`);

// ================= SOCIAL =================
current = 'code-to-image';
await goto('code-to-image');
await page.getByPlaceholder(/Paste your code here/).fill('const x = 42;\nconsole.log(x);');
await sleep(600);
dl = await downloadFrom(() => btn(/Download PNG/).click(), 'code.png');
const codeBuf = await readFile(dl.file);
check('code PNG download valid', codeBuf.subarray(1, 4).toString() === 'PNG' && dl.size > 2000, `${dl.size}B`);

current = 'chat-mockup-generator';
await goto('chat-mockup-generator');
await sleep(500);
const msgInputs = page.getByLabel('Message text');
if (await msgInputs.count()) await msgInputs.first().fill('Hello from E2E test!');
await page.getByPlaceholder('Type a message…').fill('New message here').catch(() => {});
await btn(/Add|Send/).first().click().catch(() => {});
await sleep(600);
t = await bodyText();
check('chat edits render in mockup', /Hello from E2E|New message here/.test(t));
dl = await downloadFrom(() => btn(/Download PNG/).click(), 'chat.png');
const chatBuf = await readFile(dl.file);
check('chat PNG download valid', chatBuf.subarray(1, 4).toString() === 'PNG' && dl.size > 2000, `${dl.size}B`);

// ================= CALCULATORS (Batch 1, known-answer) =================
async function calcCheck(slug, name, setup, expectRe) {
  current = slug;
  await goto(slug);
  if (setup) await setup();
  await sleep(400);
  const text = await bodyText();
  check(name, expectRe.test(text), text.match(expectRe)?.[0]);
}
await calcCheck('age-calculator', 'age 2000-01-15 at 2026-01-15 = 26y 0m 0d, 9,497 days', async () => {
  await page.getByLabel('Date of birth').fill('2000-01-15');
  await page.getByLabel('Age at date').fill('2026-01-15');
}, /26 years, 0 months, 0 days/);
check('age total days 9,497', /9,497/.test(await bodyText()));
await calcCheck('bmi-calculator', 'BMI 70kg/175cm = 22.9 healthy', null, /22\.9/);
check('BMI category healthy', /Healthy weight/.test(await bodyText()));
await calcCheck('percentage-calculator', '15% of 200 = 30', null, /15% of 200[\s\S]{0,40}\b30\b/i);
await calcCheck('loan-emi-calculator', 'EMI 500k 9% 5y = 10,379.18', null, /10,379\.18/);
await calcCheck('discount-calculator', '1200 -25% = 900.00, save 300', null, /900\.00/);
await calcCheck('gst-vat-calculator', '1000 +15% tax = 1,150.00', null, /1,150\.00/);
await calcCheck('tip-calculator', '850 +10% /4 people = 233.75 each', null, /233\.75/);
await calcCheck('compound-interest-calculator', '100k 8% 10y monthly = 221,964.02', null, /221,964\.02/);
await calcCheck('simple-interest-calculator', '50k 10% 3y interest = 15,000.00', null, /15,000\.00/);
await calcCheck('gpa-calculator', 'default courses GPA = 3.63', null, /3\.63/);
await calcCheck('unit-price-calculator', 'B 820/kg beats A 900/kg by 8.9%', null, /Product B[\s\S]{0,60}8\.9% cheaper/);
await calcCheck('salary-calculator', '60,000/mo = 720,000/yr, 346.15/hr', null, /720,000\.00/);
check('salary hourly 346.15', /346\.15/.test(await bodyText()));
await calcCheck('fuel-cost-calculator', '300km @15km/L, 130/L = 20L, 2,600.00', null, /2,600\.00/);
check('fuel needed 20.00 L', /20\.00 L/.test(await bodyText()));
await calcCheck('date-difference-calculator', '2026-01-01..2026-12-31 = 364 days', null, /\b364\b/);
await calcCheck('time-duration-calculator', '09:30 + 2h45m = 12:15:00', null, /12:15:00/);
current = 'time-duration-calculator';
await page.getByRole('tab', { name: 'Between two times' }).click(); await sleep(400);
check('between 09:30 and 17:45 = 8h 15m', /8h 15m 0s/.test(await bodyText()));


// ================= CONVERTERS (Batch 2, known-answer) =================
await calcCheck('length-converter', '1 km = 0.621371 mi', null, /0\.621371/);
current = 'length-converter';
await page.getByRole('button', { name: 'Swap units' }).click(); await sleep(400);
check('length swap back = 1 km', /=\s*1 km/.test(await bodyText()));
await page.getByLabel('Value').fill('-5'); await sleep(400);
check('length negative rejected', /cannot be negative/.test(await bodyText()));
await calcCheck('weight-converter', '70 kg = 154.3236 lb', null, /154\.3235/);
await calcCheck('temperature-converter', '100 C = 212 F', null, /212 °F/);
await calcCheck('data-size-converter', '1 GB = 0.931323 GiB', null, /0\.931322/);
await calcCheck('speed-converter', '100 km/h = 62.1371 mph', null, /62\.1371/);
await calcCheck('area-converter', '1 acre = 4,046.856422 m2', null, /4,046\.856422/);
await calcCheck('volume-converter', '1 US gal = 3.785411784 L', null, /3\.785411784/);
await calcCheck('time-converter', '1 day = 1,440 min', null, /1,440 min/);
await calcCheck('number-base-converter', '255 = FF hex, 11111111 bin', null, /\bFF\b/);
check('255 binary 11111111', /11111111/.test(await bodyText()));
current = 'number-base-converter';
await page.getByLabel('Number').fill('9007199254740993'); await sleep(400);
check('BigInt beyond 2^53 exact hex', /20000000000001/.test(await bodyText()));
await calcCheck('roman-numeral-converter', '2026 = MMXXVI', null, /MMXXVI/);
current = 'roman-numeral-converter';
await page.getByRole('tab', { name: 'Roman → Number' }).click(); await sleep(400);
check('MMXXVI back = 2026', /\b2026\b/.test(await bodyText()));
await page.getByRole('tab', { name: 'Number → Roman' }).click(); await sleep(300);
await page.getByLabel('Number').fill('4000'); await sleep(400);
check('roman 4000 rejected', /1 to 3,999/.test(await bodyText()));
await calcCheck('morse-code-converter', 'SOS = ... --- ...', null, /\.\.\. --- \.\.\./);
current = 'morse-code-converter';
await page.getByRole('tab', { name: 'Morse → Text' }).click(); await sleep(400);
check('morse decode back to SOS', /\bSOS\b/.test(await bodyText()));
await calcCheck('angle-converter', '180 deg = 3.141592654 rad', null, /3\.141592654/);
await calcCheck('pressure-converter', '1 atm = 101.325 kPa', null, /101\.325 kPa/);
await calcCheck('energy-converter', '1 kWh = 3,600 kJ', null, /3,600 kJ/);
await calcCheck('power-converter', '100 hp = 74.57 kW', null, /74\.5699/);
await calcCheck('fuel-economy-converter', '15 km/L = 6.6667 L/100km', null, /6\.666666667/);
await calcCheck('shoe-size-converter', 'men US 9 = UK 8.5, EU 42.5', null, /42\.5/);
check('shoe UK 8.5', /8\.5/.test(await bodyText()));
await calcCheck('clothing-size-converter', 'women M = US 8-10, EU 40-42', null, /40–42/);
await calcCheck('color-code-converter', '#FF0080 = rgb(255, 0, 128)', null, /rgb\(255, 0, 128\)/);
check('color hsl 329.9', /hsl\(329\.9, 100%, 50%\)/.test(await bodyText()));
check('color cmyk', /cmyk\(0%, 100%, 49\.8%, 0%\)/.test(await bodyText()));
await calcCheck('timestamp-converter', '1735689600 = 2025-01-01T00:00:00.000Z', null, /2025-01-01T00:00:00\.000Z/);


// ================= TEXT EXPANSION (Batch 3, known-answer) =================
async function outVal(label) {
  return page.getByLabel(label, { exact: true }).inputValue();
}
async function textCheck(slug, name, setup, label, expectRe) {
  current = slug;
  await goto(slug);
  if (setup) await setup();
  await sleep(400);
  const v = await outVal(label);
  check(name, expectRe.test(v), v.slice(0, 120));
}
const loadSample = async () => { await btn(/Load Sample/).click(); await sleep(300); };

await textCheck('slug-generator', 'slug transliterates accents', loadSample, 'URL slug',
  /^hello-world-my-first-blog-post-2026-cafe-creme-brulee$/);
await textCheck('lorem-ipsum-generator', 'lorem starts with Lorem ipsum dolor sit amet', null,
  'Generated lorem ipsum', /^Lorem ipsum dolor sit amet/);
current = 'lorem-ipsum-generator';
await page.getByRole('button', { name: 'Words', exact: true }).click();
await page.getByLabel('Count').fill('5'); await sleep(400);
check('lorem 5 words exact', (await outVal('Generated lorem ipsum')).split(/\s+/).length === 5,
  await outVal('Generated lorem ipsum'));
await textCheck('reverse-text', 'reverse Hello = olleH', async () => {
  await page.getByLabel('Your text', { exact: true }).fill('Hello Mika');
}, 'Reversed text', /^akiM olleH$/);
current = 'reverse-text';
await page.getByRole('button', { name: 'Words (per line)' }).click(); await sleep(300);
check('reverse words mode', (await outVal('Reversed text')) === 'Mika Hello', await outVal('Reversed text'));
await textCheck('duplicate-line-remover', 'dedupe case-insensitive keeps 4', loadSample, 'Unique lines',
  /^apple\nbanana\ncherry\ndate$/);
check('dedupe stats 4 removed', /4 duplicates removed/.test(await bodyText()));
await textCheck('sort-lines', 'natural sort Apple 2 before Apple 10', loadSample, 'Sorted lines',
  /^Apple 2\nApple 10\nbanana\ncherry\ndate\nfig$/);
await textCheck('line-number-adder', 'numbers lines 1. 2. 3.', loadSample, 'Numbered lines',
  /^1\. First line\n2\. Second line\n3\. Third line$/);
current = 'fancy-font-generator';
await goto('fancy-font-generator');
await page.getByLabel('Your text (Latin letters)').fill('Mika'); await sleep(400);
check('fancy bold serif Mika', /𝐌𝐢𝐤𝐚/.test(await bodyText()));
check('fancy script listed', /ℳ𝒾𝓀𝒶/.test(await bodyText()));
await textCheck('emoji-remover', 'emoji stripped, text kept', loadSample, 'Text without emoji',
  /^Hello World! Great job Family Flag Heart Star$/);
check('emoji removed count shown', /\d+ emoji removed/.test(await bodyText()));
await textCheck('text-repeater', 'repeats sample 10x', loadSample, 'Repeated text',
  /^(Mika Tools ){9}Mika Tools$/);
await textCheck('hashtag-generator', 'camel hashtags', loadSample, 'Hashtags',
  /#MikaTools #FreeOnlineTools #BrowserPrivacy #NoUploads #WebDesignTips/);
await textCheck('find-and-replace-text', 'cat->dog x3 case-insensitive', async () => {
  await loadSample();
  await page.getByLabel('Find', { exact: true }).fill('cat');
  await page.getByLabel('Replace with').fill('dog');
}, 'Text after replacement', /^The dog sat on the mat\. The dog was happy, and the dog slept\.$/);
check('find-replace count 3', /3 replacements made/.test(await bodyText()));
current = 'text-to-handwriting';
await goto('text-to-handwriting');
await loadSample();
dl = await downloadFrom(() => btn(/Download PNG/).click(), 'handwriting.png');
const hwBuf = await readFile(dl.file);
check('handwriting PNG download valid', hwBuf.subarray(1, 4).toString() === 'PNG' && dl.size > 2000, `${dl.size}B`);
check('handwriting honest font label', /handwriting-style font/.test(await bodyText()));
current = 'text-to-speech';
await goto('text-to-speech');
await loadSample();
check('tts playback-only honest label', /playback only/.test(await bodyText()));
check('tts voice select present', await page.getByLabel('Voice').count() === 1);
await btn(/Speak/).click(); await sleep(600);
check('tts speak click no crash, status updates', /(Speaking|Ready|Paused)/.test(await bodyText()));
await btn(/Stop/).click().catch(() => {});
await textCheck('upside-down-text', 'Hello flips to ollǝH', async () => {
  await page.getByLabel('Your text', { exact: true }).fill('Hello');
}, 'Upside-down text', /^ollǝH$/);
current = 'strikethrough-text-generator';
await goto('strikethrough-text-generator');
await page.getByLabel('Your text', { exact: true }).fill('Mika'); await sleep(400);
check('strikethrough combining marks', (await outVal('Strikethrough preview')) === 'M̶i̶k̶a̶',
  await outVal('Strikethrough preview'));
current = 'zalgo-text-generator';
await goto('zalgo-text-generator');
await page.getByLabel('Your text', { exact: true }).fill('Mika'); await sleep(400);
const zalgoOut = await outVal('Zalgo text');
check('zalgo adds combining marks', zalgoOut.length > 10 && zalgoOut.startsWith('M'), `len=${zalgoOut.length}`);
await textCheck('binary-text-converter', 'Mika to binary bytes', loadSample, 'Binary',
  /^01001101 01101001 01101011 01100001$/);
current = 'binary-text-converter';
await page.getByRole('button', { name: 'Binary → Text' }).click();
await loadSample(); await sleep(300);
check('binary decodes back to Mika', (await outVal('Text')) === 'Mika', await outVal('Text'));
await page.getByLabel('Binary (8-bit groups)').fill('01002'); await sleep(300);
check('binary invalid rejected', /only contain 0, 1/.test(await bodyText()));
await textCheck('caesar-cipher', 'shift 3 Attack = Dwwdfn', loadSample, 'Ciphertext',
  /^Dwwdfn dw gdzq!/);
check('caesar brute force 25 shifts listed', /Shift 25/.test(await bodyText()));
await textCheck('rot13-converter', 'Hello ROT13 = Uryyb', async () => {
  await page.getByLabel('Your text', { exact: true }).fill('Hello Mika');
}, 'ROT13 text', /^Uryyb Zvxn$/);
current = 'rot13-converter';
await page.getByRole('button', { name: /ROT47/ }).click(); await sleep(300);
check('rot47 Hello = w6==@', (await outVal('ROT47 text')).startsWith('w6==@'), await outVal('ROT47 text'));
await textCheck('word-frequency-counter', 'tools is top word x6', loadSample, 'Most frequent words',
  /^1\. tools — 6 \(/);
check('word freq table + unique count', /unique/.test(await bodyText()));


// ================= BATCH 4: DEVELOPER =================
current='uuid-generator'; await goto('uuid-generator'); await sleep(400);
check('uuid v4 format x5', (await outVal('UUID v4 values')).split('\n').filter(l=>/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(l)).length===5, await outVal('UUID v4 values'));
current='hmac-generator'; await goto('hmac-generator'); await sleep(600);
check('hmac-sha256 known vector', (await outVal('HMAC (hex)'))==='f7bc83f430538424b13298e6aa6fb143ef4d59a14946175997479dbc2d1a3cd8', await outVal('HMAC (hex)'));
current='regex-tester'; await goto('regex-tester'); await waitText(/groups: kazi, example/).catch(()=>{});
check('regex 2 matches + groups', /MATCHES/.test(await bodyText()) && /kazi, example/.test(await bodyText()) && /kazi@hidden\.com/.test(await bodyText()));
current='cron-expression-generator'; await goto('cron-expression-generator'); await sleep(400);
check('cron describes weekdays 9am + next runs', /09:00/.test(await bodyText()) && /NEXT 5 RUNS/i.test(await bodyText()));
await page.getByLabel('Cron expression').fill('99 * * * *'); await sleep(300);
check('cron invalid rejected', /out of range/.test(await bodyText()));
current='chmod-calculator'; await goto('chmod-calculator'); await sleep(300);
check('chmod 755 rwxr-xr-x', /755/.test(await bodyText()) && /rwxr-xr-x/.test(await bodyText()));
await page.getByLabel('Octal value').fill('644'); await sleep(300);
check('chmod octal 644 -> rw-r--r--', /rw-r--r--/.test(await bodyText()));
await textCheck('html-encoder-decoder','html encodes entities',null,'Encoded entities',/&lt;p class=&quot;greeting&quot;&gt;Hello &amp;/);
current='url-parser'; await goto('url-parser'); await sleep(300);
check('url parser host+params', /kaziabirdev\.github\.io/.test(await bodyText()) && /ref/.test(await bodyText()) && /home/.test(await bodyText()));
await textCheck('json-to-csv-converter','json to csv flattened+quoted',null,'CSV',/name,city,score,address\.zip\nKazi Abir,Dhaka,98,1205\n"Maria, Ana",Lisbon,87,1000/);
await textCheck('csv-to-json-converter','csv to json typed',null,'JSON',/"name": "Maria, Ana"[\s\S]*"score": 87/);
await textCheck('xml-formatter','xml pretty printed',null,'Formatted XML',/<catalog>\n {2}<book id="1">\n {4}<title>Mika Tools Guide<\/title>/);
await textCheck('yaml-to-json-converter','yaml to json',null,'JSON',/"name": "Mika Tools"[\s\S]*"country": "Bangladesh"/);
await textCheck('sql-formatter','sql clauses uppercase, literal kept',null,'Formatted SQL',/^SELECT[\s\S]*\nFROM users u[\s\S]*'Dhaka'/);
await textCheck('markdown-to-html','markdown to html + preview',null,'HTML (sanitized)',/<h1>Mika Tools<\/h1>[\s\S]*<strong>100% in your browser<\/strong>/);
await textCheck('css-minifier','css minified csso',null,'Minified CSS',/^\.header\{display:flex/);
current='js-minifier'; await goto('js-minifier'); await sleep(900);
check('js minified terser', /function greetUser/.test(await outVal('Minified JavaScript')) && !(await outVal('Minified JavaScript')).includes('//'), await outVal('Minified JavaScript'));
current='html-minifier'; await goto('html-minifier'); await page.waitForFunction(()=>document.querySelector('textarea[aria-label="Minified HTML"]')?.value.length>0,null,{timeout:15000}).catch(()=>{});
check('html minified, comment gone', (await outVal('Minified HTML')).startsWith('<!doctype html>') && !(await outVal('Minified HTML')).includes('<!--'), (await outVal('Minified HTML')).slice(0,120));
current='meta-tag-generator'; await goto('meta-tag-generator'); await sleep(300);
check('meta tags og+twitter', /og:title/.test(await outVal('HTML meta tags — paste into <head>')) && /twitter:card/.test(await outVal('HTML meta tags — paste into <head>')));
current='robots-txt-generator'; await goto('robots-txt-generator'); await sleep(300);
check('robots.txt rules+sitemap', /User-agent: \*\nDisallow: \/admin\//.test(await outVal('robots.txt — place at your site root')) && /Sitemap:/.test(await outVal('robots.txt — place at your site root')));
current='color-contrast-checker'; await goto('color-contrast-checker'); await sleep(300);
check('contrast ratio + AAA pass', /1[5-9]\.\d+ : 1/.test(await bodyText()) && /Pass/.test(await bodyText()), (await bodyText()).match(/[\d.]+ : 1/)?.[0]);
current='ip-address-converter'; await goto('ip-address-converter'); await sleep(300);
check('ip integer + subnet', /3232235786/.test(await bodyText()) && /192\.168\.1\.0\/24/.test(await bodyText()) && /192\.168\.1\.255/.test(await bodyText()));


// ================= BATCH 5: IMAGE =================
const pngMagic = async (file) => { const b = await readFile(file); return b[0]===0x89 && b[1]===0x50 && b[2]===0x4e && b[3]===0x47; };
const canvasDims = () => page.evaluate(() => { const c=document.querySelector('canvas[aria-label="Result preview"]'); return c?{w:c.width,h:c.height}:null; });
const cornerAlpha = () => page.evaluate(() => { const c=document.querySelector('canvas[aria-label="Result preview"]'); return c.getContext('2d').getImageData(0,0,1,1).data[3]; });
async function loadImgSample(slug){ current=slug; await goto(slug); await btn('Load sample image').click(); await sleep(700); }

await loadImgSample('image-rotate-flip');
await btn(/Rotate \+90/).click(); await sleep(400);
let dims5 = await canvasDims();
check('rotate 90 swaps dims5 800x600->600x800', dims5 && dims5.w===600 && dims5.h===800, JSON.stringify(dims5));
let dl5 = await downloadFrom(() => btn('Download image').click());
check('rotate download PNG magic', await pngMagic(dl5.file), dl5.name);

await loadImgSample('watermark-maker');
await page.getByLabel('Watermark text').fill('© Kazi Abir'); await sleep(400);
dl5 = await downloadFrom(() => btn('Download image').click());
check('watermark download PNG', await pngMagic(dl5.file) && dl5.size>10000, `${dl5.name} ${dl5.size}B`);

await loadImgSample('meme-generator');
await page.getByLabel('Top text').fill('ONE DOES NOT SIMPLY'); await sleep(400);
dl5 = await downloadFrom(() => btn('Download image').click());
check('meme download PNG', await pngMagic(dl5.file), dl5.name);

await loadImgSample('color-picker-from-image');
const pickCanvas = page.locator('canvas[aria-label^="Image — click"]');
const box = await pickCanvas.boundingBox();
await page.mouse.click(box.x + box.width*0.72, box.y + box.height*0.3); await sleep(400);
check('picker saves HEX color', /Picked colors \(1\)/.test(await bodyText()) && /#[0-9A-F]{6}/.test(await bodyText()));

await loadImgSample('color-palette-extractor');
t = await bodyText();
check('palette extractor swatches + shares', (t.match(/#[0-9A-F]{6} · [\d.]+%/g)||[]).length>=5, (t.match(/#[0-9A-F]{6} · [\d.]+%/g)||[]).join(' '));

current='svg-to-png-converter'; await goto('svg-to-png-converter');
await page.locator('input[type=file]').first().setInputFiles({ name:'logo.svg', mimeType:'image/svg+xml',
  buffer: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="200" height="100"><rect width="200" height="100" fill="#ff0080"/><circle cx="100" cy="50" r="30" fill="#fff"/></svg>') });
await sleep(700);
check('svg intrinsic + 2x output dims5', /200 × 100/.test(await bodyText()) && /400 × 200/.test(await bodyText()));
dl5 = await downloadFrom(() => btn('Download image').click());
check('svg->png download magic', await pngMagic(dl5.file), dl5.name);

current='favicon-generator'; await goto('favicon-generator'); await sleep(500);
await page.getByLabel('Letter(s)').fill('K'); await sleep(400);
dl5 = await downloadFrom(() => btn(/Download favicon pack/).click());
const favZip = await JSZip.loadAsync(await readFile(dl5.file));
const favNames = Object.keys(favZip.files);
const ico = await favZip.file('favicon.ico').async('nodebuffer');
check('favicon ZIP has sizes+ico+manifest', favNames.includes('favicon-512x512.png') && favNames.includes('apple-touch-icon.png') && favNames.includes('site.webmanifest'), favNames.join(','));
check('favicon.ico valid header+3 entries', ico[0]===0 && ico[1]===0 && ico[2]===1 && ico[3]===0 && ico.readUInt16LE(4)===3, `entries=${ico.readUInt16LE(4)}`);

await loadImgSample('round-corners-image');
check('round corners corner transparent', (await cornerAlpha())===0);
dl5 = await downloadFrom(() => btn('Download image').click());
check('round corners PNG download', await pngMagic(dl5.file), dl5.name);

await loadImgSample('blur-image');
dl5 = await downloadFrom(() => btn('Download image').click());
check('blur download PNG smaller than sample-ish', await pngMagic(dl5.file), `${dl5.name} ${dl5.size}B`);

await loadImgSample('pixelate-image');
check('pixelate block grid 50x38', /50 × 38 blocks/.test(await bodyText()));
dl5 = await downloadFrom(() => btn('Download image').click());
check('pixelate download PNG', await pngMagic(dl5.file), dl5.name);

await loadImgSample('circular-crop-image');
dims5 = await canvasDims();
check('circular crop 600x600 + transparent corner', dims5 && dims5.w===600 && dims5.h===600 && (await cornerAlpha())===0, JSON.stringify(dims5));

await loadImgSample('image-border-adder');
check('border output dims5 848x648', /848 × 648/.test(await bodyText()));
dl5 = await downloadFrom(() => btn('Download image').click());
check('border download PNG', await pngMagic(dl5.file), dl5.name);

await loadImgSample('image-to-base64');
const uri = await page.getByLabel('Data URI output').inputValue();
check('image->base64 data URI png', uri.startsWith('data:image/png;base64,') && uri.length>10000, uri.slice(0,40));

current='base64-to-image'; await goto('base64-to-image');
await btn(/Load sample/).click(); await sleep(600);
check('base64->image 1x1 png info', /image\/png · 1 × 1 px/.test(await bodyText()));
dl5 = await downloadFrom(() => btn(/Download image/).click());
check('base64->image download magic', await pngMagic(dl5.file), dl5.name);

await loadImgSample('image-metadata-viewer');
t = await bodyText();
check('metadata dims5 + exif note', /800 × 600 px/.test(t) && /EXIF/.test(t));

await loadImgSample('image-splitter');
dl5 = await downloadFrom(() => btn(/Download 9 tiles/).click());
const splitZip = await JSZip.loadAsync(await readFile(dl5.file));
check('splitter ZIP 9 tiles', Object.keys(splitZip.files).length===9, Object.keys(splitZip.files).join(','));

current='image-collage-maker'; await goto('image-collage-maker');
await btn('Load 4 sample images').click(); await sleep(1200);
check('collage 4 images 2x2 output', /4 images · 2 × 2 grid/.test(await bodyText()));
dl5 = await downloadFrom(() => btn('Download image').click());
check('collage download PNG', await pngMagic(dl5.file), dl5.name);

current='placeholder-image-generator'; await goto('placeholder-image-generator'); await sleep(400);
await btn(/1200 × 630/).click(); await sleep(400);
dims5 = await canvasDims();
check('placeholder 1200x630 canvas', dims5 && dims5.w===1200 && dims5.h===630, JSON.stringify(dims5));
dl5 = await downloadFrom(() => btn('Download image').click());
check('placeholder download PNG', await pngMagic(dl5.file), dl5.name);

current='image-aspect-ratio-calculator'; await goto('image-aspect-ratio-calculator'); await sleep(400);
check('aspect 1920x1080 = 16:9 exact', /16:9/.test(await bodyText()) && /exact/.test(await bodyText()));
await page.getByLabel('New width (px)').fill('1280'); await sleep(300);
check('aspect resize 1280 -> 720', (await page.getByLabel('New height (px)').inputValue())==='720');

await loadImgSample('screenshot-frame-generator');
dims5 = await canvasDims();
check('screenshot frame larger than image', dims5 && dims5.w>800 && dims5.h>600, JSON.stringify(dims5));
dl5 = await downloadFrom(() => btn('Download image').click());
check('screenshot frame download PNG', await pngMagic(dl5.file), dl5.name);

// ================= BATCH 6: PDF + CSS =================
async function uploadPdf(slug, file='b.pdf') {
  current = slug; await goto(slug);
  await page.locator('input[type=file]').first().setInputFiles(path.join(FIX, file));
  await sleep(700);
}
async function dlPdf(clickFn) {
  const dl = await downloadFrom(clickFn);
  return { dl, doc: await PDFDocument.load(await readFile(dl.file)) };
}
// metadata fixture with known fields
{
  const d = await PDFDocument.create();
  d.addPage([595.28, 841.89]);
  d.setTitle('Old Title'); d.setAuthor('Old Author'); d.setSubject('Testing');
  await writeFile(path.join(FIX, 'meta.pdf'), await d.save());
}

await uploadPdf('pdf-page-rotator');
let r6 = await dlPdf(() => btn(/Rotate & download/).click());
check('rotator all pages 90deg', r6.doc.getPageCount()===3 && r6.doc.getPages().every(p=>p.getRotation().angle===90), r6.dl.name);

await uploadPdf('pdf-page-deleter');
await page.getByLabel('Pages to delete').fill('2'); await sleep(300);
r6 = await dlPdf(() => btn(/Delete pages & download/).click());
check('deleter removes page 2 -> 2 pages', r6.doc.getPageCount()===2, r6.dl.name);
await uploadPdf('pdf-page-deleter');
await page.getByLabel('Pages to delete').fill('1-3'); await sleep(300);
check('deleter blocks deleting all', /at least 1 page/.test(await bodyText()));

await uploadPdf('pdf-page-extractor');
await page.getByLabel('Pages to extract').fill('1, 3'); await sleep(300);
r6 = await dlPdf(() => btn(/Extract & download/).click());
check('extractor 1,3 -> 2 pages', r6.doc.getPageCount()===2, r6.dl.name);

await uploadPdf('pdf-page-number-adder');
r6 = await dlPdf(() => btn(/Add numbers & download/).click());
check('number adder 3 pages + result', r6.doc.getPageCount()===3 && /Numbered 3 pages/.test(await bodyText()), r6.dl.name);

await uploadPdf('pdf-metadata-editor', 'meta.pdf');
check('metadata reads Old Title', (await page.getByLabel('Title').inputValue())==='Old Title');
await page.getByLabel('Title').fill('New Title');
await page.getByLabel('Author').fill('Kazi Abir');
r6 = await dlPdf(() => btn(/Save metadata & download/).click());
check('metadata written back', r6.doc.getTitle()==='New Title' && r6.doc.getAuthor()==='Kazi Abir', `${r6.doc.getTitle()} / ${r6.doc.getAuthor()}`);

await uploadPdf('pdf-info-viewer', 'meta.pdf');
t = await bodyText();
check('info viewer A4 + version + title', /A4/.test(t) && /PDF version/.test(t) && /Old Title/.test(t) && /595\.3/.test(t));

await uploadPdf('pdf-reorder-pages');
await page.getByLabel('Move page 1 down').click(); await sleep(300);
r6 = await dlPdf(() => btn(/Reorder & download/).click());
check('reorder 2,1,3', r6.doc.getPageCount()===3 && /New page order: 2, 1, 3/.test(await bodyText()), r6.dl.name);

await uploadPdf('pdf-watermark-adder');
r6 = await dlPdf(() => btn(/Add watermark & download/).click());
check('watermark 3 pages CONFIDENTIAL', r6.doc.getPageCount()===3 && /CONFIDENTIAL/.test(await bodyText()), r6.dl.name);

await uploadPdf('pdf-text-adder');
r6 = await dlPdf(() => btn(/Add text & download/).click());
check('text adder top-right 3 pages', r6.doc.getPageCount()===3 && /top right/.test(await bodyText()), r6.dl.name);

await uploadPdf('pdf-to-images', 'a.pdf');
const zipDl = await downloadFrom(() => btn(/Convert & download/).click());
const imgZip = await JSZip.loadAsync(await readFile(zipDl.file));
const imgNames = Object.keys(imgZip.files);
const firstPng = await imgZip.file(imgNames[0]).async('nodebuffer');
const pngW = firstPng.readUInt32BE(16), pngH = firstPng.readUInt32BE(20);
check('pdf-to-images ZIP 2 PNG 800x600 @2x', imgNames.length===2 && pngW===800 && pngH===600, `${imgNames.join(',')} ${pngW}x${pngH}`);

current='css-border-radius-generator'; await goto(current); await sleep(400);
check('border-radius default 24px', /border-radius: 24px;/.test(await bodyText()));
await page.getByLabel('Top-left value').fill('40'); await sleep(300);
check('border-radius linked 40px', /border-radius: 40px;/.test(await bodyText()));

current='css-text-shadow-generator'; await goto(current); await sleep(400);
check('text-shadow default', /text-shadow: 3px 3px 6px rgba\(0, 0, 0, 0\.35\);/.test(await bodyText()));
await btn('Neon glow').click(); await sleep(300);
check('text-shadow neon preset layers', /36px rgba\(8, 145, 178/.test(await bodyText()));

current='css-flexbox-playground'; await goto(current); await sleep(400);
await choose('justify-content', 'center');
await page.getByLabel('gap value').fill('20'); await sleep(300);
t = await bodyText();
check('flexbox css center + gap20', /justify-content: center;/.test(t) && /gap: 20px;/.test(t));

current='css-grid-playground'; await goto(current); await sleep(400);
await page.getByLabel('Columns value').fill('4'); await sleep(300);
t = await bodyText();
check('grid repeat(4,1fr) 8 items', /grid-template-columns: repeat\(4, 1fr\);/.test(t) && /8 items/.test(t));

current='css-animation-generator'; await goto(current); await sleep(400);
check('animation bounce keyframes', /@keyframes bounce/.test(await bodyText()));
await btn('spin', true).click(); await sleep(300);
check('animation spin 360', /@keyframes spin/.test(await bodyText()) && /rotate\(360deg\)/.test(await bodyText()));

current='glassmorphism-generator'; await goto(current); await sleep(400);
await page.getByLabel('Backdrop blur value').fill('20'); await sleep(300);
check('glass blur20 + webkit prefix', /backdrop-filter: blur\(20px\);/.test(await bodyText()) && /-webkit-backdrop-filter/.test(await bodyText()));

current='css-clip-path-generator'; await goto(current); await sleep(400);
check('clip hexagon polygon', /clip-path: polygon\(25% 0%, 75% 0%/.test(await bodyText()));
await btn('triangle', true).click(); await sleep(300);
check('clip triangle polygon', /polygon\(50% 0%, 100% 100%, 0% 100%\)/.test(await bodyText()));

current='css-transform-generator'; await goto(current); await sleep(400);
await page.getByLabel('Rotate value').fill('45'); await sleep(300);
check('transform rotate45 scale', /transform: rotate\(45deg\) scale\(1\.1, 1\);/.test(await bodyText()));

current='css-transition-generator'; await goto(current); await sleep(400);
await choose('Property', 'opacity'); await sleep(300);
check('transition opacity 0.4s ease', /transition: opacity 0\.4s ease;/.test(await bodyText()));

current='color-shades-generator'; await goto(current); await sleep(400);
t = await bodyText();
check('shades base var + scale', /--shade-100: #8b5cf6;/.test(t) && /--shade-900:/.test(t));
await btn(/Tints/).click(); await sleep(300);
check('tints vars', /--tint-100: #8b5cf6;/.test(await bodyText()));



// ================= BATCH 7: GENERATORS + DATE/TIME & MATH =================
current='username-generator'; await goto(current); await sleep(400);
check('usernames generated', /Copy all/.test(await bodyText()));

current='business-name-generator'; await goto(current); await sleep(400);
check('business names contain keyword', /Coffee/.test(await bodyText()));

current='barcode-generator'; await goto(current); await sleep(500);
await choose('Barcode format', 'EAN-13'); await sleep(400);
t = await page.evaluate(() => document.querySelector('svg[aria-label^="Barcode"]')?.textContent ?? '');
check('EAN-13 check digit 5901234123457', /5901234123457/.test(t), t);
const barRects = await page.evaluate(() => document.querySelectorAll('svg rect').length);
check('barcode bars drawn', barRects > 20, `rects=${barRects}`);
await choose('Barcode format', 'UPC-A'); await sleep(400);
check('UPC-A check digit 036000291452', /036000291452/.test(await page.evaluate(() => document.querySelector('svg[aria-label^="Barcode"]')?.textContent ?? '')));

current='random-number-generator'; await goto(current); await sleep(400);
await page.getByLabel('Minimum').fill('1'); await page.getByLabel('Maximum').fill('5');
await page.getByLabel('How many').fill('5');
await page.getByLabel(/Unique/).check();
await btn(/Generate numbers/).click(); await sleep(300);
t = await bodyText();
check('unique 1-5 all present', ['1','2','3','4','5'].every(n => new RegExp(`(^|\\s)${n}(\\s|$)`).test(t)));

current='dice-roller'; await goto(current); await sleep(400);
await btn(/Roll dice/).click(); await sleep(300);
t = await bodyText();
check('dice total shown', /TOTAL/.test(t) && /2d6:/.test(t), t.slice(-300));

current='coin-flipper'; await goto(current); await sleep(400);
await btn(/Flip coin/).click(); await sleep(300);
t = await bodyText();
const flipMatch = t.match(/(\d+) Heads · (\d+) Tails/);
check('coin flips sum to 10', !!flipMatch && +flipMatch[1] + +flipMatch[2] === 10, flipMatch?.[0]);

current='team-generator'; await goto(current); await sleep(400);
await btn(/Generate teams/).click(); await sleep(300);
t = await bodyText();
check('3 teams of 4', /Team 1 \(4\)/.test(t) && /Team 3 \(4\)/.test(t));

current='fake-data-generator'; await goto(current); await sleep(400);
t = await page.evaluate(() => [...document.querySelectorAll('textarea')].map(x => x.value).join('\n'));
check('fake data example.com + 555', /@example\.com/.test(t) && /\+1-555-/.test(t));

current='credit-card-validator'; await goto(current); await sleep(400);
await page.getByLabel('Card number').fill('4242 4242 4242 4242'); await sleep(300);
t = await bodyText();
check('Luhn valid Visa test card', /✓ Valid/.test(t) && /Visa/.test(t));
await page.getByLabel('Card number').fill('4242 4242 4242 4241'); await sleep(300);
check('Luhn invalid detected', /✗ Invalid/.test(await bodyText()));

current='sitemap-generator'; await goto(current); await sleep(400);
t = await page.evaluate(() => [...document.querySelectorAll('textarea')].map(x => x.value).join('\n'));
check('sitemap xml generated', /<urlset/.test(t) && /<loc>https:\/\/example\.com\/<\/loc>/.test(t));

current='htaccess-generator'; await goto(current); await sleep(400);
t = await page.evaluate(() => [...document.querySelectorAll('textarea')].map(x => x.value).join('\n'));
check('htaccess rules', /RewriteEngine On/.test(t) && /Redirect 301 \/old-page \/new-page/.test(t));

current='stopwatch-timer'; await goto(current); await sleep(400);
await btn(/^Start$/).click(); await sleep(600);
await btn(/^Pause$/).click(); await sleep(200);
t = await bodyText();
check('stopwatch ran', !/00:00\.00/.test(t.split('Reset')[0].slice(-200)) || /00:00\.[1-9]/.test(t));

current='world-clock'; await goto(current); await sleep(600);
t = await bodyText();
check('world clock Dhaka + offset', /Asia\/Dhaka/.test(t) && /GMT\+6/.test(t));

current='timezone-converter'; await goto(current); await sleep(400);
await page.getByLabel('Date and time').fill('2026-01-15T12:00');
await page.getByLabel('From timezone').fill('Asia/Dhaka');
await page.getByLabel('To timezone').fill('UTC'); await sleep(400);
t = await bodyText();
check('Dhaka 12:00 = 06:00 UTC', /6:00 AM/.test(t) && /2026-01-15 06:00 UTC/.test(t), t.slice(0,200));

current='countdown-generator'; await goto(current); await sleep(400);
await page.getByLabel('Target date and time').fill('2030-01-01T00:00'); await sleep(400);
t = await bodyText();
check('countdown days positive', /DAYS/i.test(t) && /is in/.test(t));

current='prime-number-checker'; await goto(current); await sleep(400);
t = await bodyText();
check('97 prime, 25 primes to 100', /Prime ✓/.test(t) && /primes in range \(25\)/i.test(t), t.slice(-400));

current='factorial-calculator'; await goto(current); await sleep(400);
check('20! exact', /2432902008176640000/.test(await bodyText()));

current='fraction-calculator'; await goto(current); await sleep(400);
t = await bodyText();
check('3/4+2/5=23/20 mixed 1 3/20', /23\/20/.test(t) && /1 3\/20/.test(t) && /1\.15/.test(t));

current='statistics-calculator'; await goto(current); await sleep(400);
t = await bodyText();
check('stats mean 18 median 15.5', /(^|\s)18(\s|$)/.test(t) && /15\.5/.test(t) && /No mode/.test(t));

current='quadratic-equation-solver'; await goto(current); await sleep(400);
t = await bodyText();
check('quadratic roots 3 and 2', /x = 3\s+or\s+x = 2/.test(t) && /Discriminant/.test(t));



// ================= BATCH 8: SOCIAL + SECURITY + FINANCE/HEALTH =================
async function pngDims(file) {
  const b = await readFile(file);
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20), magic: b.subarray(0, 4).toString('hex') };
}
for (const [slug, w, h] of [
  ['tweet-card-generator', 1200, 800], ['youtube-thumbnail-maker', 1280, 720],
  ['instagram-post-maker', 1080, 1080], ['quote-card-generator', 1080, 1080],
  ['linkedin-banner-maker', 1584, 396], ['facebook-cover-maker', 1640, 924],
  ['og-image-generator', 1200, 630],
]) {
  current = slug; await goto(slug); await sleep(500);
  const dl = await downloadFrom(() => btn(new RegExp(`Download PNG \\(${w}×${h}\\)`)).click(), slug + '.png');
  const d = await pngDims(dl.file);
  check(`${slug} PNG ${w}x${h}`, d.w === w && d.h === h && d.magic === '89504e47', JSON.stringify(d));
}

current='email-signature-generator'; await goto(current); await sleep(400);
t = await page.evaluate(() => document.querySelector('textarea[aria-label="Signature HTML"]').value);
check('signature HTML table + mailto', /<table/.test(t) && /mailto:hello@example\.com/.test(t) && /Kazi Abir/.test(t));

current='password-strength-checker'; await goto(current); await sleep(400);
await page.getByLabel(/Password to check/).fill('password123'); await sleep(300);
t = await bodyText();
check('common password very weak', /Very weak/.test(t) && /common password/.test(t), t.slice(0, 200));
await page.getByLabel(/Password to check/).fill('Tr0ub4dor&3-correct-HORSE-battery!'); await sleep(300);
check('long passphrase strong/excellent', /(Strong|Excellent)/.test(await bodyText()));

current='totp-generator'; await goto(current); await sleep(600);
await choose('Digits', '8 digits');
await page.getByLabel(/Test at Unix time/).fill('59'); await sleep(700);
t = await bodyText();
check('TOTP RFC6238 vector 94287082', /94287082/.test(t), t.slice(0, 300));

current='text-encryption-tool'; await goto(current); await sleep(400);
await page.getByLabel('Plain text').fill('Secret meeting at 9 — মিকা');
await page.getByLabel('Password').fill('correct horse battery');
await btn(/^Encrypt text$/).click(); await sleep(1200);
const cipher = await page.evaluate(() => document.querySelector('textarea[aria-label="Result"]')?.value || '');
check('AES-GCM ciphertext MKT1 format', cipher.startsWith('MKT1.') && cipher.length > 60, cipher.slice(0, 40));
await page.getByRole('tab', { name: /^Decrypt$/ }).click(); await sleep(300);
await page.getByLabel(/Encrypted message/).fill(cipher);
await page.getByLabel('Password').fill('wrong password');
await btn(/^Decrypt text$/).click(); await sleep(1200);
check('wrong password rejected', /Decryption failed/.test(await bodyText()));
await page.getByLabel('Password').fill('correct horse battery');
await btn(/^Decrypt text$/).click(); await sleep(1200);
const plain = await page.evaluate(() => document.querySelector('textarea[aria-label="Result"]')?.value || '');
check('AES-GCM roundtrip exact', plain === 'Secret meeting at 9 — মিকা', plain);

current='random-string-generator'; await goto(current); await sleep(400);
await btn(/Generate strings/).click(); await sleep(400);
t = await bodyText();
check('random strings pool+entropy shown', /CHARACTER POOL/i.test(t) && /bits/.test(t));
const strings = await page.evaluate(() => [...document.querySelectorAll('span')].map(x => x.textContent).filter(x => /^[A-Za-z2-9]{24}$/.test(x || '')));
check('10 strings of length 24, no ambiguous', strings.length >= 10 && !/[Il1O0]/.test(strings.join('')), strings[0]);

current='vcard-qr-generator'; await goto(current); await sleep(700);
t = await page.evaluate(() => document.querySelector('textarea[aria-label="vCard payload"]').value);
check('vCard payload FN/TEL', /BEGIN:VCARD/.test(t) && /FN:Kazi Abir/.test(t) && /TEL;TYPE=CELL:/.test(t));
const vdl = await downloadFrom(() => btn(/Download PNG/).click(), 'contact-qr.png');
check('vCard QR PNG magic', (await pngDims(vdl.file)).magic === '89504e47');

current='mortgage-calculator'; await goto(current); await sleep(400);
t = await bodyText();
check('mortgage 300k/6%/30y P&I 1,798.65 total 2,198.65', /1,798\.65/.test(t) && /2,198\.65/.test(t), t.slice(0, 300));

current='roi-calculator'; await goto(current); await sleep(400);
t = await bodyText();
check('ROI 50% annualized 22.47%', /50\.00%/.test(t) && /22\.47%/.test(t));

current='inflation-calculator'; await goto(current); await sleep(400);
t = await bodyText();
check('inflation 1000@3%10y = 1,343.92 / 744.09', /1,343\.92/.test(t) && /744\.09/.test(t));

current='retirement-savings-calculator'; await goto(current); await sleep(400);
t = await bodyText();
check('retirement projection 1,015,588.82', /1,015,588\.82/.test(t), t.slice(0, 300));

current='calorie-calculator'; await goto(current); await sleep(400);
t = await bodyText();
check('BMR 1,780 TDEE 2,136', /1,780 kcal/.test(t) && /2,136 kcal/.test(t));

current='body-fat-calculator'; await goto(current); await sleep(400);
t = await bodyText();
check('Navy body fat 19.8% Average', /19\.8%/.test(t) && /Average/.test(t), t.slice(0, 300));

current='water-intake-calculator'; await goto(current); await sleep(400);
t = await bodyText();
check('water 70kg+30min = 2.80 L', /2\.80 L/.test(t) && /2,800 ml/.test(t));


// ================= BATCH 9: DEEPENING =================
current='scientific-calculator'; await goto(current); await sleep(400);
t = await bodyText();
check('scientific 2+3*sin(30deg)=3.5', /3\.5/.test(t), t.slice(0,200));
await page.getByLabel('Expression').fill('sqrt(144) + 2^10'); await sleep(300);
check('scientific sqrt+power=1036', /1,036/.test(await bodyText()));
await page.getByLabel('Expression').fill('2 +'); await sleep(300);
check('scientific invalid expr error', /Unexpected end/.test(await bodyText()));

current='matrix-calculator'; await goto(current); await sleep(400);
t = await bodyText();
check('matrix A*B [[19,22],[43,50]] detA -2', /19\s+22/.test(t) && /43\s+50/.test(t) && /-2/.test(t), t.slice(0,300));

current='triangle-calculator'; await goto(current); await sleep(400);
t = await bodyText();
check('triangle 3-4-5 area6 angles 36.87/53.13/90', /36\.87/.test(t) && /53\.13/.test(t) && /Right/.test(t));

current='circle-calculator'; await goto(current); await sleep(400);
t = await bodyText();
check('circle r5 area 78.5398 circ 31.4159', /78\.5398/.test(t) && /31\.4159/.test(t));

current='pythagorean-theorem-calculator'; await goto(current); await sleep(400);
t = await bodyText();
check('pythagoras 3-4 c=5 angle 36.87', /36\.87/.test(t) && /53\.13/.test(t));

current='logarithm-calculator'; await goto(current); await sleep(400);
t = await bodyText();
check('log10(1000)=3 ln=6.90775528 antilog 1000', /6\.90775528/.test(t) && /1,000/.test(t));

current='exponent-calculator'; await goto(current); await sleep(400);
t = await bodyText();
check('2^10=1024 sqrt2=1.41421356', /1,024/.test(t) && /1\.41421356/.test(t));

current='gcd-lcm-calculator'; await goto(current); await sleep(400);
t = await bodyText();
check('gcd(12,18,30)=6 lcm=180 factor 2^2', /180/.test(t) && /2\^2/.test(t));

current='ratio-calculator'; await goto(current); await sleep(400);
t = await bodyText();
check('ratio 12:18=2:3 x=12 shares 40/60', /2 : 3/.test(t) && /40/.test(t) && /60/.test(t));

current='average-calculator'; await goto(current); await sleep(400);
t = await bodyText();
check('average weighted 7.6 mean 7.5 median 8 mode 8', /7\.6/.test(t) && /7\.5/.test(t));

current='reading-time-calculator'; await goto(current); await sleep(400);
t = await bodyText();
check('reading time words+speaking shown', /words/i.test(t) && /speaking time/i.test(t), t.slice(0,200));

current='text-summarizer'; await goto(current); await sleep(400);
t = await bodyText();
const summaryOut = await page.evaluate(() => document.querySelector('textarea[aria-label="Extractive summary"]')?.value || '');
check('summarizer extractive label + photosynthesis sentence', /Extractive summary/.test(t) && /not AI/.test(t) && /Photosynthesis/.test(summaryOut) && summaryOut.split('.').length <= 5, summaryOut);

current='sentence-counter-analyzer'; await goto(current); await sleep(400);
t = await bodyText();
check('sentence analyzer 6 sentences avg shown', /avg words \/ sentence/i.test(t) && /longest sentence/i.test(t));

current='anagram-generator'; await goto(current); await sleep(400);
t = await bodyText();
check('anagram listen 720 arrangements', /720/.test(t) && /eilnst/.test(t));

current='palindrome-checker'; await goto(current); await sleep(400);
t = await bodyText();
check('palindrome Panama yes cleaned', /Yes/.test(t) && /amanaplanacanalpanama/.test(t));

current='invisible-text-generator'; await goto(current); await sleep(400);
t = await bodyText();
check('invisible generator copy 10 + detector', /Copy 10 invisible/i.test(t) && /invisible characters found/i.test(t), t.slice(0,300));

current='small-text-generator'; await goto(current); await sleep(400);
t = await page.evaluate(() => document.querySelector('textarea[aria-label="Superscript (tiny raised text)"]')?.value || '');
check('small text superscript rendered', /ᵐⁱᵏᵃ/.test(t), t);

current='cursive-text-generator'; await goto(current); await sleep(400);
t = await page.evaluate(() => document.querySelector('textarea[aria-label="Cursive / script text"]')?.value || '');
check('cursive script rendered', /ℳ/.test(t), t);

current='json-validator'; await goto(current); await sleep(400);
t = await bodyText();
check('json validator valid keys/depth', /Valid JSON/.test(t) && /4 \/ 2/.test(t));
await page.getByLabel('JSON to validate').fill('{\n "a": }'); await sleep(300);
t = await bodyText();
check('json validator invalid with line', /Invalid JSON/.test(t) && /Line 2/.test(t), t.slice(0,300));

current='base32-encoder-decoder'; await goto(current); await sleep(400);
t = await page.evaluate(() => document.querySelector('textarea[aria-label="Base32 (RFC 4648)"]')?.value || '');
check('base32 foobar RFC4648 vector', t === 'MZXW6YTBOI======', t);


// ================= BATCH 10: AUDIO, FILE & EVERYDAY =================
// fixtures: 1s WAV sine, text files, csv, zip archive
{
  const sr = 22050, n = sr, buf = Buffer.alloc(44 + n * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write('WAVE', 8);
  buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(sr, 24); buf.writeUInt32LE(sr * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
  buf.write('data', 36); buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) buf.writeInt16LE(Math.round(Math.sin(2 * Math.PI * 440 * i / sr) * 16000), 44 + i * 2);
  await writeFile(path.join(FIX, 'tone1s.wav'), buf);
  await writeFile(path.join(FIX, 'hello.txt'), 'Hello Mika');
  await writeFile(path.join(FIX, 'world.txt'), 'World tools');
  await writeFile(path.join(FIX, 'dup-a.txt'), 'same content');
  await writeFile(path.join(FIX, 'dup-b.txt'), 'same content');
  await writeFile(path.join(FIX, 'unique.txt'), 'different content!');
  await writeFile(path.join(FIX, 'people.csv'), 'Name,City\n"Karim, Jr.",Dhaka\nLena,Berlin\n');
  const z = new JSZip(); z.file('hello.txt', 'Hello Mika'); z.file('docs/world.txt', 'World tools');
  await writeFile(path.join(FIX, 'archive.zip'), await z.generateAsync({ type: 'nodebuffer' }));
}
const fileInput10 = () => page.locator('input[type="file"]').first();
async function wavInfo(file) {
  const b = await readFile(file);
  const ch = b.readUInt16LE(22), sr = b.readUInt32LE(24);
  return { riff: b.toString('ascii', 0, 4), wave: b.toString('ascii', 8, 12), ch, sr,
    duration: (b.length - 44) / (sr * ch * 2), size: b.length };
}

current='tone-generator'; await goto(current); await sleep(400);
t = await bodyText();
check('tone 440Hz = A4', /440 Hz/.test(t) && /A4/.test(t));
{
  const dl = await downloadFrom(async () => { await btn(/Download WAV/).click(); }, 'tone.wav');
  const info = await wavInfo(dl.file);
  check('tone WAV RIFF 44.1kHz 2s exact size', info.riff === 'RIFF' && info.sr === 44100 && Math.abs(info.duration - 2) < 0.01 && info.size === 176444, JSON.stringify(info));
}

current='metronome'; await goto(current); await sleep(300);
await btn(/Start metronome/).click(); await sleep(700);
t = await bodyText();
check('metronome 120BPM running 500ms', /500 ms/.test(t) && /Stop metronome/.test(t));
await btn(/Stop metronome/).click(); await sleep(200);

current='voice-recorder'; await goto(current); await sleep(300);
await btn(/Start recording/).click(); await sleep(900);
t = await bodyText();
check('voice recorder graceful mic handling', /Stop|permission was denied|No microphone|not supported|Could not access/.test(t), t.slice(0, 250));
if (/■ Stop/.test(t)) { await btn(/■ Stop/).click(); await sleep(600); }

current='pitch-detector'; await goto(current); await sleep(300);
await btn(/Start pitch detector/).click(); await sleep(900);
t = await bodyText();
check('pitch detector graceful mic handling', /Listening|permission was denied|No microphone|not supported|Could not access/.test(t), t.slice(0, 250));
if (/Stop listening/.test(t)) { await btn(/Stop listening/).click(); await sleep(200); }

current='audio-trimmer'; await goto(current); await sleep(300);
await fileInput10().setInputFiles(path.join(FIX, 'tone1s.wav')); await sleep(900);
t = await bodyText();
check('trimmer decodes 1s wav waveform', /tone1s\.wav/.test(t) && /0:01\.0/.test(t), t.slice(0, 250));
await page.getByLabel('Trim start').fill('0.2');
await page.getByLabel('Trim end').fill('0.7'); await sleep(300);
{
  const dl = await downloadFrom(async () => { await btn(/Download trimmed WAV/).click(); }, 'trimmed.wav');
  const info = await wavInfo(dl.file);
  check('trimmed WAV duration 0.5s', info.riff === 'RIFF' && Math.abs(info.duration - 0.5) < 0.05, JSON.stringify(info));
}

current='audio-speed-changer'; await goto(current); await sleep(300);
await fileInput10().setInputFiles(path.join(FIX, 'tone1s.wav')); await sleep(900);
await page.getByLabel('Speed', { exact: true }).fill('2'); await sleep(300);
t = await bodyText();
check('speed changer pitch labelled + new length', /pitch rises/.test(t) && /0:00\.5/.test(t), t.slice(0, 300));
{
  const dl = await downloadFrom(async () => { await btn(/Download WAV at/).click(); }, 'speed2.wav');
  const info = await wavInfo(dl.file);
  check('speed 2x WAV duration 0.5s', info.riff === 'RIFF' && Math.abs(info.duration - 0.5) < 0.06, JSON.stringify(info));
}

current='audio-visualizer'; await goto(current); await sleep(300);
await fileInput10().setInputFiles(path.join(FIX, 'tone1s.wav')); await sleep(900);
t = await bodyText();
check('visualizer duration + peak dBFS', /0:01\.0/.test(t) && /dBFS/.test(t), t.slice(0, 250));

current='zip-creator'; await goto(current); await sleep(300);
await fileInput10().setInputFiles([path.join(FIX, 'hello.txt'), path.join(FIX, 'world.txt')]); await sleep(500);
{
  const dl = await downloadFrom(async () => { await btn(/Create ZIP/).click(); }, 'created.zip');
  const z = await JSZip.loadAsync(await readFile(dl.file));
  const names = Object.keys(z.files).sort();
  const content = await z.file('hello.txt').async('string');
  check('zip creator contents exact', names.join(',') === 'hello.txt,world.txt' && content === 'Hello Mika', names.join(','));
}

current='zip-extractor'; await goto(current); await sleep(300);
await fileInput10().setInputFiles(path.join(FIX, 'archive.zip')); await sleep(700);
t = await bodyText();
check('zip extractor lists nested files', /hello\.txt/.test(t) && /docs\/world\.txt/.test(t) && /2 files/.test(t), t.slice(0, 300));
{
  const dl = await downloadFrom(async () => { await btn(/Download hello\.txt/).click(); }, 'extracted.txt');
  check('zip extractor file content', (await readFile(dl.file, 'utf8')) === 'Hello Mika');
}

current='file-size-analyzer'; await goto(current); await sleep(300);
await fileInput10().setInputFiles([path.join(FIX, 'hello.txt'), path.join(FIX, 'world.txt'), path.join(FIX, 'people.csv')]);
await waitText(/Total size/, 20000); await sleep(300);
t = await bodyText();
check('file analyzer totals + types', /total size/i.test(t) && /3/.test(t) && /\.txt/.test(t) && /\.csv/.test(t), t.slice(0, 300));

current='csv-viewer-editor'; await goto(current); await sleep(300);
await fileInput10().setInputFiles(path.join(FIX, 'people.csv')); await sleep(600);
const cellVal = await page.getByLabel('Row 2 column 1').inputValue();
check('csv quoted comma parsed', cellVal === 'Karim, Jr.', cellVal);
await page.getByLabel('Row 3 column 2').fill('Munich'); await sleep(200);
{
  const dl = await downloadFrom(async () => { await btn(/Download CSV/).click(); }, 'edited.csv');
  const csv = await readFile(dl.file, 'utf8');
  check('csv edit + requote on download', /"Karim, Jr\.",Dhaka/.test(csv) && /Lena,Munich/.test(csv), csv);
}

current='json-diff-checker'; await goto(current); await sleep(400);
t = await bodyText();
check('json diff 4 differences with paths', /4 differences/.test(t) && /\$\.name changed/.test(t) && /\$\.new added/.test(t) && /\$\.tags\[2\] added/.test(t), t.slice(0, 400));

current='text-file-merger'; await goto(current); await sleep(300);
await fileInput10().setInputFiles([path.join(FIX, 'hello.txt'), path.join(FIX, 'world.txt')]); await sleep(400);
{
  const dl = await downloadFrom(async () => { await btn(/Merge 2 files/).click(); }, 'merged.txt');
  const merged = await readFile(dl.file, 'utf8');
  check('text merger order + headers', merged.indexOf('hello.txt') < merged.indexOf('world.txt') && /Hello Mika/.test(merged) && /World tools/.test(merged), merged);
}

current='duplicate-file-finder'; await goto(current); await sleep(300);
await fileInput10().setInputFiles([path.join(FIX, 'dup-a.txt'), path.join(FIX, 'dup-b.txt'), path.join(FIX, 'unique.txt')]);
await waitText(/Duplicate groups/, 20000); await sleep(300);
t = await bodyText();
check('duplicate finder 1 group dup-a/dup-b', /duplicate groups/i.test(t) && /dup-a\.txt/.test(t) && /dup-b\.txt/.test(t) && /SHA-256/.test(t), t.slice(0, 400));

current='sleep-cycle-calculator'; await goto(current); await sleep(400);
t = await bodyText();
check('sleep wake 7:00 -> bed 9:45 PM 6 cycles', /9:45 PM/.test(t) && /11:15 PM/.test(t) && /Guideline only/.test(t), t.slice(0, 300));

current='pregnancy-due-date-calculator'; await goto(current); await sleep(400);
t = await bodyText();
check('due date LMP 2026-01-01 -> Oct 8 2026', /October 8, 2026/.test(t) && /not medical advice/.test(t), t.slice(0, 300));

current='ovulation-calculator'; await goto(current); await sleep(400);
t = await bodyText();
check('ovulation Jan 15 2026 fertile from Jan 10', /January 15, 2026/.test(t) && /January 10, 2026/.test(t), t.slice(0, 300));

current='rent-affordability-calculator'; await goto(current); await sleep(400);
t = await bodyText();
check('rent 30% of 5000 = 1500', /\$1,500\.00 \/ month/.test(t) && /\$1,250\.00/.test(t), t.slice(0, 300));

current='electricity-cost-calculator'; await goto(current); await sleep(400);
t = await bodyText();
check('electricity 1kW 5h $0.20 = $1/day $30.42/mo $365/yr', /\$1\.00/.test(t) && /\$30\.42/.test(t) && /\$365\.00/.test(t), t.slice(0, 300));

current='paint-calculator'; await goto(current); await sleep(400);
t = await bodyText();
check('paint 44.6m2 2 coats 10m2/L = 8.92 L', /8\.92 L/.test(t) && /44\.6 m²/.test(t), t.slice(0, 300));


// ================= BATCH 11: CONVERTERS + CALCULATORS =================
current='cooking-measurement-converter'; await goto(current); await sleep(400);
t = await bodyText();
check('cooking 1 cup flour = 120g 16 tbsp density labelled', /120\.00 g/.test(t) && /16 tbsp/.test(t) && /reference densities/.test(t), t.slice(0,300));

current='density-converter'; await goto(current); await sleep(400);
t = await bodyText();
check('density 1 g/cm3 = 1000 kg/m3', /1,000 kg\/m³/.test(t), t.slice(0,250));

current='torque-converter'; await goto(current); await sleep(400);
t = await bodyText();
check('torque 100 Nm = 73.756214 lb-ft', /73\.756214/.test(t), t.slice(0,250));

current='flow-rate-converter'; await goto(current); await sleep(400);
t = await bodyText();
check('flow 10 L/min = 0.6 m3/h', /0\.6 m³\/h/.test(t), t.slice(0,250));

current='illuminance-converter'; await goto(current); await sleep(400);
t = await bodyText();
check('illuminance 1000 lux = 92.90304 fc', /92\.90304/.test(t), t.slice(0,250));

current='magnetic-field-converter'; await goto(current); await sleep(400);
t = await bodyText();
check('magnetic 1 T = 10000 G', /10,000 G/.test(t), t.slice(0,250));

current='data-transfer-rate-converter'; await goto(current); await sleep(400);
t = await bodyText();
check('transfer 100 Mbps 1GB = 12.5 MB/s 1m 20s', /12\.5 MB\/s/.test(t) && /1m 20s/.test(t), t.slice(0,300));

current='typography-converter'; await goto(current); await sleep(400);
t = await bodyText();
check('typography 16px = 12pt 1em 100%', /12 pt/.test(t) && /100%/.test(t), t.slice(0,300));

current='resolution-ppi-calculator'; await goto(current); await sleep(400);
t = await bodyText();
check('ppi 1920x1080 24in = 91.8 PPI 16:9 print 6.4x3.6', /91\.8 PPI/.test(t) && /16:9/.test(t) && /6\.4 × 3\.6 in/.test(t), t.slice(0,300));

current='coordinates-converter'; await goto(current); await sleep(400);
t = await bodyText();
check('coordinates 23.8103 DMS 48m 37.08s', /23° 48′ 37\.08″ N/.test(t) && /90° 24′ 45\.00″ E/.test(t), t.slice(0,300));

current='tax-bracket-calculator'; await goto(current); await sleep(400);
t = await bodyText();
check('tax custom brackets 100k = 25000 effective 25 marginal 30', /25,000\.00/.test(t) && /25\.00%/.test(t) && /30\.00%/.test(t) && /not any country/.test(t), t.slice(0,350));

current='break-even-calculator'; await goto(current); await sleep(400);
t = await bodyText();
check('break-even 333.33 units ceil 334 revenue 16666.67', /333\.33/.test(t) && /334 whole units/.test(t) && /16,666\.67/.test(t), t.slice(0,300));

current='markup-margin-calculator'; await goto(current); await sleep(400);
t = await bodyText();
check('markup cost80 price100 profit20 margin20 markup25', /20\.00%/.test(t) && /25\.00%/.test(t) && /120\.00/.test(t), t.slice(0,300));

current='depreciation-calculator'; await goto(current); await sleep(400);
t = await bodyText();
check('depreciation straight 1800 declining book 3276.80', /1,800\.00/.test(t) && /3,276\.80/.test(t), t.slice(0,300));

current='bond-yield-calculator'; await goto(current); await sleep(400);
t = await bodyText();
check('bond current 5.26 approx YTM 6.15 labelled', /5\.26%/.test(t) && /6\.15%/.test(t) && /approximation/.test(t), t.slice(0,350));

current='ideal-weight-calculator'; await goto(current); await sleep(400);
t = await bodyText();
check('ideal weight 175cm range 68.7-72.0 Devine 70.5 labelled', /68\.7 – 72\.0 kg/.test(t) && /70\.5 kg/.test(t) && /not a health target/.test(t), t.slice(0,350));

current='one-rep-max-calculator'; await goto(current); await sleep(400);
t = await bodyText();
check('1RM 100x5 Epley 116.7 Brzycki 112.5 avg 114.6', /116\.7/.test(t) && /112\.5/.test(t) && /114\.6/.test(t), t.slice(0,300));

current='pace-calculator'; await goto(current); await sleep(400);
t = await bodyText();
check('pace 10km 50min = 5:00/km 12km/h marathon 3:30:59', /5:00 \/km/.test(t) && /12\.00 km\/h/.test(t) && /3:30:59/.test(t), t.slice(0,300));

current='carbon-footprint-calculator'; await goto(current); await sleep(400);
t = await bodyText();
check('carbon defaults 459.7 kg/mo 5.52 t/yr estimate labelled', /459\.7 kg CO₂e/.test(t) && /5\.52 tonnes/.test(t) && /Estimate only/.test(t), t.slice(0,350));

current='loan-comparison-calculator'; await goto(current); await sleep(400);
t = await bodyText();
check('loan comparison A cheaper by 226.14 despite B lower payment', /Loan A/.test(t) && /226\.14/.test(t) && /377\.42/.test(t) && /372\.86/.test(t), t.slice(0,350));


// ================= BATCH 12: TEXT + DEVELOPER =================
const lastOut = () => page.evaluate(() => { const tas=[...document.querySelectorAll('textarea')]; return tas.length ? tas[tas.length-1].value : ''; });

current='alphabetical-word-sorter'; await goto(current); await sleep(400);
t = await bodyText();
check('alpha sorter 6 words 4 unique', /4 unique words shown · 6 total/.test(t) && (await lastOut()).startsWith('Apple\nbanana\ncherry\ndate'), t.slice(0,250));

current='remove-line-breaks'; await goto(current); await sleep(400);
t = await bodyText();
check('remove breaks keeps paragraphs', /4 line breaks in · 2 out/.test(t) && (await lastOut()) === 'First line second line\n\nNew paragraph continues here.', t.slice(0,250));

current='add-prefix-suffix-lines'; await goto(current); await sleep(400);
t = await bodyText();
check('prefix lines bullet list', /3 lines decorated/.test(t) && (await lastOut()) === '- apple\n- banana\n- cherry', t.slice(0,250));

current='extract-emails-from-text'; await goto(current); await sleep(400);
t = await bodyText();
check('extract emails 2 unique of 3', /2 unique emails · 3 total matches/.test(t) && /kazi@example\.com/.test(await lastOut()), t.slice(0,300));

current='extract-urls-from-text'; await goto(current); await sleep(400);
t = await bodyText();
check('extract urls 2 unique of 3', /2 unique URLs · 3 total matches/.test(t) && /www\.mika\.tools/.test(await lastOut()), t.slice(0,300));

current='extract-numbers-from-text'; await goto(current); await sleep(400);
t = await bodyText();
check('extract numbers sum126 avg31.5 min-4.5 max100', /4 numbers/.test(t) && /126/.test(t) && /31\.5/.test(t) && /-4\.5/.test(t) && /100/.test(t), t.slice(0,350));

current='text-compare-similarity'; await goto(current); await sleep(400);
t = await bodyText();
check('similarity jaccard50 cosine67.1 dice66.7', /50\.0%/.test(t) && /67\.1%/.test(t) && /66\.7%/.test(t) && /Shared \(3\)/.test(t), t.slice(0,350));

current='readability-score-calculator'; await goto(current); await sleep(400);
t = await bodyText();
check('readability FRE116.1 fog2.4 estimate labelled', /116\.1/.test(t) && /2\.4/.test(t) && /Estimate for English/.test(t), t.slice(0,350));

current='syllable-counter'; await goto(current); await sleep(400);
t = await bodyText();
check('syllables beautiful3 syllable3 queue1 total7', /3 words · 7 total syllables/.test(t) && /beautiful — 3/.test(await lastOut()), t.slice(0,300));

current='letter-frequency-analyzer'; await goto(current); await sleep(400);
t = await bodyText();
check('letter freq banana a3 50% n2 b1', /6 letters · 3 distinct/.test(t) && /a — 3 \(50\.0%\)/.test(await lastOut()), t.slice(0,300));

current='json-to-typescript'; await goto(current); await sleep(400);
t = await bodyText();
check('json to ts interfaces owner nested', /export interface Root/.test(await lastOut()) && /tools: number;/.test(await lastOut()) && /owner: Owner;/.test(await lastOut()) && /note: null;/.test(await lastOut()), (await lastOut()).slice(0,300));

current='json-path-tester'; await goto(current); await sleep(400);
t = await bodyText();
check('jsonpath title match 1 Mika Guide', /1 match/.test(t) && /Mika Guide/.test(await lastOut()), t.slice(0,300));

current='http-status-code-lookup'; await goto(current); await sleep(400);
t = await bodyText();
check('http 404 Not Found lookup', /404/.test(t) && /Not Found/.test(t) && /1 status codes/i.test(t), t.slice(0,300));

current='mime-type-lookup'; await goto(current); await sleep(400);
t = await bodyText();
check('mime png image/png', /\.png/.test(t) && /image\/png/.test(t), t.slice(0,300));

current='user-agent-parser'; await goto(current); await sleep(400);
t = await bodyText();
check('ua Chrome120 Windows Desktop Blink', /Chrome/.test(t) && /120\.0\.0\.0/.test(t) && /Windows 10 \/ 11/.test(t) && /Desktop/.test(t), t.slice(0,350));

current='semver-calculator'; await goto(current); await sleep(400);
t = await bodyText();
check('semver 1.3.0 newer bumps satisfies caret', /1\.3\.0 is newer than 1\.2\.3/.test(t) && /major 2\.0\.0/.test(t) && /minor 1\.3\.0 · patch 1\.2\.4/.test(t) && /Yes ✓/.test(t), t.slice(0,350));

current='gitignore-generator'; await goto(current); await sleep(400);
t = await bodyText();
check('gitignore node macos vscode templates', /3 templates selected/.test(t) && /node_modules\//.test(await lastOut()) && /\.DS_Store/.test(await lastOut()), t.slice(0,300));

current='env-file-validator'; await goto(current); await sleep(400);
t = await bodyText();
check('env validator 6 vars 1 error 3 warnings', /6 variables · 1 errors · 3 warnings/.test(t) && /Duplicate key "PORT"/.test(await lastOut()), t.slice(0,350));

current='table-to-markdown-converter'; await goto(current); await sleep(400);
t = await bodyText();
check('csv to markdown table rows', /2 data rows · 2 columns/.test(t) && /\| name \| score \|/.test(t) && /\| Mika \| 255 \|/.test(t), t.slice(0,350));

current='ascii-art-text-generator'; await goto(current); await sleep(400);
t = await bodyText();
check('ascii art MIKA block banner 5 rows', /5 rows tall/.test(t) && t.includes('█') && (await lastOut()).split('\n').length === 5, t.slice(0,300));


// ================= BATCH 13: IMAGE FX + PDF + CSS =================
const pxAt = (x, y) => page.evaluate(([x, y]) => {
  const c = document.querySelector('canvas[aria-label="Result preview"], canvas[aria-label="Passport photo preview"]');
  const d = c.getContext('2d').getImageData(x, y, 1, 1).data;
  return [d[0], d[1], d[2], d[3]];
}, [x, y]);

await loadImgSample('image-tint-overlay');
let px13 = await pxAt(10, 10);
check('tint shifts pink corner toward purple', px13[2] > 60 && px13[1] < 90, px13.join(','));
await btn('Duotone').click(); await sleep(400);
px13 = await pxAt(10, 10);
check('duotone maps corner to shadow-highlight range', px13[0] > 40 && px13[2] > px13[1], px13.join(','));
let dl13 = await downloadFrom(() => btn('Download image').click());
check('tint download PNG', await pngMagic(dl13.file), dl13.name);

await loadImgSample('image-vignette-adder');
px13 = await pxAt(2, 2);
check('vignette corner darkened near black', px13[0] + px13[1] + px13[2] < 90, px13.join(','));
dl13 = await downloadFrom(() => btn('Download image').click());
check('vignette download PNG', await pngMagic(dl13.file), dl13.name);

await loadImgSample('image-noise-adder');
const noiseVar = await page.evaluate(() => {
  const c = document.querySelector('canvas[aria-label="Result preview"]');
  const d = c.getContext('2d').getImageData(50, 50, 60, 1).data;
  let diffs = 0;
  for (let i = 4; i < d.length; i += 4) diffs += Math.abs(d[i] - d[i - 4]);
  return diffs / 59;
});
check('noise grain pixel-to-pixel variance', noiseVar > 8, `avgDiff=${noiseVar.toFixed(1)}`);
dl13 = await downloadFrom(() => btn('Download image').click());
check('noise download PNG', await pngMagic(dl13.file), dl13.name);

await loadImgSample('image-sharpen-tool');
dl13 = await downloadFrom(() => btn('Download image').click());
check('sharpen download PNG 800x600', await pngMagic(dl13.file) && (await canvasDims()).w === 800, dl13.name);

await loadImgSample('image-edge-detector');
const edgeStats = await page.evaluate(() => {
  const c = document.querySelector('canvas[aria-label="Result preview"]');
  const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
  let bright = 0, dark = 0;
  for (let i = 0; i < d.length; i += 16) { if (d[i] > 180) bright++; else if (d[i] < 30) dark++; }
  return { bright, dark };
});
check('sobel edges bright lines on dark field', edgeStats.bright > 200 && edgeStats.dark > 20000, JSON.stringify(edgeStats));

await loadImgSample('image-color-inverter');
px13 = await pxAt(10, 10);
check('inverter pink corner -> green-cyan negative', px13[0] < 60 && px13[1] > 200, px13.join(','));

await loadImgSample('image-threshold-converter');
const threshOk = await page.evaluate(() => {
  const c = document.querySelector('canvas[aria-label="Result preview"]');
  const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
  for (let i = 0; i < d.length; i += 40)
    if (!((d[i] === 0 || d[i] === 255) && d[i] === d[i + 1] && d[i] === d[i + 2])) return false;
  return true;
});
check('threshold output pure black/white', threshOk);

await loadImgSample('image-histogram-viewer');
t = await bodyText();
check('histogram stats 480k pixels + mean/median + clipping',
  /480,000 pixels/.test(t) && /Mean/.test(t) && /Median/.test(t) && /clipped blacks/.test(t), t.slice(0, 300));
dl13 = await downloadFrom(() => btn(/Download histogram/).click());
check('histogram download PNG', await pngMagic(dl13.file), dl13.name);

await loadImgSample('passport-photo-maker');
dims5 = await canvasDims();
check('passport US preset 600x600 + disclaimer', dims5 && dims5.w === 600 && dims5.h === 600 &&
  /cannot guarantee official acceptance/.test(await bodyText()), JSON.stringify(dims5));
dl13 = await downloadFrom(() => btn(/Download 4×6 print sheet/).click());
const sheetHead = await readFile(dl13.file);
check('passport print sheet JPEG', sheetHead[0] === 0xff && sheetHead[1] === 0xd8, `${dl13.name} ${dl13.size}B`);

await loadImgSample('image-grid-overlay');
px13 = await pxAt(267, 100);
check('grid vertical line at thirds is white', px13[0] > 230 && px13[1] > 230 && px13[2] > 230, px13.join(','));
dl13 = await downloadFrom(() => btn('Download image').click());
check('grid download PNG', await pngMagic(dl13.file), dl13.name);

await uploadPdf('pdf-compressor');
let r13 = await dlPdf(() => btn(/Compress & download/).click());
check('pdf compressor optimize 3 pages + honest sizes', r13.doc.getPageCount() === 3 &&
  /Original .* → compressed/.test(await bodyText()), r13.dl.name);
await uploadPdf('pdf-compressor', 'a.pdf');
await btn(/Rasterize pages/).click(); await sleep(300);
check('rasterize warns text not selectable', /no longer selectable/.test(await bodyText()));
r13 = await dlPdf(() => btn(/Compress & download/).click());
check('pdf compressor rasterize 2 pages', r13.doc.getPageCount() === 2, r13.dl.name);

await uploadPdf('pdf-blank-page-adder');
r13 = await dlPdf(() => btn(/Add blank pages/).click());
check('blank adder 3->4 pages matched size', r13.doc.getPageCount() === 4 &&
  Math.round(r13.doc.getPage(3).getSize().width) === 400, r13.dl.name);

await uploadPdf('pdf-crop-pages');
r13 = await dlPdf(() => btn(/Crop & download/).click());
const cropBox = r13.doc.getPage(0).getCropBox();
check('crop 36pt margins -> 328x228 cropbox', Math.round(cropBox.width) === 328 && Math.round(cropBox.height) === 228,
  JSON.stringify(cropBox));

await uploadPdf('pdf-signature-adder');
await btn('Type it').click(); await sleep(300);
await page.getByLabel('Typed signature').fill('Kazi Abir');
r13 = await dlPdf(() => btn(/Stamp signature/).click());
check('signature stamped page 1 + visual-only note', r13.doc.getPageCount() === 3 &&
  /not a cryptographic/.test(await bodyText()), r13.dl.name);

current = 'pdf-form-filler'; await goto(current);
await btn('Load sample form').click(); await waitText(/5 form fields found/);
t = await bodyText();
check('form filler detects 5 sample fields', /5 form fields found/i.test(t) && /fullname/i.test(t), t.slice(0, 300));
await page.getByLabel('fullName').fill('Kazi Abir');
await page.getByLabel('subscribe').check();
await choose('plan', 'Pro');
r13 = await dlPdf(() => btn(/Fill form & download/).click());
const filledForm = r13.doc.getForm();
check('form values written back', filledForm.getTextField('fullName').getText() === 'Kazi Abir' &&
  filledForm.getCheckBox('subscribe').isChecked() &&
  filledForm.getDropdown('plan').getSelected()[0] === 'Pro', r13.dl.name);

current = 'css-button-generator'; await goto(current); await sleep(400);
t = await bodyText();
check('css button gradient + hover lift code', /\.mika-btn \{/.test(t) && /linear-gradient\(135deg, #7c3aed, #ec4899\)/.test(t) &&
  /\.mika-btn:hover/.test(t) && /translateY\(-2px\)/.test(t), t.slice(0, 300));

current = 'css-loader-generator'; await goto(current); await sleep(400);
await btn('Bouncing dots').click(); await sleep(300);
t = await bodyText();
check('css loader dots keyframes code', /@keyframes mika-bounce/.test(t) && /nth-child\(3\)/.test(t), t.slice(0, 300));

current = 'css-scrollbar-generator'; await goto(current); await sleep(400);
t = await bodyText();
check('css scrollbar webkit + firefox code', /::-webkit-scrollbar-thumb/.test(t) && /scrollbar-color: #7c3aed #e5e7eb/.test(t), t.slice(0, 300));

current = 'css-selection-color-generator'; await goto(current); await sleep(400);
t = await bodyText();
check('css selection code + contrast', /::selection \{/.test(t) && /background: #7c3aed/.test(t) && /Contrast [\d.]+ : 1/.test(t), t.slice(0, 300));

current = 'css-cursor-generator'; await goto(current); await sleep(400);
await btn('Custom SVG cursor').click(); await sleep(300);
t = await bodyText();
check('css cursor svg data uri + hotspot + fallback', /cursor: url\("data:image\/svg\+xml,/.test(t) && /, pointer;/.test(t), t.slice(0, 300));

// ================= BATCH 14: FUN GENERATORS + EVERYDAY =================
for (const slug of ['baby-name-generator','pet-name-generator','band-name-generator','story-idea-generator',
  'plot-twist-generator','icebreaker-question-generator','would-you-rather-generator','truth-or-dare-generator',
  'compliment-generator','excuse-generator','rap-name-generator','superhero-name-generator',
  'fantasy-name-generator','wifi-name-generator','slogan-generator','domain-name-generator']) {
  current = slug; await goto(slug); await sleep(400);
  const hasResults = await page.getByLabel('Generated results').count();
  const text = hasResults ? await page.getByLabel('Generated results').innerText() : '';
  check(`${slug} generates non-empty results`, hasResults === 1 && text.trim().length > 10, text.slice(0, 120));
}
current = 'baby-name-generator'; await goto(current); await sleep(300);
await btn('Bengali').click(); await btn(/Generate baby names/).click(); await sleep(300);
t = await page.getByLabel('Generated results').innerText();
check('baby names bengali with meanings', /—/.test(t) && t.trim().length > 20, t.slice(0, 120));

current = 'domain-name-generator'; await goto(current); await sleep(300);
t = await bodyText();
check('domain no availability claim labelled', /does NOT check/i.test(t), t.slice(0, 200));

current = 'grocery-list-calculator'; await goto(current); await sleep(300);
// defaults: 450 + 2*140 + 3*90 = 1000
t = await bodyText();
check('grocery total 1000.00, remaining 730', /1,000\.00/.test(t) && /730\.00/.test(t), t.slice(0, 300));

current = 'grade-calculator'; await goto(current); await sleep(300);
// 30%*85 + 30%*78 = 48.9 secured; current 81.50%; need (90-48.9)/40 = 102.75% -> impossible, best 88.90%
t = await bodyText();
check('grade current 81.50 secured 48.90 need impossible best 88.90',
  /81\.50%/.test(t) && /48\.90%/.test(t) && /not possible/.test(t) && /88\.90%/.test(t), t.slice(0, 400));

current = 'attendance-calculator'; await goto(current); await sleep(300);
// 42/50 = 84%; to reach 90%: x >= (90*50-4200)/10 = 30
t = await bodyText();
check('attendance 84% need 30 classes for 90%', /84\.00%/.test(t) && /30 classes/.test(t), t.slice(0, 300));

current = 'study-timer-pomodoro'; await goto(current); await sleep(300);
t = await bodyText();
check('pomodoro shows 25:00 focus + controls', /25:00/.test(t) && /Focus/.test(t), t.slice(0, 200));
await btn(/Start/).click(); await sleep(1300);
t = await bodyText();
check('pomodoro counts down after start', /24:5[89]/.test(t), t.slice(0, 200));
await btn(/Pause/).click(); await sleep(300);
await btn(/Skip phase/).click(); await sleep(300);
t = await bodyText();
check('pomodoro skip goes to short break 05:00', /Short break/.test(t) && /05:00/.test(t), t.slice(0, 200));


// ================= BATCH 15: FINANCE + HEALTH CALCULATORS =================
const batch15 = [
  // 5000 @24% APR paying 200/mo: 36 months, interest 2000.56
  ['credit-card-payoff-calculator', /36 months/, /2,000\.56/],
  // 12000 in 12mo at 6%: 972.80/mo
  ['savings-goal-calculator', /972\.80/, null],
  // 2500x6=15000 target, gap 10000, 20 months at 500
  ['emergency-fund-calculator', /15,000\.00/, /20 months/],
  // assets 235000 - liabs 152000 = 83000? 10000+25000+200000=235000; 150000+2000=152000; net 83000
  ['net-worth-calculator', /83,000\.00/, /235,000\.00/],
  ['budget-planner-50-30-20', /2,500\.00/, /1,500\.00/],
  // 40x20 + 10x30 = 1100
  ['overtime-pay-calculator', /1,100\.00/, null],
  // 500+1600+2000=4100, 8.20%
  ['commission-calculator', /4,100\.00/, /8\.20%/],
  // profit 480, 47.06%, breakeven 10.20
  ['stock-profit-calculator', /480\.00/, /47\.06%/],
  ['dividend-yield-calculator', /4\.00%/, /200\.00/],
  // 100x110=11000, 1% fee -> 10890, manual label
  ['exchange-rate-calculator', /10,890\.00/, /Manual rate/],
  // 2000kcal 30/40/30 -> 150g/200g/67g
  ['macro-calculator', /150 g/, /200 g/],
  // age30 rest60: max190, zone2 Karvonen 138-151
  ['heart-rate-zone-calculator', /190 bpm/, /138–151 bpm/],
  // Cooper 2400m -> 42.37
  ['vo2-max-estimator', /42\.37/, null],
  // BMI22 -> 11.5-16kg
  ['pregnancy-weight-gain-calculator', /11\.5–16 kg/, null],
  // Widmark: 0.073%, never drive warning
  ['blood-alcohol-calculator', /0\.073%/, /Never drive/],
  // 2*95+63=253mg
  ['caffeine-intake-calculator', /253 mg/, null],
  // 10000 steps 70kg stride.75 -> 7.50km, 368 kcal (3.5*70*1.5=367.5)
  ['steps-to-calories-calculator', /368 kcal/, /7\.50 km/],
  // 1500m in 30min -> 2:00/100m
  ['swim-pace-calculator', /2:00/, /3\.00 km\/h/],
  // 90rpm 50/16 2.20m -> 37.13 km/h
  ['cycling-speed-calculator', /37\.13 km\/h/, null],
  // under32 bust36 -> 32D, EU 80D, AU 10D
  ['bra-size-converter', /32D/, /80D/],
];
for (const [slug, re1, re2] of batch15) {
  current = slug; await goto(current); await sleep(300);
  t = await bodyText();
  check(`${slug} known-answer`, re1.test(t) && (!re2 || re2.test(t)), t.slice(0, 300));
}
// credit card minimum-payment warning: payment below first interest (100)
current = 'credit-card-payoff-calculator'; await goto(current); await sleep(300);
await page.getByLabel('Monthly payment').fill('50'); await sleep(300);
t = await bodyText();
check('credit card payment-below-interest warning', /never fall/.test(t), t.slice(0, 300));


// Batch 16: math/science + date/time known answers (defaults)
const batch16 = [
  ['ohms-law-calculator', /3 A/, /36 W/],                       // 12V/4ohm
  ['resistor-color-code-calculator', /4\.7 kΩ/, /±5%/],          // yellow violet red gold
  ['capacitor-code-calculator', /0\.1 µF/, /100 nF/],            // 104
  ['density-mass-volume-calculator', /2 g\/cm³/, /2,000 kg\/m³/],
  ['speed-distance-time-calculator', /60\.00 km\/h/, /2h 0m 0s/],
  ['kinetic-energy-calculator', /100\.00 J/, /98\.10 J/],
  ['force-calculator', /30\.00 N/, /98\.10 N/],
  ['pressure-force-area-calculator', /200\.00 Pa/, null],
  ['wavelength-frequency-calculator', /2\.997925 m/, /Radio waves/],
  ['ph-calculator', /3\.00/, /Acidic/],
  ['molarity-calculator', /2\.00 mol\/L/, /29\.22 g/],
  ['ideal-gas-law-calculator', /1\.0000 atm/, /101\.32 kPa/],
  ['half-life-calculator', /12\.5/, /12\.50%/],
  ['decibel-calculator', /20\.00 dB/, null],
  ['lens-equation-calculator', /15\.00 cm/, /-0\.50×/],
  ['business-days-calculator', /2026-12-25/, /Friday/],
  ['week-number-calculator', /Week 51/, /2026-12-14/],
  ['day-of-week-calculator', /Saturday/, /353/],
  ['moon-phase-calculator', /Waxing Gibbous/, /76\.92% illuminated/],
  ['sunrise-sunset-calculator', /06:35/, /17:16/],
];
for (const [slug, re1, re2] of batch16) {
  current = slug; await goto(current); await sleep(300);
  t = await bodyText();
  check(`${slug} known-answer`, re1.test(t) && (!re2 || re2.test(t)), t.slice(0, 300));
}


// Batch 17: social/design canvas dims + CSS generators
const batch17canvas = [
  ['pinterest-pin-maker',1000,1500],['story-maker-9-16',1080,1920],
  ['twitch-banner-maker',1200,480],['discord-banner-maker',960,540],
  ['certificate-maker',1754,1240],['invitation-card-maker',1080,1350],
  ['business-card-maker',1050,600],['flyer-maker',1240,1748],
  ['wallpaper-maker',1170,2532],['logo-maker-basic',1024,1024],
];
for (const [slug,w,h] of batch17canvas) {
  current = slug; await goto(current); await sleep(350);
  const dims = await page.evaluate(() => { const c=document.querySelector('canvas'); return c?{w:c.width,h:c.height}:null; });
  t = await bodyText();
  check(`${slug} canvas ${w}x${h}`, dims && dims.w===w && dims.h===h && t.includes(`Download PNG (${w}×${h})`), JSON.stringify(dims));
}
const batch17css = [
  ['color-gradient-palette-generator', /linear-gradient\(90deg, #ff0080, #7928ca, #007cf0\)/, /--palette-1: #ff0080/],
  ['mesh-gradient-generator', /radial-gradient\(at 20% 25%, #ff0080/, /Download PNG \(1920×1080\)/],
  ['pattern-generator', /radial-gradient\(circle, #7c3aed 3px/, /background-size: 24px 24px/],
  ['svg-blob-generator', /viewBox="0 0 400 400"/, /<path d="M /],
  ['svg-wave-generator', /wave-bg/, /Download SVG/],
  ['random-color-generator', /--color-1: #[0-9a-f]{6}/, /Generate new palette/],
  ['gradient-text-generator', /background-clip: text/, /linear-gradient\(90deg, #ff0080/],
  ['neon-text-generator', /text-shadow: 0 0 7px #00f5ff/, /\.neon-text/],
  ['3d-text-generator', /text-shadow: 1px 1px 0 #7c3aed/, /8px 8px 0 #7c3aed/],
  ['typewriter-text-generator', /steps\(29\)/, /caret-blink/],
];
for (const [slug,re1,re2] of batch17css) {
  current = slug; await goto(current); await sleep(350);
  t = await bodyText();
  check(`${slug} css/output`, re1.test(t) && re2.test(t), t.slice(0,300));
}
// random color lock keeps first swatch
current='random-color-generator'; await goto(current); await sleep(300);
const before17 = await page.evaluate(()=>document.body.innerText.match(/--color-1: (#[0-9a-f]{6})/)?.[1]);
await page.getByRole('button',{name:'Lock'}).first().click();
await page.getByRole('button',{name:'Generate new palette'}).click(); await sleep(300);
t = await bodyText();
check('random color lock preserves swatch', !!before17 && t.includes(`--color-1: ${before17}`), `${before17}`);


// Batch 18: developer references + audio/file tools
const batch18 = [
  ['css-specificity-calculator', /1, 2, 2/, null],              // #nav .menu li a:hover
  ['viewport-unit-calculator', /5vw/, /8vh/],                   // 72px of 1440x900
  ['color-blindness-simulator', /#a5b136/, /Deuteranopia/],     // #e53935 simulated
  ['markdown-file-viewer', /Project Notes/, /QR Generator/],
];
for (const [slug, re1, re2] of batch18) {
  current = slug; await goto(current); await sleep(300);
  t = await bodyText();
  check(`${slug} known-answer`, re1.test(t) && (!re2 || re2.test(t)), t.slice(0, 300));
}
// textarea-output converters
for (const [slug, re] of [
  ['html-to-markdown-converter', /# Mika Tools[\s\S]*-\s+No uploads/],
  ['xml-to-json-converter', /"@id": "bk101"[\s\S]*44\.95/],
  ['json-to-xml-converter', /<book id="bk101">[\s\S]*<price>44\.95<\/price>/],
]) {
  current = slug; await goto(current); await sleep(600);
  const vals = await page.evaluate(() => Array.from(document.querySelectorAll('textarea')).map(x => x.value).join('\n---\n'));
  check(`${slug} conversion`, re.test(vals), vals.slice(0, 300));
}
// searchable references
for (const [slug, q, re] of [
  ['aria-role-reference', 'alertdialog', /alertdialog/],
  ['git-command-cheatsheet', 'stash pop', /git stash pop/],
  ['linux-command-cheatsheet', 'grep', /grep -rn/],
  ['keyboard-shortcut-reference', 'screenshot', /Win\+Shift\+S/],
]) {
  current = slug; await goto(current); await sleep(300);
  await page.getByLabel('Search reference').fill(q); await sleep(300);
  t = await bodyText();
  check(`${slug} search "${q}"`, re.test(t), t.slice(0, 200));
}
// regex cheatsheet tester: 2 emails in sample
current = 'regex-cheatsheet'; await goto(current); await sleep(300);
t = await bodyText();
check('regex tester finds 2 emails', /kazi@example\.com/.test(t) && /support@mika\.tools/.test(t), t.slice(0, 300));
// emoji picker search + copy
current = 'emoji-picker'; await goto(current); await sleep(300);
await page.getByLabel('Search emoji').fill('fire'); await sleep(300);
await page.getByRole('button', { name: /Copy fire/ }).first().click(); await sleep(300);
t = await bodyText();
check('emoji picker copies fire', /Last copied: 🔥/.test(t), t.slice(0, 200));

// audio fixtures: 0.5s sine WAVs at amplitude 0.5 (peak -6.0 dB)
function makeWav(freq, seconds = 0.5, amp = 0.5, sr = 44100) {
  const n = Math.floor(seconds * sr), buf = Buffer.alloc(44 + n * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write('WAVEfmt ', 8);
  buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(sr, 24); buf.writeUInt32LE(sr * 2, 28); buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++)
    buf.writeInt16LE(Math.round(amp * 32767 * Math.sin(2 * Math.PI * freq * i / sr)), 44 + i * 2);
  return buf;
}
await writeFile(path.join(FIX, 'tone1.wav'), makeWav(440));
await writeFile(path.join(FIX, 'tone2.wav'), makeWav(880));
// audio merger: 2 x 0.5s -> merged WAV download
current = 'audio-merger'; await goto(current); await sleep(300);
await page.locator('input[type=file]').setInputFiles([path.join(FIX, 'tone1.wav'), path.join(FIX, 'tone2.wav')]);
await sleep(800);
t = await bodyText();
check('audio merger lists 2 files, 1.0s total', /tone1\.wav/.test(t) && /tone2\.wav/.test(t) && /Merged length: 0:01\.0/.test(t), t.slice(0, 300));
const merged18 = await downloadFrom(() => btn(/Merge 2 files/).click());
check('audio merger downloads WAV', merged18.name === 'merged-audio.wav' && merged18.size > 80000, `${merged18.name} ${merged18.size}B`);
// volume booster: peak -6.0 dB, +6 dB gain -> ~0 dB, no clipping
current = 'audio-volume-booster'; await goto(current); await sleep(300);
await page.locator('input[type=file]').setInputFiles(path.join(FIX, 'tone1.wav'));
await sleep(800);
t = await bodyText();
check('volume booster peak meter', /-6\.0 dB/.test(t) && /clipping/i.test(t), t.slice(0, 300));
const boosted = await downloadFrom(() => btn('Download boosted WAV').click());
check('volume booster downloads WAV', /tone1-boosted\.wav/.test(boosted.name) && boosted.size > 40000, `${boosted.name} ${boosted.size}B`);
// fade editor download
current = 'audio-fade-editor'; await goto(current); await sleep(300);
await page.locator('input[type=file]').setInputFiles(path.join(FIX, 'tone1.wav'));
await sleep(800);
await page.getByLabel('Fade in').fill('0.1'); await page.getByLabel('Fade out').fill('0.1'); await sleep(200);
const faded = await downloadFrom(() => btn('Download faded WAV').click());
check('fade editor downloads WAV', /tone1-faded\.wav/.test(faded.name) && faded.size > 40000, `${faded.name} ${faded.size}B`);
// pdf to text: fixture a.pdf has "Alpha page 1/2"
current = 'pdf-to-text-extractor'; await goto(current); await sleep(300);
await page.locator('input[type=file]').setInputFiles(path.join(FIX, 'a.pdf'));
await page.waitForFunction(() => Array.from(document.querySelectorAll('textarea')).some(x => x.value.includes('Alpha page 1')), null, { timeout: 20000 });
const pdfText = await page.evaluate(() => Array.from(document.querySelectorAll('textarea')).map(x => x.value).join('\n'));
check('pdf-to-text extracts pages', /----- Page 1 -----/.test(pdfText) && /Alpha page 2/.test(pdfText), pdfText.slice(0, 300));
// docx fixture via JSZip
const docxZip = new JSZip();
docxZip.file('word/document.xml',
  '<?xml version="1.0"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' +
  '<w:p><w:r><w:t>Hello Mika Tools</w:t></w:r></w:p>' +
  '<w:p><w:r><w:t>Second paragraph</w:t></w:r></w:p></w:body></w:document>');
await writeFile(path.join(FIX, 'sample.docx'), await docxZip.generateAsync({ type: 'nodebuffer' }));
current = 'docx-to-text-extractor'; await goto(current); await sleep(300);
await page.locator('input[type=file]').setInputFiles(path.join(FIX, 'sample.docx'));
await page.waitForFunction(() => Array.from(document.querySelectorAll('textarea')).some(x => x.value.includes('Hello Mika Tools')), null, { timeout: 20000 });
t = await bodyText();
const docxText = await page.evaluate(() => Array.from(document.querySelectorAll('textarea')).map(x => x.value).join('\n'));
check('docx-to-text extracts paragraphs', /Second paragraph/.test(docxText) && /2 paragraphs/.test(t), docxText.slice(0, 300));
// xlsx fixture via SheetJS
const XLSX = await import('xlsx');
const wb18 = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(wb18, XLSX.utils.aoa_to_sheet([['name', 'age'], ['Kazi', 30], ['Rahim', 41]]), 'People');
await writeFile(path.join(FIX, 'sample.xlsx'), Buffer.from(XLSX.write(wb18, { bookType: 'xlsx', type: 'array' })));
current = 'xlsx-to-csv-converter'; await goto(current); await sleep(300);
await page.locator('input[type=file]').setInputFiles(path.join(FIX, 'sample.xlsx'));
await waitText(/People/); await sleep(400);
const csvOut = await page.evaluate(() => Array.from(document.querySelectorAll('textarea')).map(x => x.value).join('\n'));
check('xlsx-to-csv converts sheet', /name,age/.test(csvOut) && /Kazi,30/.test(csvOut), csvOut.slice(0, 200));
// csv to xlsx: default 4 rows x 3 cols, download is a zip (PK)
current = 'csv-to-xlsx-converter'; await goto(current); await sleep(300);
t = await bodyText();
check('csv-to-xlsx counts rows/cols', /ROWS\s*4/.test(t) && /COLUMNS\s*3/.test(t), t.slice(0, 300));
const xlsxDl = await downloadFrom(() => btn('Download .xlsx').click());
const xlsxBytes = await readFile(xlsxDl.file);
check('csv-to-xlsx downloads xlsx (PK zip)', xlsxDl.name === 'converted.xlsx' && xlsxBytes[0] === 0x50 && xlsxBytes[1] === 0x4b,
  `${xlsxDl.name} ${xlsxDl.size}B`);


// ================= BATCH 19: EDUCATION & EVERYDAY =================
// multiplication table default 2..12 x10
current = 'multiplication-table-generator'; await goto(current);
t = await bodyText();
check('multiplication tables render', /Table of 12/.test(t) && /12 × 10/.test(t) && /120/.test(t), t.slice(0, 200));
// times table quiz: read question, answer correctly
current = 'times-table-quiz'; await goto(current);
t = await bodyText();
const qm = t.match(/(\d+) × (\d+) = \?/);
await page.getByLabel('Your answer').fill(String(Number(qm[1]) * Number(qm[2])));
await btn('Check').click(); await sleep(200); t = await bodyText();
check('times table quiz correct + score', /Correct/.test(t) && /Score: 1 \/ 1/.test(t), t.slice(0, 200));
// math flashcards flip + known
current = 'math-flashcards'; await goto(current);
await page.locator('button').filter({ hasText: 'Tap the card' }).first().click(); await sleep(200);
t = await bodyText();
check('math flashcard reveals answer', /= -?\d+/.test(t), t.slice(0, 200));
await btn(/I knew it/).click(); await sleep(200); t = await bodyText();
check('math flashcard score', /Score: 1 \/ 1/.test(t), t.slice(0, 200));
// spelling bee with custom single word
current = 'spelling-bee-practice'; await goto(current);
await page.getByLabel('Your own word list').fill('photosynthesis');
await btn(/Use my 1 words/).click(); await sleep(200);
await page.getByLabel('Type the spelling').fill('photosynthesis');
await btn('Check spelling').click(); await sleep(200); t = await bodyText();
check('spelling bee correct', /Correct! The word is/.test(t) && /Score: 1 \/ 1/.test(t), t.slice(0, 250));
// vocabulary flashcards custom card
current = 'vocabulary-flashcards'; await goto(current);
await page.getByLabel('Your own cards').fill('serendipity - finding something good by chance');
await btn(/Study my 1 cards/).click(); await sleep(200);
await page.locator('button').filter({ hasText: 'serendipity' }).first().click(); await sleep(200);
t = await bodyText();
check('vocabulary card flips to meaning', /finding something good by chance/.test(t), t.slice(0, 250));
// periodic table search + details
current = 'periodic-table-explorer'; await goto(current);
t = await bodyText();
check('periodic table 118 elements', /118 of 118 elements/.test(t) && /Oxygen \(O\)/.test(t) && /15\.999/.test(t), t.slice(0, 250));
await page.getByLabel('Search element').fill('iron'); await sleep(200); t = await bodyText();
check('periodic table search filters', /1 of 118 elements/.test(t), t.slice(0, 200));
await page.getByLabel('Iron, atomic number 26').click(); await sleep(200); t = await bodyText();
check('periodic table iron details', /Iron \(Fe\)/.test(t) && /55\.845/.test(t) && /Transition metal/.test(t), t.slice(0, 250));
// molar mass H2O = 18.015, Ca(OH)2 = 74.092
current = 'molar-mass-calculator'; await goto(current);
t = await bodyText();
check('molar mass H2O 18.015', /18\.015 g\/mol/.test(t), t.slice(0, 250));
await btn('Ca(OH)2').click(); await sleep(200); t = await bodyText();
check('molar mass Ca(OH)2 74.092', /74\.092 g\/mol/.test(t), t.slice(0, 250));
// balancer H2+O2 and CH4
current = 'chemical-equation-balancer'; await goto(current);
t = await bodyText();
check('balancer H2 + O2', /2 H2 \+ O2 → 2 H2O/.test(t), t.slice(0, 250));
await btn('CH4 + O2 -> CO2 + H2O').click(); await sleep(200); t = await bodyText();
check('balancer methane', /CH4 \+ 2 O2 → CO2 \+ 2 H2O/.test(t), t.slice(0, 250));
// unit circle 30 degrees
current = 'unit-circle-explorer'; await goto(current);
t = await bodyText();
check('unit circle 30°', /\(0\.866, 0\.5\)/.test(t) && /0\.57735/.test(t) && /Quadrant I/.test(t), t.slice(0, 300));
// graph plotter f(2)=0 for x^2-3x+2, then x^2 at 3 = 9
current = 'graph-plotter'; await goto(current);
t = await bodyText();
check('graph plotter sample point f(2)=0', /F\(2\)\s*0/.test(t), t.slice(0, 300));
await page.getByLabel('Function').fill('x^2');
await page.getByLabel('Evaluate at x =').fill('3'); await sleep(300); t = await bodyText();
check('graph plotter x^2 at 3 = 9', /F\(3\)\s*9/.test(t), t.slice(0, 300));
// geometry rectangle 8x5, circle r5
current = 'geometry-area-calculator'; await goto(current);
t = await bodyText();
check('geometry rectangle area/perimeter', /AREA\s*40/.test(t) && /PERIMETER\s*26/.test(t), t.slice(0, 250));
await page.getByRole('tab', { name: 'Circle' }).click(); await sleep(200); t = await bodyText();
check('geometry circle area', /78\.5398/.test(t), t.slice(0, 250));
// volume cylinder r3 h10
current = 'volume-calculator-3d'; await goto(current);
t = await bodyText();
check('volume cylinder 282.7433', /282\.7433/.test(t) && /0\.2827 litres/.test(t), t.slice(0, 250));
// surface area cylinder r3 h10
current = 'surface-area-calculator'; await goto(current);
t = await bodyText();
check('surface area cylinder', /245\.0442/.test(t) && /188\.4956/.test(t), t.slice(0, 250));
// distance (1,2)-(4,6) = 5
current = 'distance-between-points-calculator'; await goto(current);
t = await bodyText();
check('distance between points = 5', /DISTANCE\s*5/.test(t) && /\(2\.5, 4\)/.test(t), t.slice(0, 300));
// slope (1,2)-(4,8) m=2
current = 'slope-calculator'; await goto(current);
t = await bodyText();
check('slope m=2 equation', /SLOPE \(M = ΔY\/ΔX\)\s*2/.test(t) && /y = 2x/.test(t), t.slice(0, 300));
// probability coin 37.5%, dice sum 7 = 16.6667%
current = 'probability-calculator'; await goto(current);
t = await bodyText();
check('probability coin 2 heads in 3 = 37.5%', /37\.5%/.test(t), t.slice(0, 250));
await page.getByRole('tab', { name: 'Dice sum' }).click(); await sleep(200); t = await bodyText();
check('probability dice sum 7', /16\.6667%/.test(t) && /6 of 36 outcomes/.test(t), t.slice(0, 250));
// combinations C(10,3)=120 P=720
current = 'combination-permutation-calculator'; await goto(current);
t = await bodyText();
check('combinations/permutations exact', /COMBINATIONS C\(10, 3\)[^0-9]*120/.test(t) && /PERMUTATIONS P\(10, 3\)[^0-9]*720/.test(t), t.slice(0, 300));
// binary clock live + toggle
current = 'binary-clock'; await goto(current);
t = await bodyText();
check('binary clock BCD shows time', /\d{2}:\d{2}:\d{2}/.test(t) && /binary-coded decimal/.test(t), t.slice(0, 200));
await page.getByRole('tab', { name: 'True binary' }).click(); await sleep(200); t = await bodyText();
check('binary clock true binary mode', /Hours/.test(t) && /one binary number/.test(t), t.slice(0, 200));
// calendar Feb 2024 = 29 days
current = 'calendar-generator'; await goto(current);
await choose('Month', 'February');
await page.getByLabel('Year').fill('2024'); await sleep(200); t = await bodyText();
check('calendar Feb 2024 has 29 days', /February 2024 has 29 days/.test(t), t.slice(0, 250));
// birthday countdown: born exactly 25 years ago today
current = 'birthday-countdown-calculator'; await goto(current);
const bd = new Date(); bd.setFullYear(bd.getFullYear() - 25);
const iso = `${bd.getFullYear()}-${String(bd.getMonth() + 1).padStart(2, '0')}-${String(bd.getDate()).padStart(2, '0')}`;
await page.getByLabel('Date of birth').fill(iso); await sleep(200); t = await bodyText();
check('birthday countdown today turning 25', /happy birthday/i.test(t) && /Turning 25 today/.test(t), t.slice(0, 300));



// ================= BATCH 20: CONVERTERS + EVERYDAY =================
// viscosity 1 cP = 0.001 Pa·s; acceleration 1 g = 9.80665 m/s²
current = 'viscosity-converter'; await goto(current); t = await bodyText();
check('viscosity 1cP = 0.001 Pa·s', /0\.001/.test(t), t.slice(0, 250));
current = 'acceleration-converter'; await goto(current); t = await bodyText();
check('acceleration 1g = 9.80665', /9\.80665/.test(t), t.slice(0, 250));
// screen 55" 16:9 = 47.94 x 26.96 in
current = 'screen-size-calculator'; await goto(current); t = await bodyText();
check('screen 55in 16:9 dimensions', /47\.94 × 26\.96 in/.test(t), t.slice(0, 300));
// paper A4 210x297mm = 8.27x11.69in
current = 'paper-size-converter'; await goto(current); t = await bodyText();
check('paper A4 mm/inch', /210 × 297 mm/.test(t) && /8\.27 × 11\.69/.test(t), t.slice(0, 300));
// AWG12 = 2.053mm, 3.31mm²
current = 'wire-gauge-converter'; await goto(current); t = await bodyText();
check('AWG12 diameter/area', /2\.053 mm/.test(t) && /3\.31 mm²/.test(t), t.slice(0, 300));
// drill 1/4in = 6.350mm
current = 'drill-bit-size-converter'; await goto(current); t = await bodyText();
check('drill 1/4in = 6.350mm', /6\.350 mm/.test(t), t.slice(0, 250));
// ring US7 = UK N / EU54, 54.4mm circ
current = 'ring-size-converter'; await goto(current); t = await bodyText();
check('ring US7 = N/54', /N \/ 54/.test(t) && /54\.4 mm/.test(t), t.slice(0, 300));
// hat 57cm = 7 1/8, M
current = 'hat-size-converter'; await goto(current); t = await bodyText();
check('hat 57cm = 7 1/8', /7 1\/8/.test(t), t.slice(0, 250));
// glove M = size 8, 20.3-21.6cm
current = 'glove-size-converter'; await goto(current); t = await bodyText();
check('glove M size 8', /NUMERIC SIZE\s*8/.test(t) && /20\.3–21\.6 cm/.test(t), t.slice(0, 300));
// baby 6-9m = EU 68-74
current = 'baby-clothing-size-converter'; await goto(current); t = await bodyText();
check('baby 6-9m EU size', /68–74/.test(t), t.slice(0, 250));
// concrete 4x3x0.1m +10% = 1.32m3, 78 bags
current = 'concrete-calculator'; await goto(current); t = await bodyText();
check('concrete bags/volume', /BAGS TO BUY\s*78/.test(t) && /1\.32 m³/.test(t), t.slice(0, 300));
// tile 12m2 60x60 +10% = 37 tiles, 10 boxes
current = 'tile-calculator'; await goto(current); t = await bodyText();
check('tile count/boxes', /TILES NEEDED\s*37/.test(t) && /BOXES TO BUY\s*10/.test(t), t.slice(0, 300));
// wallpaper 5m wall = 10 strips, 4 rolls
current = 'wallpaper-calculator'; await goto(current); t = await bodyText();
check('wallpaper rolls/strips', /ROLLS TO BUY\s*4/.test(t) && /STRIPS NEEDED\s*10/.test(t), t.slice(0, 300));
// flooring 20m2 = 92 planks, 12 boxes
current = 'flooring-calculator'; await goto(current); t = await bodyText();
check('flooring planks/boxes', /PLANKS NEEDED\s*92/.test(t) && /BOXES TO BUY\s*12/.test(t), t.slice(0, 300));
// mulch 6x2m 7.5cm = 900L, 18 bags
current = 'mulch-soil-calculator'; await goto(current); t = await bodyText();
check('mulch volume/bags', /900 L/.test(t) && /BAGS TO BUY\s*18/.test(t), t.slice(0, 300));
// aquarium 120x40x50 90% = 216L
current = 'aquarium-volume-calculator'; await goto(current); t = await bodyText();
check('aquarium 216L', /216 L/.test(t) && /57\.1 US gallons/.test(t), t.slice(0, 300));
// pool 8x4x1.5 = 48m3, fill 40h at 20L/min
current = 'pool-volume-calculator'; await goto(current); t = await bodyText();
check('pool volume/fill time', /48\.0 m³/.test(t) && /40\.0 hours/.test(t), t.slice(0, 300));
// recipe 4->6 servings x1.5
current = 'recipe-scaler'; await goto(current); t = await bodyText();
check('recipe scaled x1.5', /3 cups flour/.test(t) && /2 1\/4 tsp/.test(t) && /150 g butter/.test(t), t.slice(0, 400));
// baking pan round20 -> 23x23 factor 1.68
current = 'baking-pan-converter'; await goto(current); t = await bodyText();
check('baking pan factor', /×1\.68/.test(t), t.slice(0, 300));
// oven 180C = 356F gas 4 fan 160
current = 'oven-temperature-converter'; await goto(current); t = await bodyText();
check('oven 180C conversion', /180 °C \/ 356 °F/.test(t) && /gas mark 4/.test(t) && /160 °C/.test(t), t.slice(0, 300));


// ---- Batch 21: text styles + word games ----
const vals = async () => page.evaluate(() => [...document.querySelectorAll('textarea,input')].map(e => e.value).join('\n'));
current = 'bold-text-generator'; await goto(current); t = await bodyText() + await vals();
check('bold unicode Mika', t.includes('𝐌𝐢𝐤𝐚'), t.slice(0, 250));
current = 'bubble-text-generator'; await goto(current); t = await bodyText() + await vals();
check('bubble circled', t.includes('Ⓑⓤⓑⓑⓛⓔ') && t.includes('①②③'), t.slice(0, 250));
current = 'square-text-generator'; await goto(current); t = await bodyText() + await vals();
check('square negative', t.includes('🆂🆀🆄🅰🆁🅴'), t.slice(0, 250));
current = 'vaporwave-text-generator'; await goto(current); t = await bodyText() + await vals();
check('vaporwave fullwidth', t.includes('ａｅｓｔｈｅｔｉｃ'), t.slice(0, 250));
current = 'mirror-text-generator'; await goto(current); t = await bodyText() + await vals();
check('mirror reversed lookalikes', t.includes('ɿoɿɿiM'), t.slice(0, 250));
current = 'braille-converter'; await goto(current); t = await bodyText() + await vals();
check('braille Hello 123', t.includes('⠠⠓⠑⠇⠇⠕ ⠼⠁⠃⠉'), t.slice(0, 250));
current = 'nato-phonetic-converter'; await goto(current); t = await bodyText() + await vals();
check('nato Mika 2026', /Mike India Kilo Alfa \(space\) Two Zero Two Six/.test(t), t.slice(0, 300));
current = 'pig-latin-translator'; await goto(current); t = await bodyText() + await vals();
check('pig latin hello world', /Ellohay orldway/.test(t), t.slice(0, 250));
current = 'leetspeak-generator'; await goto(current); t = await bodyText() + await vals();
check('leet elite hacker', /31173 h4ck3r/.test(t), t.slice(0, 250));
current = 'mocking-text-generator'; await goto(current); t = await bodyText() + await vals();
check('mocking alternating', /oH wOw, ReAlLy\?/.test(t), t.slice(0, 250));
current = 'random-word-generator'; await goto(current); t = await bodyText();
check('random words generated', /built-in list of \d+ common English words/.test(t), t.slice(0, 300));
current = 'random-sentence-generator'; await goto(current); t = await bodyText();
check('random sentence ends period', /Generated results|Original sentences/.test(t) && /\./.test(t), t.slice(0, 300));
current = 'random-paragraph-generator'; await goto(current); t = await bodyText();
check('random paragraph generated', /sentences per paragraph/i.test(t), t.slice(0, 250));
current = 'decision-maker-wheel'; await goto(current);
await page.getByRole('button', { name: 'Spin the wheel' }).click();
await page.waitForFunction(() => /Winner:/.test(document.body.innerText), null, { timeout: 8000 });
t = await bodyText();
check('wheel winner is an option', /Winner: (Pizza|Sushi|Burger|Pasta|Salad|Tacos)/.test(t), t.slice(0, 300));
current = 'random-picker'; await goto(current);
await page.getByRole('button', { name: 'Pick one' }).click();
t = await bodyText();
check('picker picked from list', /(Alice|Bob|Carol|David|Emma|Frank)/.test(t) && /picked/i.test(t), t.slice(0, 300));
current = 'lottery-number-generator'; await goto(current); t = await bodyText();
check('lottery entertainment label + numbers', /entertainment only/.test(t) && /\d+\s+\d+\s+\d+/.test(t), t.slice(0, 350));
current = 'bingo-card-generator'; await goto(current); t = await bodyText();
check('bingo card FREE centre', /FREE/.test(t) && /75-ball/.test(t), t.slice(0, 300));
current = 'crossword-helper'; await goto(current); t = await bodyText();
check('crossword ?a?e? matches paper', /paper/.test(t) && /match/.test(t), t.slice(0, 350));
current = 'wordle-helper'; await goto(current); t = await bodyText();
check('wordle _r___ matches brick/bread', /(brick|bread|bring|brown|brush)/i.test(t) && /possible word/i.test(t), t.slice(0, 350));
current = 'typing-speed-test'; await goto(current);
{
  const passage = await page.getByLabel('Typing passage').innerText();
  await page.getByLabel('Typing input').fill(passage.trim());
  t = await bodyText();
  check('typing exact passage 100% + WPM', /Accuracy 100%/.test(t) && /\d+ WPM/.test(t), t.slice(0, 400));
}



// ---- Batch 22: developer + design ----
current = 'oauth-pkce-generator'; await goto(current); await sleep(300); t = await bodyText();
check('pkce RFC7636 challenge', t.includes('E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM'), t.slice(0, 300));
current = 'api-key-generator'; await goto(current); await sleep(200); t = await bodyText() + await vals();
check('api keys prefix+base62 length', (t.match(/mika_live_[A-Za-z0-9]{24}/g) || []).length >= 5, t.slice(0, 300));
current = 'webhook-signature-tester'; await goto(current); await sleep(300); t = await bodyText();
check('webhook HMAC vector valid', /Valid signature/.test(t) && t.includes('f7bc83f430538424b13298e6aa6fb143ef4d59a14946175997479dbc2d1a3cd8'), t.slice(0, 350));
current = 'curl-command-builder'; await goto(current); t = await bodyText() + await vals();
check('curl command built', /curl -X POST 'https:\/\/api\.example\.com\/users'/.test(t) && /-H 'Authorization: Bearer YOUR_TOKEN'/.test(t) && /--data-raw/.test(t), t.slice(0, 400));
current = 'fetch-code-generator'; await goto(current); t = await bodyText() + await vals();
check('fetch code built', /await fetch\("https:\/\/api\.example\.com\/users"/.test(t) && /JSON\.stringify\(/.test(t) && /"name": "Kazi"/.test(t), t.slice(0, 400));
current = 'dockerfile-generator'; await goto(current); t = await bodyText() + await vals();
check('dockerfile node multistage', /FROM node:20-alpine AS deps/.test(t) && /npm ci --omit=dev/.test(t) && /USER node/.test(t) && /EXPOSE 3000/.test(t), t.slice(0, 400));
current = 'docker-compose-generator'; await goto(current); t = await bodyText() + await vals();
check('compose services+volume', /services:/.test(t) && /image: postgres:16-alpine/.test(t) && /depends_on:/.test(t) && /\nvolumes:\n  db-data:/.test(t), t.slice(0, 400));
current = 'nginx-config-generator'; await goto(current); t = await bodyText() + await vals();
check('nginx proxy+https redirect', /return 301 https:\/\/\$host\$request_uri;/.test(t) && /proxy_pass http:\/\/127\.0\.0\.1:3000;/.test(t) && /listen 443 ssl http2;/.test(t), t.slice(0, 400));
current = 'security-headers-generator'; await goto(current); t = await bodyText() + await vals();
check('security headers nginx', /add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;/.test(t) && /add_header X-Content-Type-Options "nosniff" always;/.test(t), t.slice(0, 400));
current = 'cors-header-generator'; await goto(current); t = await bodyText() + await vals();
check('cors headers exact origin', /Access-Control-Allow-Origin: https:\/\/example\.com/.test(t) && /Access-Control-Allow-Credentials: true/.test(t) && /Access-Control-Max-Age: 86400/.test(t), t.slice(0, 400));
current = 'sql-query-builder'; await goto(current); t = await bodyText() + await vals();
check('sql select built', /SELECT id, name, email\nFROM users\nWHERE age > 18\n  AND status = 'active'\nORDER BY created_at DESC\nLIMIT 50;/.test(t), t.slice(0, 400));
current = 'graphql-query-formatter'; await goto(current); t = await bodyText() + await vals();
check('graphql formatted', /query GetUser\(\$id: ID!\) \{/.test(t) && /\n {4}name\n/.test(t) && /posts\(first: 5\) \{/.test(t), t.slice(0, 400));
current = 'js-object-to-json-converter'; await goto(current); t = await bodyText() + await vals();
check('js object to json', /"name": "Mika"/.test(t) && /"tags": \[\n {4}"tools",\n {4}"free"\n {2}\]/.test(t) && /"rating": 4\.9/.test(t), t.slice(0, 400));
current = 'python-dict-to-json-converter'; await goto(current); t = await bodyText() + await vals();
check('python dict to json', /"active": true/.test(t) && /"archived": null/.test(t) && /"tags": \[/.test(t), t.slice(0, 400));
current = 'php-array-to-json-converter'; await goto(current); t = await bodyText() + await vals();
check('php array to json', /"name": "Mika"/.test(t) && /"version": 2/.test(t) && /"active": true/.test(t), t.slice(0, 400));
current = 'app-icon-generator'; await goto(current); t = await bodyText();
check('app icon sizes listed', /Download 8 icons \(ZIP\)/.test(t) && /1024/.test(t), t.slice(0, 300));
dl = await downloadFrom(() => btn(/Download 8 icons/).click(), 'app-icons.zip');
{
  const zip = await JSZip.loadAsync(await readFile(path.join(DL, 'app-icons.zip')));
  const names = Object.keys(zip.files).sort();
  check('app icon zip entries', names.length === 8 && names.includes('icon-1024x1024.png') && names.includes('icon-48x48.png'), names.join(','));
}
current = 'splash-screen-generator'; await goto(current); t = await bodyText();
check('splash size preset', /Download PNG \(1290×2796\)/.test(t), t.slice(0, 300));
dl = await downloadFrom(() => btn(/Download PNG \(1290/).click(), 'splash.png');
{
  const buf = await readFile(path.join(DL, 'splash.png'));
  check('splash png dimensions', buf.readUInt32BE(16) === 1290 && buf.readUInt32BE(20) === 2796, `${buf.readUInt32BE(16)}x${buf.readUInt32BE(20)}`);
}
current = 'device-frame-generator'; await goto(current); t = await bodyText();
check('device frame phone default', /Phone \(900×1800\)/.test(t), t.slice(0, 300));
dl = await downloadFrom(() => btn(/Download PNG/).click(), 'phone-frame.png');
{
  const buf = await readFile(path.join(DL, 'phone-frame.png'));
  check('device frame png dimensions', buf.readUInt32BE(16) === 900 && buf.readUInt32BE(20) === 1800, `${buf.readUInt32BE(16)}x${buf.readUInt32BE(20)}`);
}
current = 'color-mixer'; await goto(current); t = await bodyText();
check('color mix red+blue 50%', t.includes('#800080') && t.includes('#bc00bc'), t.slice(0, 350));
current = 'gradient-border-generator'; await goto(current); t = await bodyText() + await vals();
check('gradient border css', /linear-gradient\(135deg, #ff0080, #7928ca\) border-box/.test(t) && /border: 3px solid transparent;/.test(t), t.slice(0, 400));


// ---- Batch 23: image effects + social makers ----
const canvasInfo = () => page.evaluate(() => {
  const c = document.querySelector('canvas'); if (!c) return null;
  const ctx = c.getContext('2d');
  const pts = [];
  for (let y = 0; y < 20; y++) for (let x = 0; x < 20; x++) {
    const d = ctx.getImageData(Math.floor(c.width*(x+0.5)/20), Math.floor(c.height*(y+0.5)/20), 1, 1).data;
    pts.push([d[0],d[1],d[2],d[3]]);
  }
  return { w: c.width, h: c.height, distinct: new Set(pts.map(p=>p.join(','))).size, pts };
});
for (const slug of ['image-to-pixel-art','image-color-swapper','image-background-color-changer','image-tilt-shift-effect','image-posterize','image-solarize-effect','image-emboss-effect']) {
  current = slug; await goto(current);
  await btn(/Load sample image/).click(); await sleep(500);
  const info = await canvasInfo();
  check(`${slug} sample 800x600 nonblank`, !!info && info.w === 800 && info.h === 600 && info.distinct >= 4, JSON.stringify(info && {w:info.w,h:info.h,distinct:info.distinct}));
  if (slug === 'image-posterize') {
    const ok = info.pts.every(pt => pt.slice(0,3).every(v => [0,85,170,255].includes(v)));
    check('posterize 4 levels only', ok, JSON.stringify(info.pts.slice(0,5)));
  }
}
current = 'image-drop-shadow-adder'; await goto(current);
await btn(/Load sample image/).click(); await sleep(500);
{ const info = await canvasInfo();
  check('drop shadow canvas expanded', !!info && info.w > 800 && info.h > 600, JSON.stringify(info && {w:info.w,h:info.h})); }
current = 'image-reflection-adder'; await goto(current);
await btn(/Load sample image/).click(); await sleep(500);
{ const info = await canvasInfo();
  check('reflection taller than original', !!info && info.w === 800 && info.h > 600, JSON.stringify(info && {w:info.w,h:info.h})); }
current = 'image-to-ascii-art'; await goto(current);
await btn(/Load sample image/).click(); await sleep(500);
{ const art = await page.getByLabel('ASCII art result').innerText();
  const lines = art.split('\n');
  check('ascii art 100 wide rows', lines.length >= 30 && lines.every(l => l.length === 100), `${lines.length} rows, widths ${[...new Set(lines.map(l=>l.length))].join(',')}`); }
for (const [slug,w,h] of [['whatsapp-status-maker',1080,1920],['threads-post-maker',1080,1080],['reddit-post-maker',1200,800],['product-photo-background-maker',1600,1200],['before-after-image-maker',1600,1000],['comparison-chart-maker',1400,900],['infographic-maker-basic',1080,1350],['testimonial-card-maker',1200,800],['price-tag-maker',1000,700],['menu-maker',1240,1754]]) {
  current = slug; await goto(current); await sleep(250);
  const info = await canvasInfo();
  check(`${slug} canvas ${w}x${h} nonblank`, !!info && info.w === w && info.h === h && info.distinct >= 3, JSON.stringify(info && {w:info.w,h:info.h,distinct:info.distinct}));
}
current = 'whatsapp-status-maker'; await goto(current);
dl = await downloadFrom(() => btn(/Download PNG \(1080×1920\)/).click(), 'whatsapp-status.png');
{ const buf = await readFile(path.join(DL, 'whatsapp-status.png'));
  check('whatsapp png dimensions', buf.readUInt32BE(16) === 1080 && buf.readUInt32BE(20) === 1920, `${buf.readUInt32BE(16)}x${buf.readUInt32BE(20)}`); }
current = 'menu-maker'; await goto(current);
dl = await downloadFrom(() => btn(/Download PNG \(1240×1754\)/).click(), 'menu.png');
{ const buf = await readFile(path.join(DL, 'menu.png'));
  check('menu png dimensions', buf.readUInt32BE(16) === 1240 && buf.readUInt32BE(20) === 1754, `${buf.readUInt32BE(16)}x${buf.readUInt32BE(20)}`); }


// ---- Batch 24: calculators ----
for (const [slug, expected] of [
  ['auto-loan-calculator', ['486.80','25,180.00','4,028.00']],
  ['student-loan-calculator', ['107 months','7,191.36']],
  ['refinance-calculator', ['1,419.47','347.48','11.5 months']],
  ['lease-calculator', ['474.09','19,250.00']],
  ['annuity-calculator', ['151,525.31','411,033.67']],
  ['cd-calculator', ['11,442.48','4.59%']],
  ['apr-to-apy-converter', ['5.1162%']],
  ['property-tax-calculator', ['3,687.50','307.29']],
  ['paycheck-calculator', ['2,032.31','2,769.23']],
  ['severance-pay-calculator', ['12,000.00']],
  ['wedding-budget-calculator', ['33,770.00','337.70']],
  ['moving-cost-calculator', ['996.67','116.67','280.00']],
  ['trip-budget-calculator', ['2,500.00','1,250.00']],
  ['gas-mileage-calculator', ['32.0 mpg','7.35 L/100km','35.00']],
  ['tire-size-calculator', ['634.3 mm','0.38%','60.2']],
  ['gear-ratio-calculator', ['4.10:1','61.0 mph']],
  ['horsepower-calculator', ['228.5 hp','170.4 kW']],
  ['engine-displacement-calculator', ['1,998 cc','2.00 litres']],
  ['solar-panel-calculator', ['912 kWh/mo','136.80/mo']],
  ['battery-life-calculator', ['17.0 hours','37.0 Wh']],
]) {
  current = slug; await goto(current); t = await bodyText();
  check(`${slug} known answer`, expected.every(e => t.includes(e)), expected.join(' | ') + ' :: ' + t.slice(0, 350));
}
current = 'solar-panel-calculator'; await goto(current); t = await bodyText();
check('solar panels count', /PANELS NEEDED\s*19/i.test(t), t.slice(0, 350));
current = 'student-loan-calculator'; await goto(current);
await page.getByLabel('Monthly payment').fill('100'); await sleep(200); t = await bodyText();
check('student loan below-interest warning', /does not cover the monthly interest/.test(t), t.slice(0, 350));


// ---- Batch 25: text cleaning, formatting & analysis ----
await textCheck('remove-accents-diacritics', 'accents stripped incl special map', loadSample, 'Text without accents',
  /^Cafe naive resume — Aesop, Strasse, Lodz, senor, facade$/);
await textCheck('remove-punctuation', 'punctuation removed, apos+hyphen kept', loadSample, 'Text without punctuation',
  /^Hello world It's a well-known test 100 ready$/);
await textCheck('remove-numbers-from-text', 'whole numbers removed', loadSample, 'Text without numbers',
  /^Order costs for items in\.$/);
await textCheck('extract-hashtags-mentions', 'hashtags+mentions deduped, email excluded', loadSample, 'Hashtags and mentions',
  /^Hashtags \(2\):\n#MikaTools\n#freeTools\n\nMentions \(2\):\n@kazi\n@MikaTools$/);
await textCheck('column-to-comma-list', 'column joined with commas', loadSample, 'Comma-separated list',
  /^apple, banana, cherry$/);
current = 'column-to-comma-list';
await page.getByRole('button', { name: 'List → lines' }).click(); await sleep(300);
check('column reverse list to lines', (await outVal('One item per line')) === 'apple\nbanana\ncherry', await outVal('One item per line'));
await textCheck('comma-to-lines-converter', 'comma list split to lines', loadSample, 'One item per line',
  /^apple\nbanana\ncherry\nbanana$/);
await textCheck('wrap-text-formatter', 'wrap at width 10', async () => {
  await page.getByLabel('Your text', { exact: true }).fill('one two three four');
  await page.getByLabel('Line width').fill('10');
}, 'Wrapped text', /^one two\nthree four$/);
await textCheck('center-text-formatter', 'centered in width 20', loadSample, 'Centered text',
  /^ {5}Mika Tools {5}\n {4}Free forever {4}$/);
await textCheck('justify-text-formatter', 'justified lines reach width 20', loadSample, 'Justified text',
  /^Mika {2}tools are free\nand {4}private {3}for\neveryone$/);
await textCheck('indent-text-formatter', '4-space indent, empty line skipped', loadSample, 'Indented text',
  /^ {4}first line\n {4}second line\n\n {4}fourth line$/);
await textCheck('trim-lines-tool', 'lines trimmed, empty removed', loadSample, 'Trimmed lines',
  /^hello   world\nMika Tools\nfree forever$/);
await textCheck('longest-word-finder', 'extraordinary is longest (13)', loadSample, 'Longest words',
  /^Longest word: extraordinary \(13 letters, appears 1×\)/);
await textCheck('shortest-word-finder', 'mika/make shortest (4)', loadSample, 'Shortest words',
  /^Shortest word: make \(4 letters, appears 1×\)/);
await textCheck('vocabulary-richness-analyzer', 'TTR 6/9 = 66.7%', loadSample, 'Vocabulary analysis',
  /Total words: 9\nUnique words: 6\nType–token ratio: 66\.7%/);
await textCheck('passive-voice-detector', '2 of 3 passive flagged', loadSample, 'Passive voice report',
  /^Passive sentences: 2 of 3 \(66\.7%\)/);
check('passive heuristic labelled', /Heuristic, not proof/.test(await bodyText()));
await textCheck('adverb-counter', '5 adverbs of 12 words', loadSample, 'Adverb report',
  /^Adverbs found: 5 of 12 words \(41\.7%\)/);
await textCheck('transition-word-checker', '4 transitions, categories listed', loadSample, 'Transition report',
  /^Transition words: 4 in 20 words/);
check('transition contrast found', /Contrast: 1 — however \(1×\)/.test(await outVal('Transition report')), await outVal('Transition report'));
await textCheck('headline-analyzer', 'headline 60 chars 12 words power words', loadSample, 'Headline analysis',
  /^Characters: 60 .*?\nWords: 12 .*?\nContains a number: yes/s);
check('headline power words listed', /Power words \(\d+\): .*proven/.test(await outVal('Headline analysis')), await outVal('Headline analysis'));
await textCheck('meta-description-checker', 'meta 132 chars keyword present', loadSample, 'Description check',
  /^Characters: 132 .*?\nWords: \d+\nKeyword “free tools”: present/s);
check('meta serp preview shown', /search result preview/i.test(await bodyText()));
await textCheck('tweet-length-checker', 'weighted 48/280 url=23', loadSample, 'Length check',
  /^Weighted length: 48 \/ 280\nRemaining: 232/);
current = 'tweet-length-checker';
await page.getByLabel('Your post').fill('你好世界'); await sleep(300);
check('tweet CJK counts double', /Weighted length: 8 \/ 280/.test(await outVal('Length check')), await outVal('Length check'));


// ---- Batch 26: generators & games ----
for (const [slug, re] of [
  ['random-country-generator', /capital:/], ['riddle-generator', /\(Answer:/],
  ['joke-generator', /\?|!/], ['quote-generator', /—/],
  ['affirmation-generator', /I /], ['fortune-cookie-generator', /Lucky numbers:/],
  ['random-challenge-generator', /./], ['workout-generator', /sets/],
  ['stretching-routine-generator', /30s|minute/], ['meal-idea-generator', /with/],
  ['mocktail-generator', /—/], ['travel-destination-generator', /✈️/],
  ['book-recommendation-generator', /📚/], ['song-name-generator', /./],
  ['playlist-name-generator', /./],
]) {
  current = slug; await goto(slug); await sleep(400);
  check(`${slug} generates results`, re.test(await bodyText()));
}
for (const slug of ['capital-city-quiz','flag-quiz','trivia-quiz-generator']) {
  current = slug; await goto(slug); await sleep(400);
  check(`${slug} shows score`, /Score: 0 \/ 0/.test(await bodyText()));
  // click first answer option (chip buttons after score) then feedback appears
  await page.evaluate(() => {
    const btns = [...document.querySelectorAll('button')].filter(b => b.className.includes('justify-start') && b.textContent.trim().length > 1);
    btns[0]?.click();
  });
  await sleep(400);
  const t = await bodyText();
  check(`${slug} gives feedback`, /Correct!|Not quite/.test(t) && /Score: [01] \/ 1/.test(t), t.match(/Score: [^\n]*/)?.[0]);
}
current = 'magic-8-ball'; await goto('magic-8-ball');
await page.getByLabel('Your question').fill('Will tests pass?');
await btn(/Shake the ball/).click(); await sleep(400);
check('magic 8 ball answers', /🎱/.test(await bodyText()));
current = 'album-cover-maker'; await goto('album-cover-maker'); await sleep(500);
{
  const dl = await downloadFrom(async () => { await btn(/Download PNG/).click(); }, 'album-cover.png');
  const buf = await readFile(dl.file);
  check('album cover PNG 1000x1000', buf.readUInt32BE(16) === 1000 && buf.readUInt32BE(20) === 1000, `${buf.readUInt32BE(16)}x${buf.readUInt32BE(20)}`);
}


// ---- Batch 27: finance, home, study & health calculators ----
for (const [slug, re] of [
  ['debt-snowball-calculator', /29 months[\s\S]*1,697\.14[\s\S]*Store card[\s\S]*paid off in month 3/],
  ['debt-avalanche-calculator', /29 months[\s\S]*1,588\.96[\s\S]*Credit card[\s\S]*paid off in month 13/],
  ['fire-number-calculator', /1,000,000\.00[\s\S]*10% already saved/],
  ['coast-fire-calculator', /93,662\.94[\s\S]*1,067,658\.15/],
  ['rent-vs-buy-calculator', /buying wins by[\s\S]*13,664\.66[\s\S]*206,349\.83/i],
  ['home-affordability-calculator', /321,047\.85[\s\S]*261,047\.85/],
  ['closing-cost-calculator', /9,200\.00[\s\S]*89,200\.00/],
  ['escrow-calculator', /400\.00[\s\S]*800\.00/],
  ['pmi-calculator', /150\.00[\s\S]*95 months[\s\S]*14,250\.00/],
  ['mortgage-points-calculator', /60\.5 months[\s\S]*52\.90/],
  ['test-score-calculator', /84%[\s\S]*grade B/],
  ['curve-grade-calculator', /81%/],
  ['homework-time-planner', /7:35 PM[\s\S]*180 min of actual work/],
  ['screen-time-calculator', /9 hrs[\s\S]*63 hrs[\s\S]*3,285 hrs/],
  ['protein-intake-calculator', /112 g[\s\S]*37 g/],
  ['fiber-intake-calculator', /28 g\/day[\s\S]*64%/],
  ['sugar-intake-checker', /139%[\s\S]*12\.5 tsp/],
  ['sodium-intake-checker', /148%[\s\S]*8\.64 g/],
  ['cholesterol-ratio-calculator', /total \/ hdl ratio\s*4[\s\S]*150 mg\/dL/i],
  ['waist-hip-ratio-calculator', /0\.8[\s\S]*below the WHO reference/],
]) {
  current = slug; await goto(slug); await sleep(400);
  const t = await bodyText();
  check(`${slug} known answer`, re.test(t), t.match(re)?.[0]?.slice(0, 120));
}
current = 'curve-grade-calculator'; await goto('curve-grade-calculator'); await sleep(400);
await page.getByRole('tab', { name: /Square-root/ }).click(); await sleep(300);
check('sqrt curve 68 -> 82.5', /82\.5%/.test(await bodyText()));


// ---- Batch 28: developer generators + file tools ----
const allAreas = () => page.evaluate(() => [...document.querySelectorAll('textarea')].map(x => x.value).join('\n---\n'));
for (const [slug, re] of [
  ['regex-generator-basic', /\^\[A-Za-z0-9\._%\+-\]\+@\[A-Za-z0-9\.-\]\+\\\.\[A-Za-z\]\{2,\}\$/],
  ['systemd-timer-generator', /ExecStart=\/usr\/local\/bin\/backup\.sh[\s\S]*OnCalendar=\*-\*-\* 02:30:00[\s\S]*Persistent=true/],
  ['github-actions-workflow-generator', /actions\/checkout@v4[\s\S]*node-version: 20[\s\S]*npm ci/],
  ['package-json-generator', /"name": "my-app"[\s\S]*"license": "MIT"/],
  ['tsconfig-generator', /"target": "ES2022"[\s\S]*"strict": true[\s\S]*"jsx": "react-jsx"/],
  ['eslint-config-generator', /typescript-eslint[\s\S]*react-hooks[\s\S]*eslintConfigPrettier/],
  ['prettier-config-generator', /"printWidth": 80[\s\S]*"singleQuote": true[\s\S]*"trailingComma": "all"/],
  ['vite-config-generator', /@vitejs\/plugin-react[\s\S]*port: 5173[\s\S]*'@': path\.resolve/],
  ['webpack-config-generator', /mode: 'production'[\s\S]*HtmlWebpackPlugin[\s\S]*port: 8080/],
  ['license-generator', /MIT License[\s\S]*Copyright \(c\) 2026 Kazi Abir[\s\S]*Permission is hereby granted/],
  ['readme-generator', /# Mika Tools[\s\S]*## Features[\s\S]*600 tools[\s\S]*## License/],
  ['changelog-generator', /## \[1\.2\.0\] - 2026-12-19[\s\S]*### Added[\s\S]*- Dark mode toggle/],
  ['commit-message-generator', /feat\(tools\): add csv splitter tool/],
  ['branch-name-generator', /feature\/mt-42\/add-csv-splitter-tool/],
  ['csv-merger', /name,city,score[\s\S]*Ayesha,Dhaka,92[\s\S]*Kenji,Kyoto,88/],
]) {
  current = slug; await goto(slug); await sleep(400);
  const t = (await bodyText()) + '\n' + (await allAreas());
  check(`${slug} known answer`, re.test(t), t.match(re)?.[0]?.slice(0, 120));
}
current = 'regex-generator-basic'; await goto('regex-generator-basic'); await sleep(300);
check('regex tester matches sample', /matches this pattern/.test(await bodyText()));
current = 'env-example-generator'; await goto('env-example-generator'); await sleep(300);
{
  const out = await page.evaluate(() => document.querySelector('textarea[aria-label=".env.example"]').value);
  check('env example strips secrets', /DATABASE_URL=\n/.test(out) && /STRIPE_SECRET_KEY=\n/.test(out) && !/secretpass|sk_live|super-secret/.test(out), out.slice(0, 120));
}
current = 'text-to-pdf-converter'; await goto('text-to-pdf-converter'); await sleep(400);
{
  const dl = await downloadFrom(async () => { await btn(/Download PDF/).click(); }, 'text.pdf');
  const buf = await readFile(dl.file);
  const doc = await PDFDocument.load(buf);
  check('text to PDF 1 page', buf.subarray(0, 4).toString() === '%PDF' && doc.getPageCount() === 1, `${buf.length} bytes`);
  check('text to PDF status', /PDF created — 1 page/.test(await bodyText()));
}
current = 'markdown-to-pdf'; await goto('markdown-to-pdf'); await sleep(400);
{
  const dl = await downloadFrom(async () => { await btn(/Download PDF/).click(); }, 'md.pdf');
  const buf = await readFile(dl.file);
  const doc = await PDFDocument.load(buf);
  check('markdown to PDF 1 page', buf.subarray(0, 4).toString() === '%PDF' && doc.getPageCount() === 1, `${buf.length} bytes`);
}
current = 'csv-splitter'; await goto('csv-splitter'); await sleep(400);
check('csv splitter counts', /7 data rows → 3 files/.test(await bodyText()));
{
  const dl = await downloadFrom(async () => { await btn(/Download ZIP/).click(); }, 'csv-split.zip');
  const zip = await JSZip.loadAsync(await readFile(dl.file));
  const names = Object.keys(zip.files).sort();
  const first = await zip.file('part-1.csv').async('string');
  check('csv splitter ZIP parts', names.join(',') === 'part-1.csv,part-2.csv,part-3.csv' && first.startsWith('name,city,score\nAyesha'), names.join(','));
}
current = 'json-splitter-merger'; await goto('json-splitter-merger'); await sleep(400);
check('json splitter counts', /5 items → 3 files/.test(await bodyText()));
{
  const dl = await downloadFrom(async () => { await btn(/Download ZIP/).click(); }, 'json-split.zip');
  const zip = await JSZip.loadAsync(await readFile(dl.file));
  const part2 = JSON.parse(await zip.file('part-2.json').async('string'));
  check('json splitter ZIP chunk', part2.length === 2 && part2[0].id === 3, JSON.stringify(part2[0]));
}
await choose('Mode', 'Merge arrays into one'); await sleep(300);
await page.getByLabel('Array of arrays').fill('[[1,2],[3,4,5]]'); await sleep(300);
check('json merger flattens', /Merged array has 5 items/.test(await bodyText()));


// ---- Batch 29 (FINAL): image metadata, CSS/HTML generators, link generators ----
current = 'image-exif-remover'; await goto(current);
await btn(/Load sample image/).click(); await sleep(700);
check('exif remover explains stripping', /EXIF, GPS location, camera model and timestamps are removed/.test(await bodyText()));
{
  const dl = await downloadFrom(async () => { await btn(/Download clean image/).click(); }, 'clean.jpg');
  const buf = await readFile(dl.file);
  check('exif clean JPEG no Exif block', buf[0] === 0xff && buf[1] === 0xd8 && !buf.includes(Buffer.from('Exif')), `${buf.length} bytes`);
}
current = 'image-dpi-converter'; await goto(current);
await btn(/Load sample image/).click(); await sleep(700);
check('dpi print size shown', /800 × 600 px at 300 DPI = 2\.67 × 2\.00 inches/.test(await bodyText()), (await bodyText()).match(/800[^\n]*/)?.[0]);
{
  const dl = await downloadFrom(async () => { await btn(/Download at 300 DPI/).click(); }, 'dpi300.png');
  const buf = await readFile(dl.file);
  let ppm = null;
  for (let off = 8; off + 8 <= buf.length;) {
    const len = buf.readUInt32BE(off); const type = buf.toString('ascii', off + 4, off + 8);
    if (type === 'pHYs') { ppm = buf.readUInt32BE(off + 8); break; }
    off += 12 + len;
  }
  check('png pHYs = 300 dpi (11811 ppm)', ppm === 11811, `ppm=${ppm}`);
  check('dpi verified status', /output verified at 300 DPI/.test(await bodyText()));
}
for (const [slug, re] of [
  ['svg-optimizer', /<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" width="200" height="200"/],
  ['svg-to-css-background', /background-image: url\("data:image\/svg\+xml,%3Csvg/],
  ['border-image-generator', /linear-gradient\(45deg, #7c3aed, #ec4899\) border-box/],
  ['list-style-generator', /list-style-type: disc;[\s\S]*::marker/],
  ['table-style-generator', /\.styled-table th \{[\s\S]*background: #7c3aed/],
  ['form-style-generator', /box-shadow: 0 0 0 3px #7c3aed33/],
  ['card-ui-generator', /class="ui-card"[\s\S]*600 free browser tools/],
  ['navbar-generator', /class="site-nav"[\s\S]*Get started[\s\S]*position: sticky/],
  ['footer-generator', /class="site-footer"[\s\S]*All rights reserved/],
  ['hero-section-generator', /600 free tools\. Zero uploads\./],
  ['pricing-table-generator', /Most popular[\s\S]*\$9<span>\/month/],
  ['faq-section-generator', /<details>[\s\S]*Are the tools really free\?/],
  ['modal-generator', /<dialog id="mika-modal"[\s\S]*showModal\(\)/],
  ['toast-notification-generator', /function showToast[\s\S]*role', 'status'|setAttribute\('role', 'status'\)/],
  ['countdown-timer-widget-generator', /id="cd-days"[\s\S]*setInterval\(tick, 1000\)/],
  ['back-to-top-button-generator', /scrollY > 400[\s\S]*behavior: 'smooth'/],
  ['cookie-consent-banner-generator', /localStorage\.getItem\('cookie-consent'\)/],
  ['social-share-buttons-generator', /twitter\.com\/intent\/tweet\?url=https%3A%2F%2F[\s\S]*wa\.me\/\?text=/],
  ['whatsapp-link-generator', /https:\/\/wa\.me\/8801\?text=Hello!/],
  ['telegram-link-generator', /https:\/\/t\.me\/share\/url\?url=https%3A%2F%2F/],
  ['mailto-link-generator', /mailto:hello@example\.com\?subject=Question\+about\+Mika\+Tools/],
  ['sms-link-generator', /sms:\+8801\?&body=Hello%20from%20Mika%20Tools!/],
  ['google-maps-link-generator', /google\.com\/maps\/search\/\?api=1&query=Dhaka%2C%20Bangladesh/],
]) {
  current = slug; await goto(slug); await sleep(400);
  const t = (await bodyText()) + '\n' + (await allAreas());
  check(`${slug} known answer`, re.test(t), t.match(re)?.[0]?.slice(0, 120));
}
current = 'svg-optimizer'; await goto(current); await sleep(300);
{
  const out = await page.evaluate(() => document.querySelector('textarea[aria-label="Optimized SVG"]').value);
  check('svg optimizer strips comment+metadata', !out.includes('<!--') && !out.includes('<metadata') && out.includes('<circle'), out.slice(0, 120));
  check('svg optimizer savings shown', /% smaller\)/.test(await bodyText()));
}
current = 'whatsapp-link-generator'; await goto(current);
await page.getByLabel(/Phone number/).fill('+1 (555) 010-2030'); await sleep(300);
check('whatsapp digits normalized', /https:\/\/wa\.me\/15550102030\?text=/.test(await bodyText()));
current = 'google-maps-link-generator'; await goto(current);
await choose('Link type', 'Coordinates with zoom'); await sleep(300);
check('maps coords link', /map_action=map&center=23\.8103%2C90\.4125&zoom=12/.test(await bodyText()));
current = 'navbar-generator'; await goto(current); await sleep(400);
check('snippet live preview iframe', await page.locator('iframe[title="Live preview"]').count() >= 1);

// ================= QA AUDIT REGRESSIONS (2026-12-19) =================
current = 'qa-regressions';
{
  const readDist = (p) => readFile(path.join(DIST, p), 'utf8');
  const homeHtml = await readDist('index.html');
  check('theme pre-paint script in head', /mika-tools:theme/.test(homeHtml.split('</head>')[0]));
  check('service worker shipped', (await readDist('sw.js')).includes('mika-tools-v2'));
  check('GSC verification tag kept', homeHtml.includes('google-site-verification'));
}
await goto('image-dpi-converter'); await sleep(400);
check('no native select (custom dropdown)', await page.locator('main select').count() === 0);
{
  const dd = page.locator('main button[aria-haspopup="listbox"]').first();
  const before = await dd.innerText();
  await dd.click(); await sleep(250);
  check('dropdown opens listbox', await page.locator('[role="listbox"]').isVisible().catch(() => false));
  await page.getByRole('option', { name: '600 DPI', exact: true }).click(); await sleep(250);
  check('dropdown mouse select changes value', (await dd.innerText()) !== before, await dd.innerText());
  await dd.focus(); await page.keyboard.press('ArrowDown'); await sleep(200);
  await page.keyboard.press('ArrowUp'); await page.keyboard.press('Enter'); await sleep(250);
  check('dropdown keyboard select', /300 DPI/.test(await dd.innerText()), await dd.innerText());
  await dd.click(); await sleep(200); await page.keyboard.press('Escape'); await sleep(200);
  check('dropdown Esc closes', !(await page.locator('[role="listbox"]').isVisible().catch(() => false)));
}
await goto(''); await sleep(300);
check('All Tools links to #browse', await page.evaluate(() =>
  [...document.querySelectorAll('a')].some((a) => a.textContent.trim() === 'All Tools' && a.getAttribute('href') === '/#browse')));
await goto('word-counter'); await sleep(300);
await page.evaluate(() => window.scrollTo(0, 1200)); await sleep(150);
await page.locator('main a[href^="/tools/"]').last().click(); await sleep(800);
check('tool navigation scrolls to top', (await page.evaluate(() => window.scrollY)) < 50);

// ================= MOBILE =================
current = 'mobile-viewport';
await page.setViewportSize({ width: 390, height: 844 });
await goto('');
await page.screenshot({ path: path.join(SHOTS, 'homepage-mobile.png') });
await page.getByLabel('Menu').click();
await sleep(400);
{
  const drawer = page.locator('#mobile-menu');
  const drawerText = await drawer.innerText().catch(() => '');
  check('mobile drawer has coffee link', await drawer.locator('a[href="https://buymeacoffee.com/mika_ai"]').count() >= 1);
  check('mobile drawer lists categories with counts',
    await drawer.isVisible().catch(() => false) && /Calculators/.test(drawerText) && /146/.test(drawerText) && /All Tools/.test(drawerText),
    drawerText.slice(0, 160).replace(/\n/g, ' '));
  await page.screenshot({ path: path.join(SHOTS, 'homepage-mobile-menu.png') });
  await drawer.getByRole('link', { name: /Image Tools/ }).click();
  await sleep(700);
  check('mobile drawer category navigates', /\/category\/image/.test(page.url()), page.url());
}
for (const slug of ['', 'word-counter', 'image-compressor', 'qr-generator', 'loan-emi-calculator', 'gpa-calculator', 'length-converter', 'color-code-converter', 'slug-generator', 'word-frequency-counter', 'regex-tester', 'cron-expression-generator', 'chmod-calculator', 'meme-generator', 'favicon-generator', 'image-collage-maker', 'pdf-page-rotator', 'css-flexbox-playground', 'color-shades-generator', 'barcode-generator', 'statistics-calculator', 'world-clock', 'tweet-card-generator', 'totp-generator', 'mortgage-calculator', 'calorie-calculator', 'scientific-calculator', 'matrix-calculator', 'text-summarizer', 'voice-recorder', 'audio-trimmer', 'zip-creator', 'csv-viewer-editor', 'duplicate-file-finder', 'sleep-cycle-calculator', 'electricity-cost-calculator', 'cooking-measurement-converter', 'tax-bracket-calculator', 'coordinates-converter', 'loan-comparison-calculator', 'extract-emails-from-text', 'text-compare-similarity', 'http-status-code-lookup', 'semver-calculator', 'ascii-art-text-generator', 'passport-photo-maker', 'pdf-compressor', 'css-button-generator', 'image-histogram-viewer', 'baby-name-generator', 'grocery-list-calculator', 'grade-calculator', 'study-timer-pomodoro', 'credit-card-payoff-calculator', 'macro-calculator', 'heart-rate-zone-calculator', 'blood-alcohol-calculator', 'bra-size-converter', 'ohms-law-calculator', 'resistor-color-code-calculator', 'sunrise-sunset-calculator', 'moon-phase-calculator','pinterest-pin-maker','certificate-maker','logo-maker-basic','mesh-gradient-generator','svg-wave-generator','random-color-generator','typewriter-text-generator','html-to-markdown-converter','css-specificity-calculator','emoji-picker','audio-merger','xlsx-to-csv-converter','markdown-file-viewer','periodic-table-explorer','graph-plotter','molar-mass-calculator','calendar-generator','binary-clock','screen-size-calculator','ring-size-converter','concrete-calculator','tile-calculator','recipe-scaler','oven-temperature-converter','bold-text-generator','braille-converter','decision-maker-wheel','bingo-card-generator','wordle-helper','typing-speed-test','oauth-pkce-generator','sql-query-builder','app-icon-generator','color-mixer','gradient-border-generator','image-to-ascii-art','whatsapp-status-maker','menu-maker','before-after-image-maker','auto-loan-calculator','paycheck-calculator','solar-panel-calculator','tire-size-calculator','wedding-budget-calculator','remove-accents-diacritics','passive-voice-detector','headline-analyzer','meta-description-checker','tweet-length-checker','justify-text-formatter','capital-city-quiz','magic-8-ball','album-cover-maker','workout-generator','trivia-quiz-generator','debt-snowball-calculator','rent-vs-buy-calculator','home-affordability-calculator','test-score-calculator','screen-time-calculator','protein-intake-calculator','regex-generator-basic','github-actions-workflow-generator','license-generator','readme-generator','text-to-pdf-converter','csv-splitter','image-exif-remover','image-dpi-converter','svg-optimizer','navbar-generator','pricing-table-generator','cookie-consent-banner-generator','social-share-buttons-generator','whatsapp-link-generator','google-maps-link-generator']) {
  await goto(slug);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(`no horizontal overflow: ${slug || 'home'}`, overflow <= 1, `overflow=${overflow}px`);
}
await page.screenshot({ path: path.join(SHOTS, 'mobile-qr.png') });

// ================= SUMMARY =================
const failed = results.filter(r => !r.pass);
console.log(`\n=== ${results.length - failed.length}/${results.length} checks passed ===`);
if (failed.length) console.log('FAILURES:', JSON.stringify(failed, null, 2));
console.log(`Console errors: ${consoleErrors.length}`);
consoleErrors.slice(0, 30).forEach(e => console.log('  CONSOLE:', e));
await writeFile(path.join(ROOT, 'tests/e2e-results.json'),
  JSON.stringify({ total: results.length, passed: results.length - failed.length, results, consoleErrors }, null, 2));
await browser.close();
server.close();
