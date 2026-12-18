import { useMemo, useState } from 'react';
import {
  Braces, CheckCircle2, ChevronDown, ChevronRight, Minimize2,
  Sparkles, Trash2, XCircle, Expand, Shrink, ArrowLeft,
} from 'lucide-react';
import { CopyButton, DownloadButton, useToast } from '../../components/ui/primitives';
import { downloadText, formatBytes } from '../../lib/utils';

const SAMPLE = `{"name":"Mika Tools","version":1,"free":true,"tags":["json","developer","offline"],"author":{"name":"Kazi Abir","country":"Bangladesh","links":{"github":"kaziabirdev"}},"tools":[{"id":"json-formatter","category":"developer","rating":4.9},{"id":"css-generator","category":"design","rating":4.8}],"stats":{"users":12500,"uptime":99.98,"beta":null},"features":{"darkMode":true,"offline":true,"ads":false}}`;

/* ---------------- parsing & errors ---------------- */

interface JsonError {
  message: string;
  position: number | null;
  line: number | null;
  column: number | null;
  lineText: string;
}

type ParseResult =
  | { ok: true; value: unknown }
  | { ok: false; error: JsonError };

function lineColAt(text: string, position: number): { line: number; column: number; lineText: string } {
  const pos = Math.max(0, Math.min(position, text.length));
  const before = text.slice(0, pos);
  const lines = before.split('\n');
  const line = lines.length;
  const column = lines[lines.length - 1].length + 1;
  const lineText = text.split('\n')[line - 1] ?? '';
  return { line, column, lineText };
}

function parseJson(text: string): ParseResult {
  try {
    return { ok: true, value: JSON.parse(text) as unknown };
  } catch (e) {
    const raw = e instanceof Error ? e.message : 'Invalid JSON';
    // Chrome/modern: "... in JSON at position 42 (line 3 column 5)"
    // Older engines: "... in JSON at position 42"
    // Firefox: "JSON.parse: ... at line 3 column 5 of the JSON data"
    let position: number | null = null;
    let line: number | null = null;
    let column: number | null = null;
    let lineText = '';

    const posMatch = /position\s+(\d+)/i.exec(raw);
    const lcMatch = /line\s+(\d+)\s+column\s+(\d+)/i.exec(raw);

    if (posMatch) {
      position = Number(posMatch[1]);
      const lc = lineColAt(text, position);
      line = lc.line; column = lc.column; lineText = lc.lineText;
    } else if (lcMatch) {
      line = Number(lcMatch[1]);
      column = Number(lcMatch[2]);
      lineText = text.split('\n')[line - 1] ?? '';
      // derive absolute position from line/column
      const lines = text.split('\n');
      position = lines.slice(0, line - 1).reduce((n, l) => n + l.length + 1, 0) + (column - 1);
    } else if (/unexpected end/i.test(raw)) {
      position = text.length;
      const lc = lineColAt(text, position);
      line = lc.line; column = lc.column; lineText = lc.lineText;
    }

    // Clean the engine message into something friendly, keep the detail.
    const message = raw
      .replace(/\s+in JSON at position \d+(\s+\(line \d+ column \d+\))?/i, '')
      .replace(/^JSON\.parse:\s*/i, '')
      .replace(/\s+at line \d+ column \d+ of the JSON data/i, '')
      .trim();

    return { ok: false, error: { message: message || 'Invalid JSON', position, line, column, lineText } };
  }
}

/* ---------------- stats ---------------- */

interface Stats {
  keys: number; depth: number; objects: number; arrays: number;
  strings: number; numbers: number; booleans: number; nulls: number; nodes: number;
}

function computeStats(value: unknown): Stats {
  const s: Stats = { keys: 0, depth: 0, objects: 0, arrays: 0, strings: 0, numbers: 0, booleans: 0, nulls: 0, nodes: 0 };
  const walk = (v: unknown, depth: number): void => {
    s.nodes++;
    if (v === null) { s.nulls++; return; }
    if (Array.isArray(v)) {
      s.arrays++;
      s.depth = Math.max(s.depth, depth);
      for (const item of v) walk(item, depth + 1);
      return;
    }
    switch (typeof v) {
      case 'object': {
        s.objects++;
        s.depth = Math.max(s.depth, depth);
        const entries = Object.entries(v as Record<string, unknown>);
        s.keys += entries.length;
        for (const [, child] of entries) walk(child, depth + 1);
        return;
      }
      case 'string': s.strings++; return;
      case 'number': s.numbers++; return;
      case 'boolean': s.booleans++; return;
      default: return;
    }
  };
  walk(value, 1);
  if (s.objects === 0 && s.arrays === 0) s.depth = 0;
  return s;
}

function sortKeysDeep(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeysDeep);
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const k of Object.keys(value as Record<string, unknown>).sort((a, b) => a.localeCompare(b))) {
      out[k] = sortKeysDeep((value as Record<string, unknown>)[k]);
    }
    return out;
  }
  return value;
}

function typeOf(v: unknown): string {
  if (v === null) return 'null';
  if (Array.isArray(v)) return 'array';
  return typeof v;
}

/* ---------------- syntax highlighting (safe, span-based) ---------------- */

function HighlightedJson({ text }: { text: string }) {
  const parts = useMemo(() => {
    if (text.length > 200_000) return null;
    const re = /("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false)\b|\bnull\b|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/g;
    const out: { text: string; cls: string }[] = [];
    let last = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(text)) !== null) {
      if (m.index > last) out.push({ text: text.slice(last, m.index), cls: 'opacity-50' });
      if (m[1] !== undefined) {
        out.push({ text: m[1], cls: m[2] ? 'text-violet-600 dark:text-violet-300 font-medium' : 'text-emerald-600 dark:text-emerald-400' });
        if (m[2]) out.push({ text: m[2], cls: 'opacity-50' });
      } else if (m[3] !== undefined) {
        out.push({ text: m[3], cls: 'text-amber-600 dark:text-amber-400' });
      } else if (m[0] === 'null') {
        out.push({ text: m[0], cls: 'text-rose-500 dark:text-rose-400' });
      } else {
        out.push({ text: m[0], cls: 'text-sky-600 dark:text-sky-400' });
      }
      last = m.index + m[0].length;
    }
    if (last < text.length) out.push({ text: text.slice(last), cls: 'opacity-50' });
    return out;
  }, [text]);

  if (!parts) return <>{text}</>;
  return (
    <>
      {parts.map((p, i) => (
        <span key={i} className={p.cls}>{p.text}</span>
      ))}
    </>
  );
}

/* ---------------- tree view ---------------- */

function PrimitiveValue({ value }: { value: unknown }) {
  if (value === null) return <span className="text-rose-500 dark:text-rose-400">null</span>;
  if (typeof value === 'string') {
    return <span className="break-all text-emerald-600 dark:text-emerald-400">&quot;{value}&quot;</span>;
  }
  if (typeof value === 'number') return <span className="text-sky-600 dark:text-sky-400">{String(value)}</span>;
  if (typeof value === 'boolean') return <span className="text-amber-600 dark:text-amber-400">{String(value)}</span>;
  return <span>{String(value)}</span>;
}

function TreeNode({ name, value, initialOpen, isLast }: {
  name?: string; value: unknown; initialOpen: boolean; isLast: boolean;
}) {
  const [open, setOpen] = useState(initialOpen);
  const isContainer = value !== null && typeof value === 'object';
  const entries: [string, unknown][] = isContainer
    ? (Array.isArray(value)
      ? value.map((v, i) => [String(i), v] as [string, unknown])
      : Object.entries(value as Record<string, unknown>))
    : [];
  const isArray = Array.isArray(value);
  const comma = isLast ? '' : ',';

  const keyLabel = name !== undefined && (
    <span className="font-medium text-violet-600 dark:text-violet-300">
      {name}
      <span className="opacity-50">: </span>
    </span>
  );

  if (!isContainer) {
    return (
      <div className="py-px pl-5">
        {keyLabel}
        <PrimitiveValue value={value} />
        <span className="opacity-40">{comma}</span>
        <span className="ml-2 text-[11px] uppercase tracking-wide opacity-35">{typeOf(value)}</span>
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <div className="py-px pl-5">
        {keyLabel}
        <span className="opacity-60">{isArray ? '[]' : '{}'}</span>
        <span className="opacity-40">{comma}</span>
        <span className="ml-2 text-[11px] uppercase tracking-wide opacity-35">
          {isArray ? 'empty array' : 'empty object'}
        </span>
      </div>
    );
  }

  return (
    <div className="py-px">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex items-center gap-0.5 rounded px-0.5 text-left hover:bg-violet-500/10"
      >
        {open
          ? <ChevronDown className="h-3.5 w-3.5 shrink-0 opacity-50" />
          : <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-50" />}
        {keyLabel}
        <span className="opacity-60">{isArray ? '[' : '{'}</span>
        {!open && (
          <span className="ml-1 text-xs opacity-45">
            {isArray ? `${entries.length} item${entries.length === 1 ? '' : 's'}` : `${entries.length} key${entries.length === 1 ? '' : 's'}`}
            {' '}{isArray ? ']' : '}'}{comma}
          </span>
        )}
      </button>
      {open && (
        <>
          <div className="ml-[7px] border-l border-neutral-200 pl-3 dark:border-neutral-800">
            {entries.map(([k, v], i) => (
              <TreeNode
                key={k}
                name={isArray ? undefined : k}
                value={v}
                initialOpen={initialOpen}
                isLast={i === entries.length - 1}
              />
            ))}
          </div>
          <div className="pl-5">
            <span className="opacity-60">{isArray ? ']' : '}'}</span>
            <span className="opacity-40">{comma}</span>
          </div>
        </>
      )}
    </div>
  );
}

/* ---------------- main tool ---------------- */

export default function JsonFormatter() {
  const toast = useToast();
  const [input, setInput] = useState('');
  const [indent, setIndent] = useState<2 | 4>(2);
  const [mode, setMode] = useState<'pretty' | 'minified'>('pretty');
  const [sortKeys, setSortKeys] = useState(false);
  const [view, setView] = useState<'output' | 'tree'>('output');
  const [treeKey, setTreeKey] = useState(0);
  const [treeInitialOpen, setTreeInitialOpen] = useState(true);
  const [renderBigTree, setRenderBigTree] = useState(false);

  const hasInput = input.trim().length > 0;
  const parsed = useMemo<ParseResult | null>(
    () => (hasInput ? parseJson(input) : null),
    [input, hasInput],
  );
  const valid = parsed?.ok === true;
  const value = parsed?.ok ? parsed.value : undefined;

  const output = useMemo(() => {
    if (!valid) return '';
    const v = sortKeys ? sortKeysDeep(value) : value;
    return mode === 'minified' ? JSON.stringify(v) : JSON.stringify(v, null, indent);
  }, [valid, value, sortKeys, mode, indent]);

  const stats = useMemo(() => {
    if (!valid) return null;
    try { return computeStats(value); } catch { return null; }
  }, [valid, value]);

  const inputBytes = useMemo(() => new TextEncoder().encode(input).length, [input]);
  const outputBytes = useMemo(() => new TextEncoder().encode(output).length, [output]);

  const clear = () => { setInput(''); setRenderBigTree(false); };

  const validate = () => {
    if (!hasInput) { toast('Paste some JSON first'); return; }
    if (valid) toast('Valid JSON ✓');
    else if (parsed && !parsed.ok) {
      const { line, column } = parsed.error;
      toast(line ? `Invalid JSON — line ${line}, column ${column}` : 'Invalid JSON');
    }
  };

  const statItems: { label: string; value: number }[] = stats
    ? [
      { label: 'Keys', value: stats.keys },
      { label: 'Depth', value: stats.depth },
      { label: 'Objects', value: stats.objects },
      { label: 'Arrays', value: stats.arrays },
      { label: 'Strings', value: stats.strings },
      { label: 'Numbers', value: stats.numbers },
      { label: 'Booleans', value: stats.booleans },
      { label: 'Nulls', value: stats.nulls },
    ]
    : [];

  return (
    <div className="space-y-5">
      {/* Controls */}
      <div className="panel">
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className={`chip ${mode === 'pretty' ? 'chip-active' : ''}`}
            onClick={() => setMode('pretty')}>
            <Braces className="h-4 w-4" /> Format / Beautify
          </button>
          <button type="button" className={`chip ${mode === 'minified' ? 'chip-active' : ''}`}
            onClick={() => setMode('minified')}>
            <Minimize2 className="h-4 w-4" /> Minify
          </button>
          <span className="mx-1 hidden h-6 w-px bg-neutral-200 dark:bg-neutral-800 sm:block" />
          <span className="text-xs font-semibold uppercase tracking-wide opacity-60">Indent</span>
          {([2, 4] as const).map((n) => (
            <button key={n} type="button" disabled={mode === 'minified'}
              className={`chip ${indent === n ? 'chip-active' : ''} disabled:opacity-40`}
              onClick={() => setIndent(n)}>
              {n} spaces
            </button>
          ))}
          <button type="button" className={`chip ${sortKeys ? 'chip-active' : ''}`}
            onClick={() => setSortKeys((s) => !s)} aria-pressed={sortKeys}>
            Sort keys A–Z
          </button>
          <span className="flex-1" />
          <button type="button" className="btn-secondary" onClick={validate}>
            <CheckCircle2 className="h-4 w-4" /> Validate
          </button>
          <button type="button" className="btn-secondary"
            onClick={() => { setInput(SAMPLE); setRenderBigTree(false); }}>
            <Sparkles className="h-4 w-4" /> Load Sample
          </button>
          <button type="button" className="btn-secondary" onClick={clear} disabled={!input}>
            <Trash2 className="h-4 w-4" /> Clear
          </button>
        </div>

        {/* Status banner */}
        {hasInput && valid && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300" role="status">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            Valid JSON
            <span className="font-normal opacity-70">
              — root is {typeOf(value)}
              {stats ? `, ${stats.nodes.toLocaleString()} value${stats.nodes === 1 ? '' : 's'}, depth ${stats.depth}` : ''}
            </span>
          </div>
        )}
        {hasInput && parsed && !parsed.ok && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300" role="alert">
            <div className="flex items-start gap-2">
              <XCircle className="mt-0.5 h-5 w-5 shrink-0" />
              <div className="min-w-0">
                <p className="font-semibold">
                  Invalid JSON
                  {parsed.error.line !== null && (
                    <> — line {parsed.error.line}, column {parsed.error.column}</>
                  )}
                </p>
                <p className="mt-0.5 break-words opacity-90">{parsed.error.message}</p>
                {parsed.error.lineText && parsed.error.column !== null && (
                  <pre className="mt-2 overflow-x-auto rounded-lg bg-white/70 px-3 py-2 font-mono text-xs leading-relaxed dark:bg-black/30">
                    {parsed.error.lineText}
                    {'\n'}
                    {' '.repeat(Math.max(0, parsed.error.column - 1))}
                    <span className="font-bold text-rose-600 dark:text-rose-400">^ here</span>
                  </pre>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Input / Output */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="panel">
          <div className="mb-2 flex items-center justify-between gap-2">
            <label htmlFor="json-input" className="label !mb-0">Input JSON</label>
            <span className="text-xs opacity-50">
              {input.length.toLocaleString()} chars · {formatBytes(inputBytes)}
            </span>
          </div>
          <textarea
            id="json-input"
            className="input h-96 resize-y font-mono !text-[13px]"
            placeholder={'Paste your JSON here…\n\n{\n  "hello": "world"\n}'}
            value={input}
            onChange={(e) => { setInput(e.target.value); setRenderBigTree(false); }}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
          />
          <div className="mt-3 flex flex-wrap gap-2">
            <CopyButton text={input} label="Copy input" />
            {valid && (
              <button type="button" className="btn-secondary"
                onClick={() => setInput(output)}>
                <ArrowLeft className="h-4 w-4" /> Replace input with output
              </button>
            )}
          </div>
        </div>

        <div className="panel">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-2" role="tablist" aria-label="Output view">
              <button type="button" role="tab" aria-selected={view === 'output'}
                className={`chip ${view === 'output' ? 'chip-active' : ''}`}
                onClick={() => setView('output')}>
                {mode === 'minified' ? 'Minified' : 'Formatted'}
              </button>
              <button type="button" role="tab" aria-selected={view === 'tree'}
                className={`chip ${view === 'tree' ? 'chip-active' : ''}`}
                onClick={() => setView('tree')}>
                Tree view
              </button>
            </div>
            <span className="text-xs opacity-50">
              {output ? `${output.length.toLocaleString()} chars · ${formatBytes(outputBytes)}` : ''}
            </span>
          </div>

          {!hasInput && (
            <div className="flex h-96 flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-neutral-200 text-center dark:border-neutral-800">
              <Braces className="h-9 w-9 opacity-30" />
              <p className="font-medium opacity-60">Nothing to show yet</p>
              <p className="max-w-xs text-sm opacity-50">
                Paste JSON on the left — or load the sample — and the formatted result, stats and tree appear here instantly.
              </p>
            </div>
          )}

          {hasInput && !valid && (
            <div className="flex h-96 flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-rose-200 text-center dark:border-rose-900">
              <XCircle className="h-9 w-9 text-rose-400" />
              <p className="font-medium opacity-70">Fix the error to see output</p>
              <p className="max-w-xs text-sm opacity-50">
                The previous result was cleared so you never copy stale JSON by mistake.
              </p>
            </div>
          )}

          {valid && view === 'output' && (
            <pre className="h-96 overflow-auto rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3 font-mono text-[13px] leading-relaxed dark:border-neutral-800 dark:bg-neutral-950">
              <HighlightedJson text={output} />
            </pre>
          )}

          {valid && view === 'tree' && (
            <>
              <div className="mb-2 flex gap-2">
                <button type="button" className="chip"
                  onClick={() => { setTreeInitialOpen(true); setTreeKey((k) => k + 1); }}>
                  <Expand className="h-3.5 w-3.5" /> Expand all
                </button>
                <button type="button" className="chip"
                  onClick={() => { setTreeInitialOpen(false); setTreeKey((k) => k + 1); }}>
                  <Shrink className="h-3.5 w-3.5" /> Collapse all
                </button>
              </div>
              <div className="h-[22rem] overflow-auto rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2 font-mono text-[13px] leading-relaxed dark:border-neutral-800 dark:bg-neutral-950">
                {stats && stats.nodes > 10000 && !renderBigTree ? (
                  <div className="flex h-full flex-col items-center justify-center gap-3 text-center font-sans">
                    <p className="max-w-xs text-sm opacity-70">
                      This document has {stats.nodes.toLocaleString()} values — rendering the full tree may be slow.
                    </p>
                    <button type="button" className="btn-secondary" onClick={() => setRenderBigTree(true)}>
                      Render tree anyway
                    </button>
                  </div>
                ) : (
                  <div key={treeKey}>
                    <TreeNode value={sortKeys ? sortKeysDeep(value) : value} initialOpen={treeInitialOpen} isLast />
                  </div>
                )}
              </div>
            </>
          )}

          <div className="mt-3 flex flex-wrap gap-2">
            <CopyButton text={output} label="Copy output" />
            <DownloadButton
              label="Download .json"
              disabled={!valid}
              onClick={() => downloadText(output, 'formatted.json', 'application/json;charset=utf-8')}
            />
          </div>
        </div>
      </div>

      {/* Stats */}
      {valid && stats && (
        <div className="panel">
          <h3 className="mb-3 text-sm font-semibold">Structure</h3>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {statItems.map((s) => (
              <div key={s.label} className="rounded-xl bg-neutral-50 px-4 py-3 text-center dark:bg-neutral-950">
                <p className="text-2xl font-bold tabular-nums">{s.value.toLocaleString()}</p>
                <p className="mt-0.5 text-xs font-medium uppercase tracking-wide opacity-55">{s.label}</p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs opacity-55">
            {stats.nodes.toLocaleString()} total values · root type: {typeOf(value)} ·
            input {formatBytes(inputBytes)} → output {formatBytes(outputBytes)}
            {mode === 'minified' && inputBytes > 0 && (
              <> ({Math.max(0, Math.round((1 - outputBytes / inputBytes) * 100))}% smaller)</>
            )}
            . Everything runs locally in your browser — your JSON is never uploaded.
          </p>
        </div>
      )}
    </div>
  );
}
