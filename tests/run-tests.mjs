/* Unit tests for Mika Tools pure logic. Run: node tests/run-tests.mjs */
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert';
import { webcrypto } from 'node:crypto';

/* Minimal browser stubs so modules load in Node */
const sandbox = {
  console, setTimeout, clearTimeout, URL, Blob, TextEncoder, TextDecoder,
  crypto: webcrypto,
  navigator: {},
  localStorage: { getItem: () => null, setItem: () => {} },
  document: {
    readyState: 'complete',
    getElementById: () => null,
    createElement: () => ({ style: {}, classList: { add() {}, remove() {} }, appendChild() {}, setAttribute() {}, addEventListener() {} }),
    addEventListener: () => {},
    body: { getAttribute: () => null, appendChild: () => {} },
  },
  location: { protocol: 'file:' },
};
sandbox.window = sandbox;
sandbox.globalThis = sandbox;
vm.createContext(sandbox);

const files = ['assets/core.js', 'assets/tools-image.js', 'assets/tools-text.js',
  'assets/tools-calc.js', 'assets/tools-dev.js', 'assets/tools-extra.js'];
for (const f of files) {
  if (!fs.existsSync(f)) { console.error('MISSING', f); process.exit(1); }
  vm.runInContext(fs.readFileSync(f, 'utf8'), sandbox, { filename: f });
}
const P = sandbox.Mika.pure;
const tools = sandbox.Mika.tools;
let passed = 0, failed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log('ok  ', name); }
  catch (e) { failed++; console.log('FAIL', name, '-', e.message); }
}
const approx = (a, b, eps = 0.01) => Math.abs(a - b) <= eps;

/* Registry: 53 module tools (QR + Password are standalone pages) */
test('registry has 53 module tools', () => assert.equal(Object.keys(tools).length, 53));

/* Text */
test('countWords', () => {
  const s = P.countWords('Hello world. Hello Mika Tools!');
  assert.equal(s.words, 5); assert.equal(s.sentences, 2);
});
test('convertCase', () => {
  assert.equal(P.convertCase('hello world', 'upper'), 'HELLO WORLD');
  assert.equal(P.convertCase('hello world', 'title'), 'Hello World');
  assert.equal(P.convertCase('hello world', 'camel'), 'helloWorld');
  assert.equal(P.convertCase('hello world', 'snake'), 'hello_world');
});
test('removeDuplicateLines', () => {
  assert.equal(P.removeDuplicateLines('a\nb\na\nc\nb', {}).trim(), 'a\nb\nc');
});
test('reverseText', () => assert.equal(P.reverseText('abc', 'chars'), 'cba'));
test('upsideDown roundtrip-ish', () => assert.ok(P.upsideDown('hello').length === 5));
test('repeatText', () => assert.equal(P.repeatText('ab', 3, '-'), 'ab-ab-ab'));
test('removeEmoji', () => assert.equal(P.removeEmoji('hi 😀 there 🎉!').replace(/\s+/g, ' ').trim(), 'hi there !'));
test('loremIpsum words', () => assert.equal(P.loremIpsum(10, 'words').trim().split(/\s+/).length, 10));
test('fancyText changes text', () => assert.notEqual(P.fancyText('Hello123', 'bold'), 'Hello123'));

/* Calculators */
test('bmi', () => { const r = P.bmi(70, 1.75); assert.ok(approx(r.bmi ?? r, 22.86, 0.05)); });
test('emi', () => {
  const r = P.emi(100000, 12, 12);
  assert.ok(approx(r.emi, 8884.88, 1)); assert.ok(r.totalInterest > 6000 && r.totalInterest < 7000);
});
test('emi zero rate', () => assert.ok(approx(P.emi(12000, 0, 12).emi, 1000)));
test('percentage', () => {
  assert.ok(approx(P.percentage('of', 20, 150), 30));
  assert.ok(approx(P.percentage('change', 100, 125), 25));
});
test('gstVat add/remove roundtrip', () => {
  const added = P.gstVat(100, 18, 'add');
  const gross = added.gross ?? added.total ?? added;
  const removed = P.gstVat(gross, 18, 'remove');
  assert.ok(approx(removed.net ?? removed.base ?? removed, 100, 0.01));
});
test('discount', () => {
  const r = P.discount(1000, 20, 0, 0);
  assert.ok(approx(r.final ?? r.finalPrice ?? r, 800));
});
test('loveScore deterministic 0-100', () => {
  const a = P.loveScore('Abir', 'Mika'), b = P.loveScore('Mika', 'Abir');
  assert.equal(a, b); assert.ok(a >= 0 && a <= 100);
});
test('daysBetween', () => assert.equal(P.daysBetween('2026-01-01', '2026-01-31', false), 30));
test('ageFromDob', () => {
  const r = P.ageFromDob('2000-06-15', '2026-06-15');
  assert.equal(r.years, 26); assert.equal(r.months ?? 0, 0);
});

/* Developer */
test('html encode/decode', () => {
  assert.equal(P.htmlEncode('<a href="x">&'), '&lt;a href=&quot;x&quot;&gt;&amp;');
  assert.equal(P.htmlDecode('&lt;b&gt;&amp;'), '<b>&');
});
test('url encode/decode', () => {
  assert.equal(P.urlDecode(P.urlEncode('a b&c=d', 'component'), 'component'), 'a b&c=d');
});
test('formatJson + invalid throws', () => {
  assert.equal(P.formatJson('{"b":1,"a":2}', 2, true), '{\n  "a": 2,\n  "b": 1\n}');
  assert.throws(() => P.formatJson('{bad', 2, false));
});
test('no naive minifier fallbacks', () => {
  assert.equal(P.minifyCss, undefined); assert.equal(P.minifyJsBasic, undefined);
  assert.equal(P.minifyHtml, undefined); assert.equal(P.markdownBasic, undefined);
  assert.equal(typeof P.minifyCssAsync, 'function'); assert.equal(typeof P.minifyJsAsync, 'function');
  assert.equal(typeof P.minifyHtmlAsync, 'function'); assert.equal(typeof P.markdownToHtmlAsync, 'function');
});
test('metaTags', () => assert.ok(P.metaTags({ title: 'T', description: 'D' }).includes('<title>T</title>')));
test('robotsTxt', () => assert.ok(P.robotsTxt({ userAgent: '*', disallow: ['/admin'] }).includes('Disallow: /admin')));

/* Image pure helpers */
test('hex/rgb/hsl helpers', () => {
  assert.deepEqual({ ...P.hexToRgb('#ff0080') }, { r: 255, g: 0, b: 128 });
  assert.equal(P.rgbToHex(255, 0, 128).toLowerCase(), '#ff0080');
});
test('fitDimensions', () => {
  const r = P.fitDimensions(4000, 2000, 1000, 1000);
  assert.equal(r.width, 1000); assert.equal(r.height, 500);
});
test('icoFromPngs header', () => {
  const png = new Uint8Array([137, 80, 78, 71]);
  const ico = new Uint8Array(P.icoFromPngs([{ width: 16, height: 16, data: png }]));
  assert.equal(ico[0], 0); assert.equal(ico[2], 1); assert.equal(ico[4], 1); // reserved, type=icon, count=1
});

/* Trending */


/* Password logic lives in password.html — extract and test its pure functions */
test('password generation properties', () => {
  const html = fs.readFileSync('password.html', 'utf8');
  assert.ok(!html.includes('Math.random'), 'password.html must not use Math.random');
  assert.ok(html.includes('crypto.getRandomValues'), 'must use crypto.getRandomValues');
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join('\n');
  const s2 = { console, crypto: webcrypto, document: sandbox.document, navigator: {}, setTimeout, clearTimeout };
  s2.window = s2; vm.createContext(s2);
  try { vm.runInContext(scripts, s2); } catch (e) { /* DOM wiring may fail; pure fns defined before wiring */ }
  const gen = s2.MikaPure && s2.MikaPure.generatePassword;
  assert.ok(gen, 'MikaPure.generatePassword exposed');
  for (let i = 0; i < 200; i++) {
    const pw = gen({ length: 16, upper: true, lower: true, numbers: true, symbols: true });
    assert.equal(pw.length, 16);
    assert.ok(/[A-Z]/.test(pw) && /[a-z]/.test(pw) && /[0-9]/.test(pw) && /[^A-Za-z0-9]/.test(pw), 'all classes present: ' + pw);
  }
  const digits = gen({ length: 12, upper: false, lower: false, numbers: true, symbols: false });
  assert.ok(/^[0-9]{12}$/.test(digits));
});


/* Extra tools */
test('convertUnit', () => {
  assert.ok(approx(P.convertUnit('length', 1, 'km', 'm'), 1000));
  assert.ok(approx(P.convertUnit('temperature', 100, 'c', 'f'), 212));
  assert.ok(approx(P.convertUnit('weight', 1, 'kg', 'lb'), 2.20462, 0.001));
});
test('base64 text utf8', () => {
  assert.equal(P.base64DecodeText(P.base64EncodeText('হ্যালো 🌍')), 'হ্যালো 🌍');
});
test('diffLines', () => {
  const d = P.diffLines('a\nb\nc', 'a\nx\nc');
  assert.ok(d.some(x => x.type === 'remove' && x.text === 'b'));
  assert.ok(d.some(x => x.type === 'add' && x.text === 'x'));
});
test('slugify', () => assert.equal(P.slugify('Hello World! 2026'), 'hello-world-2026'));
test('gradientCss', () => assert.ok(P.gradientCss({type:'linear',angle:90,stops:[{color:'#ff0080',pos:0},{color:'#7928ca',pos:100}]}).includes('linear-gradient(90deg')));
test('uuid format', () => assert.ok(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(P.uuid())));
test('hashText sha256', async () => {});
const hashHex = await P.hashText('abc', 'SHA-256');
test('hashText value', () => assert.equal(hashHex, 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'));
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
