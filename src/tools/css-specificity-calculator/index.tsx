import { useMemo, useState } from 'react';
import { Field, Stat } from '../../components/devtool';

type Spec = [number, number, number];

/** Specificity of one complex selector, per CSS Selectors Level 4. */
export function specificity(selector: string): Spec {
  let s = selector.trim();
  // :where(...) contributes 0; :is/:not/:has/:matches contribute their most specific argument.
  const functional = /:(is|not|has|matches|where)\(/i;
  let extra: Spec = [0, 0, 0];
  let m: RegExpExecArray | null;
  while ((m = functional.exec(s))) {
    const start = m.index + m[0].length;
    let depth = 1, i = start;
    while (i < s.length && depth > 0) { if (s[i] === '(') depth++; else if (s[i] === ')') depth--; i++; }
    const inner = s.slice(start, i - 1);
    if (m[1].toLowerCase() !== 'where') {
      const parts = splitTop(inner).map(specificity);
      const best = parts.sort((a, b) => cmp(b, a))[0] ?? [0, 0, 0];
      extra = [extra[0] + best[0], extra[1] + best[1], extra[2] + best[2]];
    }
    s = s.slice(0, m.index) + ' ' + s.slice(i);
  }
  const ids = (s.match(/#[\w-]+/g) ?? []).length;
  const attrs = (s.match(/\[[^\]]*\]/g) ?? []).length;
  const noAttrs = s.replace(/\[[^\]]*\]/g, ' ');
  const classes = (noAttrs.match(/\.[\w-]+/g) ?? []).length;
  const pseudoEls = (noAttrs.match(/::[\w-]+/g) ?? []).length;
  const pseudoCls = (noAttrs.replace(/::[\w-]+/g, ' ').match(/:[\w-]+(\([^)]*\))?/g) ?? []).length;
  const rest = noAttrs
    .replace(/#[\w-]+/g, ' ').replace(/\.[\w-]+/g, ' ')
    .replace(/::?[\w-]+(\([^)]*\))?/g, ' ')
    .replace(/[>+~*]/g, ' ');
  const elements = rest.split(/\s+/).filter((t) => /^[A-Za-z][\w-]*$/.test(t)).length;
  return [ids + extra[0], classes + attrs + pseudoCls + extra[1], elements + pseudoEls + extra[2]];
}

function splitTop(s: string): string[] {
  const parts: string[] = []; let depth = 0, cur = '';
  for (const ch of s) {
    if (ch === '(' || ch === '[') depth++;
    if (ch === ')' || ch === ']') depth--;
    if (ch === ',' && depth === 0) { parts.push(cur); cur = ''; } else cur += ch;
  }
  if (cur.trim()) parts.push(cur);
  return parts;
}
const cmp = (a: Spec, b: Spec) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2];

export default function CssSpecificity() {
  const [input, setInput] = useState('#nav .menu li a:hover');
  const rows = useMemo(() => splitTop(input).map((sel) => ({ sel: sel.trim(), spec: specificity(sel) }))
    .filter((r) => r.sel), [input]);
  const winner = rows.length > 1 ? [...rows].sort((a, b) => cmp(b.spec, a.spec))[0] : null;

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <Field label="CSS selector(s)" hint="Separate several selectors with commas to compare them. :is()/:not()/:has() use their most specific argument; :where() counts as zero (Selectors Level 4).">
          <input aria-label="CSS selector" className="input w-full font-mono" value={input}
            onChange={(e) => setInput(e.target.value)} placeholder="#id .class element:hover" />
        </Field>
        {rows.map((r, i) => (
          <div key={i} className="space-y-3">
            <p className="break-all font-mono text-sm font-semibold">{r.sel}
              {winner && r === winner && <span className="ml-2 rounded-full bg-emerald-100 px-2 py-0.5 text-xs text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">wins</span>}
            </p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Stat label="Specificity (a, b, c)" value={`${r.spec[0]}, ${r.spec[1]}, ${r.spec[2]}`} />
              <Stat label="a — IDs" value={r.spec[0]} />
              <Stat label="b — classes / attrs / pseudo-classes" value={r.spec[1]} />
              <Stat label="c — elements / pseudo-elements" value={r.spec[2]} />
            </div>
          </div>
        ))}
        <p className="text-sm opacity-70">Higher a wins first, then b, then c. Equal specificity: the later rule in the stylesheet wins. Inline styles beat selectors; !important beats inline styles.</p>
      </div>
    </div>
  );
}
