import { useMemo, useState } from 'react';
import { Stat } from '../../components/calc';
import { TextIO } from '../../components/texttool';

const SAMPLE = '{\n  "store": {\n    "book": [\n      { "title": "Mika Guide", "price": 10 },\n      { "title": "Browser Tools", "price": 20 }\n    ],\n    "name": "Mika Store"\n  }\n}';

/** Small JSONPath subset: $, .key, ['key'], [index], [*], ..key (recursive). */
function query(root: unknown, path: string): unknown[] {
  if (!path.startsWith('$')) throw new Error('Path must start with $');
  let nodes: unknown[] = [root];
  let i = 1;
  const child = (node: unknown, key: string): unknown[] =>
    node && typeof node === 'object' && !Array.isArray(node) &&
    key in (node as Record<string, unknown>)
      ? [(node as Record<string, unknown>)[key]] : [];
  const recursive = (node: unknown, key: string, out: unknown[]) => {
    if (Array.isArray(node)) node.forEach((n) => recursive(n, key, out));
    else if (node && typeof node === 'object') {
      for (const [k, v] of Object.entries(node as Record<string, unknown>)) {
        if (k === key) out.push(v);
        recursive(v, key, out);
      }
    }
  };
  while (i < path.length) {
    if (path.startsWith('..', i)) {
      const m = /^\.\.([A-Za-z_$][A-Za-z0-9_$]*|\*)/.exec(path.slice(i));
      if (!m) throw new Error(`Invalid recursive segment at position ${i}`);
      const out: unknown[] = [];
      nodes.forEach((n) => recursive(n, m[1], out));
      nodes = out;
      i += m[0].length;
    } else if (path[i] === '.') {
      const m = /^\.([A-Za-z_$][A-Za-z0-9_$]*|\*)/.exec(path.slice(i));
      if (!m) throw new Error(`Invalid segment at position ${i}`);
      nodes = m[1] === '*'
        ? nodes.flatMap((n) => (n && typeof n === 'object' ? Object.values(n as object) : []))
        : nodes.flatMap((n) => child(n, m[1]));
      i += m[0].length;
    } else if (path[i] === '[') {
      const end = path.indexOf(']', i);
      if (end < 0) throw new Error('Unclosed [ in path');
      const inside = path.slice(i + 1, end).trim();
      if (inside === '*') {
        nodes = nodes.flatMap((n) => (Array.isArray(n) ? n
          : n && typeof n === 'object' ? Object.values(n as object) : []));
      } else if (/^-?\d+$/.test(inside)) {
        const idx = Number(inside);
        nodes = nodes.flatMap((n) => {
          if (!Array.isArray(n)) return [];
          const j = idx < 0 ? n.length + idx : idx;
          return j >= 0 && j < n.length ? [n[j]] : [];
        });
      } else {
        const m = /^'([^']*)'$|^"([^"]*)"$/.exec(inside);
        if (!m) throw new Error(`Unsupported bracket segment [${inside}]`);
        nodes = nodes.flatMap((n) => child(n, m[1] ?? m[2]));
      }
      i = end + 1;
    } else {
      throw new Error(`Unexpected character "${path[i]}" at position ${i}`);
    }
  }
  return nodes;
}

export default function JsonPathTester() {
  const [input, setInput] = useState(SAMPLE);
  const [path, setPath] = useState('$.store.book[0].title');

  const r = useMemo(() => {
    try {
      const data: unknown = JSON.parse(input);
      const matches = query(data, path.trim());
      return {
        output: matches.length === 1
          ? JSON.stringify(matches[0], null, 2)
          : JSON.stringify(matches, null, 2),
        count: matches.length, error: '',
      };
    } catch (e) {
      return { output: '', count: 0, error: e instanceof Error ? e.message : 'Error' };
    }
  }, [input, path]);

  return (
    <div className="space-y-5">
      <TextIO input={input} onInput={setInput} output={r.output} sample={SAMPLE} mono
        inputLabel="JSON document" outputLabel="Matched value(s)"
        downloadName="jsonpath-result.json" error={r.error || undefined}
        stats={r.error ? 'Error' : `${r.count} match${r.count === 1 ? '' : 'es'}`}
        options={<div>
          <label htmlFor="jp-path" className="label">JSONPath expression</label>
          <input id="jp-path" className="input font-mono" value={path}
            onChange={(e) => setPath(e.target.value)} placeholder="$.store.book[*].title" />
          <div className="mt-2 flex flex-wrap gap-2">
            {['$.store.name', '$.store.book[*].title', '$..price', '$.store.book[-1]'].map((p) => (
              <button key={p} type="button" className="chip font-mono text-xs"
                onClick={() => setPath(p)}>{p}</button>
            ))}
          </div>
        </div>} />
      {!r.error && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Stat hero label="Matches" value={String(r.count)} />
          <Stat label="Expression" value={path} />
        </div>
      )}
      <p className="text-sm opacity-70">
        Supported subset: $ root, .key, ['key'], [index] (negative counts from the end), [*]
        wildcard and ..key recursive descent. Filters like [?(@.price&lt;10)] are not supported.
      </p>
    </div>
  );
}
