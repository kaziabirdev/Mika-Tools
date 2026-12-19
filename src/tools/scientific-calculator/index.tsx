import { useMemo, useState } from 'react';
import { CalcError, ModeTabs, ResultPanel, Stat, fmtTrim } from '../../components/calc';

// Safe recursive-descent expression parser — no eval, no Function constructor.
function evaluate(src: string, deg: boolean): number {
  const s = src.replace(/\s+/g, '').replace(/π/g, 'pi').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
  let i = 0;
  const peek = () => s[i];
  const angle = (x: number) => (deg ? (x * Math.PI) / 180 : x);
  const unangle = (x: number) => (deg ? (x * 180) / Math.PI : x);
  const FUNCS: Record<string, (x: number) => number> = {
    sin: (x) => Math.sin(angle(x)), cos: (x) => Math.cos(angle(x)), tan: (x) => Math.tan(angle(x)),
    asin: (x) => unangle(Math.asin(x)), acos: (x) => unangle(Math.acos(x)), atan: (x) => unangle(Math.atan(x)),
    ln: Math.log, log: Math.log10, log2: Math.log2, sqrt: Math.sqrt, cbrt: Math.cbrt,
    abs: Math.abs, exp: Math.exp, floor: Math.floor, ceil: Math.ceil, round: Math.round,
  };
  function parseExpr(): number {
    let v = parseTerm();
    while (peek() === '+' || peek() === '-') { const op = s[i++]; const r = parseTerm(); v = op === '+' ? v + r : v - r; }
    return v;
  }
  function parseTerm(): number {
    let v = parseFactor();
    for (;;) {
      if (peek() === '*' || peek() === '/' || peek() === '%') { const op = s[i++]; const r = parseFactor(); v = op === '*' ? v * r : op === '/' ? v / r : v % r; }
      else if (peek() === '(' || /[a-z]/.test(peek() ?? '')) { v = v * parseFactor(); } // implicit multiplication
      else break;
    }
    return v;
  }
  function parseFactor(): number {
    if (peek() === '-') { i++; return -parseFactor(); }
    if (peek() === '+') { i++; return parseFactor(); }
    const base = parseAtom();
    if (peek() === '^') { i++; return Math.pow(base, parseFactor()); } // right-associative
    return base;
  }
  function parseAtom(): number {
    if (peek() === '(') { i++; const v = parseExpr(); if (peek() !== ')') throw new Error('Missing closing parenthesis.'); i++; return v; }
    const numMatch = /^[0-9]*\.?[0-9]+([eE][+-]?[0-9]+)?/.exec(s.slice(i));
    if (numMatch) { i += numMatch[0].length; return Number(numMatch[0]); }
    const nameMatch = /^[a-z][a-z0-9]*/.exec(s.slice(i));
    if (nameMatch) {
      const name = nameMatch[0]; i += name.length;
      if (name === 'pi') return Math.PI;
      if (name === 'e') return Math.E;
      if (name === 'tau') return Math.PI * 2;
      const fn = FUNCS[name];
      if (!fn) throw new Error(`Unknown function or constant: ${name}`);
      if (peek() !== '(') throw new Error(`${name} needs parentheses, e.g. ${name}(x).`);
      i++; const arg = parseExpr();
      if (peek() !== ')') throw new Error('Missing closing parenthesis.');
      i++; return fn(arg);
    }
    throw new Error(peek() ? `Unexpected character: ${peek()}` : 'Unexpected end of expression.');
  }
  if (!s) throw new Error('Enter an expression.');
  const v = parseExpr();
  if (i < s.length) throw new Error(`Unexpected trailing input: ${s.slice(i)}`);
  if (!Number.isFinite(v)) throw new Error('Result is not a finite number (check division by zero or domain).');
  return v;
}

export default function ScientificCalculator() {
  const [expr, setExpr] = useState('2 + 3 * sin(30)');
  const [mode, setMode] = useState<'deg' | 'rad'>('deg');
  const r = useMemo(() => {
    try { return { error: null as string | null, value: evaluate(expr, mode === 'deg') }; }
    catch (e) { return { error: e instanceof Error ? e.message : 'Invalid expression.', value: null }; }
  }, [expr, mode]);
  const keys = ['sin(', 'cos(', 'tan(', 'ln(', 'log(', 'sqrt(', 'pi', 'e', '^', '(', ')', '%'];
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <label className="block">
          <span className="label">Expression</span>
          <input aria-label="Expression" value={expr} onChange={(e) => setExpr(e.target.value)}
            className="input w-full font-mono text-lg" placeholder="e.g. sqrt(144) + 2^10" />
        </label>
        <div className="flex flex-wrap items-center gap-2">
          {keys.map((k) => (
            <button key={k} type="button" className="chip font-mono" onClick={() => setExpr((v) => v + k)}>{k}</button>
          ))}
        </div>
        <ModeTabs value={mode} onChange={setMode} options={[{ value: 'deg', label: 'Degrees' }, { value: 'rad', label: 'Radians' }]} />
        <p className="text-sm opacity-70">Supports + − × ÷ % ^, parentheses, implicit multiplication (2pi), sin/cos/tan and inverses, ln, log, log2, sqrt, cbrt, abs, exp, floor, ceil, round, pi, e, tau. Parsed safely — no eval.</p>
      </div>
      <CalcError message={r.error} />
      {!r.error && r.value !== null && (
        <ResultPanel copyText={`${expr} = ${fmtTrim(r.value, 10)}`}>
          <Stat hero label={expr} value={fmtTrim(r.value, 10)} sub={mode === 'deg' ? 'Trigonometry in degrees' : 'Trigonometry in radians'} />
        </ResultPanel>
      )}
    </div>
  );
}
