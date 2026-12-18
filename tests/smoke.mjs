/* Optional DOM smoke test. Requires jsdom:  npm install --no-save jsdom && node tests/smoke.mjs */
import fs from 'node:fs';
import path from 'node:path';
import { JSDOM } from 'jsdom';

const ROOT = new URL('..', import.meta.url).pathname.replace(/\/$/, '');
let pass = 0, fail = 0;
const failures = [];
function check(name, cond, extra='') {
  if (cond) { pass++; } else { fail++; failures.push(name + ' ' + extra); console.log('FAIL', name, extra); }
}
function loadPage(rel, { runLocalScripts = true } = {}) {
  let html = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  const scriptSrcs = [...html.matchAll(/<script[^>]+src="([^"]+)"[^>]*><\/script>/g)].map(m => m[1]);
  const inline = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  html = html.replace(/<script[\s\S]*?<\/script>/g, '');
  const dom = new JSDOM(html, {
    url: 'https://kaziabirdev.github.io/Mika-Tools/' + rel,
    runScripts: 'dangerously', pretendToBeVisual: true,
  });
  const { window } = dom;
  window.matchMedia = window.matchMedia || (() => ({ matches: false, addEventListener() {} }));
  window.URL.createObjectURL = () => 'blob:fake';
  window.URL.revokeObjectURL = () => {};
  window.HTMLCanvasElement.prototype.getContext = function () {
    return new Proxy({}, { get: (t, p) => {
      if (p === 'canvas') return this;
      if (p === 'measureText') return () => ({ width: 10 });
      if (p === 'getImageData') return (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h });
      if (p === 'createLinearGradient' || p === 'createRadialGradient') return () => ({ addColorStop() {} });
      return typeof p === 'string' ? (() => {}) : undefined;
    }, set: () => true });
  };
  window.HTMLCanvasElement.prototype.toBlob = function (cb) { cb(new window.Blob(['x'], { type: 'image/png' })); };
  window.HTMLCanvasElement.prototype.toDataURL = () => 'data:image/png;base64,iVBORw0KGgo=';
  if (runLocalScripts) {
    for (const src of scriptSrcs) {
      if (/^https?:/.test(src)) continue;
      const file = path.normalize(path.join(ROOT, path.dirname(rel), src));
      try { window.eval(fs.readFileSync(file, 'utf8')); }
      catch (e) { check(`${rel} script ${src}`, false, e.message); }
    }
    for (const code of inline) {
      try { window.eval(code); } catch (e) { check(`${rel} inline script`, false, e.message); }
    }
  }
  return dom;
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* Homepage */
{
  const dom = loadPage('index.html');
  const d = dom.window.document;
  await sleep(50);
  const cards = d.querySelectorAll('#library .card');
  check('home renders 55 cards', cards.length === 55, 'got ' + cards.length);
  check('home featured 6', d.querySelectorAll('#featured-grid .card').length === 6);
  check('home count text', /55 tools/.test(d.getElementById('result-count').textContent), d.getElementById('result-count').textContent);
  const search = d.getElementById('search');
  search.value = 'qr'; search.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  const filtered = d.querySelectorAll('#library .card').length;
  check('search filters', filtered >= 1 && filtered < 55, 'got ' + filtered);
  search.value = 'zzzznope'; search.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  check('no-results shown', d.getElementById('no-results').style.display === 'block');
  search.value = ''; search.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  // category chip
  const chips = [...d.querySelectorAll('#filters .chip')];
  const calc = chips.find(c => c.textContent === 'Calculators');
  calc.click();
  check('category filter calculators=10', d.querySelectorAll('#library .card').length === 10,
    'got ' + d.querySelectorAll('#library .card').length);
  // language toggle
  d.getElementById('lang-btn').click();
  check('bn lang applied', d.documentElement.lang === 'bn');
  check('bn card title', [...d.querySelectorAll('#library .card h3')].some(h => /[\u0980-\u09FF]/.test(h.textContent)));
  d.getElementById('lang-btn').click();
  check('en lang back', d.documentElement.lang === 'en');
  // theme toggle
  const before = d.documentElement.getAttribute('data-theme');
  d.getElementById('theme-btn').click();
  check('theme toggles', d.documentElement.getAttribute('data-theme') !== before);
  // palette
  d.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }));
  await sleep(20);
  const pal = d.querySelector('.palette-overlay');
  check('palette opens', pal && pal.style.display === 'flex');
  check('palette items', d.querySelectorAll('.palette-item').length > 0);
  dom.window.close();
}

/* Every tool page renders */
const tools = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/tools.json'), 'utf8'));
for (const t of tools) {
  if (t.href) continue;
  const dom = loadPage(`tools/${t.slug}.html`);
  const d = dom.window.document;
  await sleep(5);
  const app = d.getElementById('app');
  check(`${t.slug} renders`, app && app.children.length > 0);
  let err = app && app.querySelector('.status.error');
  if (err && /not supported in this browser|secure context/.test(err.textContent)) err = null; // graceful unsupported message
  check(`${t.slug} no load error`, !err, err ? err.textContent : '');
  check(`${t.slug} share btn`, !!d.getElementById('share-btn'));
  dom.window.close();
}

/* Interactive spot checks */
async function toolPage(slug) {
  const dom = loadPage(`tools/${slug}.html`);
  await sleep(10);
  return dom;
}
{
  const dom = await toolPage('word-counter'); const d = dom.window.document;
  const ta = d.querySelector('#app textarea');
  ta.value = 'Hello world. Hello Mika!'; ta.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  check('word-counter counts', /4Words/.test(d.getElementById('app').textContent.replace(/\s+/g,'')));
  dom.window.close();
}
{
  const dom = await toolPage('age-calculator'); const d = dom.window.document;
  const date = d.querySelector('#app input[type="date"]');
  date.value = '2000-06-15'; date.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  date.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
  check('age calc result', /26|25/.test(d.getElementById('app').textContent), d.getElementById('app').textContent.slice(0, 200));
  dom.window.close();
}
{
  const dom = await toolPage('json-formatter'); const d = dom.window.document;
  const tas = d.querySelectorAll('#app textarea');
  tas[0].value = '{"b":1}'; tas[0].dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  const btns = [...d.querySelectorAll('#app button')];
  const fmtBtn = btns.find(b => /format/i.test(b.textContent));
  if (fmtBtn) fmtBtn.click();
  await sleep(10);
  check('json formatter output', [...tas].some(t => t.value.includes('"b": 1')));
  dom.window.close();
}
{
  const dom = await toolPage('uuid-generator'); const d = dom.window.document;
  const btns = [...d.querySelectorAll('#app button')];
  const gen = btns.find(b => /generate/i.test(b.textContent));
  if (gen) gen.click();
  await sleep(10);
  check('uuid generated', /[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}/.test(d.getElementById('app').textContent + [...d.querySelectorAll('#app textarea')].map(t => t.value).join(' ')));
  dom.window.close();
}

/* Password page */
{
  const dom = loadPage('password.html'); const d = dom.window.document;
  await sleep(20);
  const out = d.querySelector('input[readonly], #password-output, .password-box input');
  const val = out ? out.value : '';
  check('password generated 16', val.length === 16, val);
  check('password classes', /[A-Z]/.test(val) && /[a-z]/.test(val) && /[0-9]/.test(val));
  dom.window.close();
}
/* QR page */
{
  const dom = loadPage('qrcode.html'); const d = dom.window.document;
  await sleep(50);
  const dl = [...d.querySelectorAll('button')].find(b => /download/i.test(b.textContent));
  check('qr download disabled when empty', dl && dl.disabled);
  const input = d.querySelector('textarea, input[type="text"], input[type="url"]');
  input.value = 'https://example.com';
  input.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  await sleep(350);
  check('qr download enabled with text', dl && !dl.disabled);
  input.value = '';
  input.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  await sleep(350);
  check('qr stale cleared', dl && dl.disabled);
  dom.window.close();
}

console.log(`\nSMOKE: ${pass} passed, ${fail} failed`);
if (failures.length) console.log(failures.join('\n'));
process.exit(fail ? 1 : 0);
