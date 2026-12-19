import { useEffect, useMemo, useRef, useState } from 'react';
import { CalcError, NumField, Stat, fmtTrim, grid3, num } from '../../components/calc';

// Safe expression parser (no eval): numbers, x, pi, e, + - * / ^, unary minus,
// parentheses, implicit multiplication, sin cos tan asin acos atan sqrt log
// (base 10) ln abs exp floor ceil.
type Tok = { t: 'num' | 'id' | 'op'; v: string };
function tokenize(s: string): Tok[] {
  const toks: Tok[] = []; let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (/\s/.test(ch)) { i++; continue; }
    if (/[0-9.]/.test(ch)) { let v = ''; while (i < s.length && /[0-9.]/.test(s[i])) v += s[i++]; toks.push({ t: 'num', v }); continue; }
    if (/[a-zA-Z]/.test(ch)) { let v = ''; while (i < s.length && /[a-zA-Z]/.test(s[i])) v += s[i++]; toks.push({ t: 'id', v: v.toLowerCase() }); continue; }
    if ('+-*/^(),'.includes(ch)) { toks.push({ t: 'op', v: ch }); i++; continue; }
    throw new Error(`Unexpected character "${ch}".`);
  }
  return toks;
}
const FUNCS: Record<string, (v: number) => number> = {
  sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos, atan: Math.atan,
  sqrt: Math.sqrt, log: Math.log10, ln: Math.log, abs: Math.abs, exp: Math.exp, floor: Math.floor, ceil: Math.ceil,
};
export function compile(expr: string): (x: number) => number {
  const toks = tokenize(expr.replace(/\u2212/g, '-'));
  let pos = 0;
  const peek = () => toks[pos];
  function parseExpr(): (x: number) => number {
    let left = parseTerm();
    while (peek()?.v === '+' || peek()?.v === '-') {
      const op = toks[pos++].v; const right = parseTerm(); const l = left;
      left = (x) => (op === '+' ? l(x) + right(x) : l(x) - right(x));
    }
    return left;
  }
  function parseTerm(): (x: number) => number {
    let left = parseFactor();
    for (;;) {
      const p = peek();
      if (p?.v === '*' || p?.v === '/') {
        pos++; const right = parseFactor(); const l = left;
        left = (x) => (p.v === '*' ? l(x) * right(x) : l(x) / right(x));
      } else if (p && (p.t === 'id' || p.v === '(')) { // implicit multiplication: 2x, 2(x+1), x sin(x)
        const right = parseFactor(); const l = left;
        left = (x) => l(x) * right(x);
      } else break;
    }
    return left;
  }
  function parseFactor(): (x: number) => number {
    if (peek()?.v === '-') { pos++; const f = parseFactor(); return (x) => -f(x); }
    if (peek()?.v === '+') { pos++; return parseFactor(); }
    const base = parseAtom();
    if (peek()?.v === '^') { pos++; const exp = parseFactor(); return (x) => Math.pow(base(x), exp(x)); }
    return base;
  }
  function parseAtom(): (x: number) => number {
    const tok = toks[pos++];
    if (!tok) throw new Error('Expression ends unexpectedly.');
    if (tok.t === 'num') { const v = Number(tok.v); if (!Number.isFinite(v)) throw new Error(`Bad number "${tok.v}".`); return () => v; }
    if (tok.v === '(') { const inner = parseExpr(); if (toks[pos++]?.v !== ')') throw new Error('Missing closing parenthesis.'); return inner; }
    if (tok.t === 'id') {
      if (tok.v === 'x') return (x) => x;
      if (tok.v === 'pi') return () => Math.PI;
      if (tok.v === 'e') return () => Math.E;
      const fn = FUNCS[tok.v];
      if (fn) {
        if (toks[pos++]?.v !== '(') throw new Error(`${tok.v} needs parentheses, e.g. ${tok.v}(x).`);
        const arg = parseExpr();
        if (toks[pos++]?.v !== ')') throw new Error('Missing closing parenthesis.');
        return (x) => fn(arg(x));
      }
      throw new Error(`Unknown name "${tok.v}". Use x, pi, e or sin/cos/sqrt/log…`);
    }
    throw new Error(`Unexpected "${tok.v}".`);
  }
  if (!toks.length) throw new Error('Enter a function, e.g. x^2 - 3x + 2.');
  const f = parseExpr();
  if (pos < toks.length) throw new Error(`Unexpected "${toks[pos].v}" after the expression.`);
  return f;
}

export default function GraphPlotter() {
  const [expr, setExpr] = useState('x^2 - 3x + 2');
  const [minS, setMin] = useState('-10'); const [maxS, setMax] = useState('10'); const [atS, setAt] = useState('2');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const r = useMemo(() => {
    try {
      const f = compile(expr);
      const min = num(minS), max = num(maxS), at = num(atS);
      if (min === null || max === null || max <= min) return { error: 'X range must be increasing numbers.' };
      return { error: null as string | null, f, min, max, at, yAt: at === null ? null : f(at) };
    } catch (e) { return { error: (e as Error).message }; }
  }, [expr, minS, maxS, atS]);
  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas || r.error || !r.f) return;
    const ctx = canvas.getContext('2d'); if (!ctx) return;
    const W = canvas.width, H = canvas.height, { f, min, max } = r;
    // y range from samples (percentile-clamped so asymptotes don't flatten the graph)
    const samples: number[] = [];
    for (let i = 0; i <= 400; i++) { const y = f(min + ((max - min) * i) / 400); if (Number.isFinite(y)) samples.push(y); }
    samples.sort((a, b) => a - b);
    let yMin = samples[Math.floor(samples.length * 0.02)] ?? -10;
    let yMax = samples[Math.floor(samples.length * 0.98)] ?? 10;
    if (yMax - yMin < 1e-9) { yMin -= 1; yMax += 1; }
    const pad = (yMax - yMin) * 0.1; yMin -= pad; yMax += pad;
    const X = (x: number) => ((x - min) / (max - min)) * W;
    const Y = (y: number) => H - ((y - yMin) / (yMax - yMin)) * H;
    ctx.clearRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(128,128,128,0.35)'; ctx.lineWidth = 1;
    if (min < 0 && max > 0) { ctx.beginPath(); ctx.moveTo(X(0), 0); ctx.lineTo(X(0), H); ctx.stroke(); }
    if (yMin < 0 && yMax > 0) { ctx.beginPath(); ctx.moveTo(0, Y(0)); ctx.lineTo(W, Y(0)); ctx.stroke(); }
    ctx.strokeStyle = '#8b5cf6'; ctx.lineWidth = 2.5; ctx.beginPath();
    let pen = false;
    for (let i = 0; i <= 800; i++) {
      const x = min + ((max - min) * i) / 800; const y = f(x);
      if (!Number.isFinite(y) || y < yMin - (yMax - yMin) || y > yMax + (yMax - yMin)) { pen = false; continue; }
      if (!pen) { ctx.moveTo(X(x), Y(y)); pen = true; } else ctx.lineTo(X(x), Y(y));
    }
    ctx.stroke();
    if (r.at !== null && r.at !== undefined && Number.isFinite(r.yAt)) {
      ctx.fillStyle = '#ec4899'; ctx.beginPath(); ctx.arc(X(r.at), Y(r.yAt!), 5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = 'rgba(128,128,128,0.9)'; ctx.font = '12px sans-serif';
    ctx.fillText(`x: ${fmtTrim(min, 2)} … ${fmtTrim(max, 2)}   y: ${fmtTrim(yMin, 2)} … ${fmtTrim(yMax, 2)}`, 8, H - 8);
  }, [r]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <label className="block"><span className="label">Function y = f(x)</span>
          <input aria-label="Function" value={expr} onChange={(e) => setExpr(e.target.value)}
            className="input w-full text-lg" placeholder="x^2 - 3x + 2" autoCapitalize="none" /></label>
        <div className="flex flex-wrap gap-2">
          {['x^2 - 3x + 2','sin(x)','cos(x) * x','1/x','sqrt(x)','2^x','log(x)','abs(x) - 2'].map((f) => (
            <button key={f} type="button" className="chip" onClick={() => setExpr(f)}>{f}</button>
          ))}
        </div>
        <div className={grid3}>
          <NumField label="x from" value={minS} onChange={setMin} />
          <NumField label="x to" value={maxS} onChange={setMax} />
          <NumField label="Evaluate at x =" value={atS} onChange={setAt} />
        </div>
        <p className="text-sm opacity-70">Supports + − * / ^, parentheses, implicit multiplication (2x), pi, e, sin, cos, tan, sqrt, log (base 10), ln, abs, exp. Parsed safely — no code is executed.</p>
      </div>
      <CalcError message={r.error} />
      {!r.error && (
        <div className="panel space-y-4">
          <canvas ref={canvasRef} width={720} height={420} className="w-full rounded-xl border border-neutral-200 dark:border-neutral-800" role="img" aria-label={`Graph of y = ${expr}`} />
          {r.at !== null && r.at !== undefined && (
            <Stat hero label={`f(${fmtTrim(r.at, 4)})`} value={Number.isFinite(r.yAt) ? fmtTrim(r.yAt!, 6) : 'undefined'} sub={`y = ${expr}`} />
          )}
        </div>
      )}
    </div>
  );
}
