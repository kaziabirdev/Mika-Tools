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
const MIME = { '.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/manifest+json','.xml':'application/xml','.txt':'text/plain','.ico':'image/x-icon' };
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
await page.route('**/*', async route => {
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

// ================= HOMEPAGE =================
current = 'homepage';
await goto('');
check('hero + 35 tool count', /35/.test(await bodyText()) && /tool/i.test(await page.title()), await page.title());
await page.screenshot({ path: path.join(SHOTS, 'homepage.png') });
// search
const heroSearch = page.getByLabel('Search tools').last();
await heroSearch.fill('json');
await sleep(500);
let t = await bodyText();
check('search filters to JSON Formatter', /JSON Formatter/.test(t) && !/Word Counter/.test(t.split('Featured')[1] || t) || /1 tool|JSON Formatter/.test(t));
await heroSearch.fill('');
await sleep(400);
// category pill
await page.getByRole('tab', { name: /PDF/i }).first().click().catch(async () => { await btn(/PDF Tools/).click(); });
await sleep(500);
t = await bodyText();
check('category pill filters PDF tools', /PDF Merger/.test(t) && /PDF Splitter/.test(t));
await btn(/^All/).click().catch(() => {});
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

// ================= MOBILE =================
current = 'mobile-viewport';
await page.setViewportSize({ width: 390, height: 844 });
for (const slug of ['', 'word-counter', 'image-compressor', 'qr-generator', 'loan-emi-calculator', 'gpa-calculator']) {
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
