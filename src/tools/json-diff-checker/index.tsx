import { useMemo, useState } from 'react';
import { CalcError, grid2 } from '../../components/calc';
import { CopyButton } from '../../components/ui/primitives';

interface Diff { path: string; kind: 'added' | 'removed' | 'changed'; before?: string; after?: string }
function diff(a: unknown, b: unknown, path: string, out: Diff[]) {
  if (JSON.stringify(a) === JSON.stringify(b)) return;
  const bothObj = a && b && typeof a === 'object' && typeof b === 'object';
  if (!bothObj) { out.push({ path, kind: 'changed', before: JSON.stringify(a), after: JSON.stringify(b) }); return; }
  const keys = new Set([...Object.keys(a as object), ...Object.keys(b as object)]);
  for (const k of keys) {
    const p = Array.isArray(a) || Array.isArray(b) ? `${path}[${k}]` : `${path}.${k}`;
    const av = (a as Record<string, unknown>)[k], bv = (b as Record<string, unknown>)[k];
    if (!(k in (a as object))) out.push({ path: p, kind: 'added', after: JSON.stringify(bv) });
    else if (!(k in (b as object))) out.push({ path: p, kind: 'removed', before: JSON.stringify(av) });
    else diff(av, bv, p, out);
  }
}

export default function JsonDiffChecker() {
  const [left, setLeft] = useState('{\n  "name": "Mika",\n  "tools": 195,\n  "tags": ["free", "private"]\n}');
  const [right, setRight] = useState('{\n  "name": "Mika Tools",\n  "tools": 215,\n  "tags": ["free", "private", "fast"],\n  "new": true\n}');
  const r = useMemo(() => {
    let a: unknown, b: unknown;
    try { a = JSON.parse(left); } catch (e) { return { error: `Left JSON is invalid: ${(e as Error).message}` }; }
    try { b = JSON.parse(right); } catch (e) { return { error: `Right JSON is invalid: ${(e as Error).message}` }; }
    const out: Diff[] = []; diff(a, b, '$', out);
    return { error: null, diffs: out };
  }, [left, right]);

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid2}>
          <label className="block"><span className="label">Original JSON</span>
            <textarea aria-label="Original JSON" value={left} onChange={(e) => setLeft(e.target.value)} rows={9} className="input w-full font-mono text-sm" /></label>
          <label className="block"><span className="label">Changed JSON</span>
            <textarea aria-label="Changed JSON" value={right} onChange={(e) => setRight(e.target.value)} rows={9} className="input w-full font-mono text-sm" /></label>
        </div>
        <CalcError message={r.error} />
        {!r.error && r.diffs && (
          <>
            <p className="font-semibold">{r.diffs.length === 0 ? 'No differences — the JSON values are identical.' : `${r.diffs.length} difference${r.diffs.length > 1 ? 's' : ''} found`}</p>
            <ul className="space-y-1 font-mono text-sm">
              {r.diffs.map((d, i) => (
                <li key={i} className={`rounded-lg px-3 py-2 ${d.kind === 'added' ? 'bg-emerald-500/10' : d.kind === 'removed' ? 'bg-red-500/10' : 'bg-amber-500/10'}`}>
                  <strong>{d.path}</strong> {d.kind}
                  {d.before !== undefined && <> : {d.before}</>}
                  {d.after !== undefined && <> → {d.after}</>}
                </li>
              ))}
            </ul>
            {r.diffs.length > 0 && (
              <CopyButton label="Copy diff" text={r.diffs.map((d) => `${d.path} ${d.kind}${d.before !== undefined ? ' ' + d.before : ''}${d.after !== undefined ? ' -> ' + d.after : ''}`).join('\n')} />
            )}
          </>
        )}
      </div>
    </div>
  );
}
