import { useMemo, useRef, useState, type ReactNode } from 'react';
import { domToPng } from 'modern-screenshot';
import { AlertTriangle, Eraser, FileCode2, ImageDown } from 'lucide-react';
import { CopyButton, LoadingSpinner, useToast } from '../../components/ui/primitives';
import { downloadBlob } from '../../lib/utils';

type Theme = 'dark' | 'light';
type TokenType = 'plain' | 'keyword' | 'string' | 'number' | 'comment' | 'func' | 'type';

const GRADIENTS: { name: string; css: string }[] = [
  { name: 'Violet', css: 'linear-gradient(135deg, #7c3aed, #db2777)' },
  { name: 'Ocean', css: 'linear-gradient(135deg, #0ea5e9, #2563eb 55%, #7c3aed)' },
  { name: 'Sunset', css: 'linear-gradient(135deg, #f59e0b, #ef4444 55%, #db2777)' },
  { name: 'Forest', css: 'linear-gradient(135deg, #059669, #0d9488 55%, #164e63)' },
  { name: 'Peach', css: 'linear-gradient(135deg, #fda4af, #fb923c)' },
  { name: 'Midnight', css: 'linear-gradient(135deg, #111827, #312e81 60%, #581c87)' },
  { name: 'Candy', css: 'linear-gradient(135deg, #22d3ee, #a78bfa 55%, #f472b6)' },
  { name: 'Mono', css: 'linear-gradient(135deg, #404040, #171717)' },
];

const PALETTES: Record<Theme, Record<TokenType, string> & { window: string; header: string; title: string; lineNo: string; badge: string }> = {
  dark: {
    window: '#0d1117', header: 'rgba(255,255,255,0.06)', title: '#c9d1d9', lineNo: '#484f58',
    badge: 'rgba(255,255,255,0.12)',
    plain: '#e6edf3', keyword: '#ff7b72', string: '#a5d6ff', number: '#79c0ff',
    comment: '#8b949e', func: '#d2a8ff', type: '#ffa657',
  },
  light: {
    window: '#ffffff', header: 'rgba(0,0,0,0.05)', title: '#57606a', lineNo: '#b6bfc9',
    badge: 'rgba(0,0,0,0.07)',
    plain: '#24292f', keyword: '#cf222e', string: '#0a3069', number: '#0550ae',
    comment: '#6e7781', func: '#8250df', type: '#953800',
  },
};

const TOKEN_RE =
  /(\/\/[^\n]*|#[^\n]*|\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`)|\b(0x[\da-fA-F]+|\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?)\b|\b(const|let|var|function|return|if|else|for|while|do|switch|case|break|continue|new|class|extends|import|from|export|default|async|await|try|catch|finally|throw|typeof|instanceof|in|of|this|null|undefined|true|false|def|None|True|False|lambda|with|as|pass|raise|yield|public|private|protected|static|void|int|float|double|bool|char|struct|enum|interface|type|fn|mut|impl|pub|use|match|go|defer|func|package|echo|require|include|foreach|SELECT|FROM|WHERE|INSERT|INTO|UPDATE|DELETE|JOIN|GROUP|ORDER|BY|LIMIT)\b|([A-Za-z_$][\w$]*)(?=\s*\()|([A-Z][\w$]*)/g;

interface Token { text: string; type: TokenType }

/** Lightweight tokenizer — returns tokens rendered as React spans (no innerHTML). */
function tokenize(code: string): Token[][] {
  const tokens: Token[] = [];
  let last = 0;
  for (const m of code.matchAll(TOKEN_RE)) {
    const idx = m.index ?? 0;
    if (idx > last) tokens.push({ text: code.slice(last, idx), type: 'plain' });
    const type: TokenType = m[1] ? 'comment' : m[2] ? 'string' : m[3] ? 'number'
      : m[4] ? 'keyword' : m[5] ? 'func' : 'type';
    tokens.push({ text: m[0], type });
    last = idx + m[0].length;
  }
  if (last < code.length) tokens.push({ text: code.slice(last), type: 'plain' });

  const lines: Token[][] = [[]];
  for (const tok of tokens) {
    const parts = tok.text.split('\n');
    parts.forEach((part, i) => {
      if (i > 0) lines.push([]);
      if (part) lines[lines.length - 1].push({ text: part, type: tok.type });
    });
  }
  return lines;
}

const SAMPLE = `// Fetch users and greet them
async function greetUsers(ids) {
  const users = await Promise.all(
    ids.map((id) => fetch(\`/api/users/\${id}\`).then((r) => r.json()))
  );

  for (const user of users) {
    console.log(\`Hello, \${user.name}! You have \${user.points} points.\`);
  }

  return users.length;
}

greetUsers([1, 2, 3]);`;

function dataUrlToBlob(dataUrl: string): Blob {
  const [head, body] = dataUrl.split(',');
  const mime = /data:([^;]+)/.exec(head)?.[1] ?? 'image/png';
  const binary = atob(body);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

export default function CodeToImage() {
  const toast = useToast();
  const [code, setCode] = useState(SAMPLE);
  const [title, setTitle] = useState('greet-users.js');
  const [language, setLanguage] = useState('JavaScript');
  const [gradient, setGradient] = useState(GRADIENTS[0].name);
  const [custom, setCustom] = useState(false);
  const [color1, setColor1] = useState('#7c3aed');
  const [color2, setColor2] = useState('#db2777');
  const [angle, setAngle] = useState(135);
  const [padding, setPadding] = useState(48);
  const [chrome, setChrome] = useState(true);
  const [theme, setTheme] = useState<Theme>('dark');
  const [fontSize, setFontSize] = useState(14);
  const [lineNumbers, setLineNumbers] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const previewRef = useRef<HTMLDivElement>(null);

  const palette = PALETTES[theme];
  const background = custom
    ? `linear-gradient(${angle}deg, ${color1}, ${color2})`
    : GRADIENTS.find((g) => g.name === gradient)?.css ?? GRADIENTS[0].css;
  const lines = useMemo(() => tokenize(code || '// Your code will appear here'), [code]);
  const lineCount = code ? code.split('\n').length : 0;

  const exportPng = async () => {
    const node = previewRef.current;
    if (!node) return;
    if (!code.trim()) { toast('Add some code first'); return; }
    setBusy(true);
    setError('');
    try {
      const dataUrl = await domToPng(node, { scale: 2 });
      const slug = (title.trim() || 'code').replace(/\.[a-z0-9]+$/i, '').replace(/[^\w-]+/g, '-').toLowerCase() || 'code';
      downloadBlob(dataUrlToBlob(dataUrl), `${slug}.png`);
      toast('PNG downloaded (2× high-DPI)');
    } catch {
      setError('Export failed in this browser. Try a shorter snippet or smaller padding.');
    } finally {
      setBusy(false);
    }
  };

  const clear = () => {
    setCode('');
    setTitle('');
    setError('');
  };

  const renderLine = (tokens: Token[], i: number): ReactNode => (
    <div key={i} className="flex" style={{ minHeight: '1.6em' }}>
      {lineNumbers && (
        <span aria-hidden className="shrink-0 select-none pr-4 text-right"
          style={{ color: palette.lineNo, width: `${String(lines.length).length + 2}ch` }}>
          {i + 1}
        </span>
      )}
      <span className="min-w-0 flex-1" style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
        {tokens.length === 0 ? '\u00a0' : tokens.map((tok, j) => (
          <span key={j} style={{
            color: palette[tok.type],
            fontStyle: tok.type === 'comment' ? 'italic' : undefined,
          }}>
            {tok.text}
          </span>
        ))}
      </span>
    </div>
  );

  return (
    <div className="space-y-5">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="panel space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="cti-title">Title / filename</label>
              <input id="cti-title" className="input" value={title}
                onChange={(e) => setTitle(e.target.value)} placeholder="app.js" />
            </div>
            <div>
              <label className="label" htmlFor="cti-lang">Language label</label>
              <input id="cti-lang" className="input" value={language} list="cti-langs"
                onChange={(e) => setLanguage(e.target.value)} placeholder="JavaScript" />
              <datalist id="cti-langs">
                {['JavaScript', 'TypeScript', 'Python', 'HTML', 'CSS', 'Java', 'C++', 'Go', 'Rust', 'PHP', 'SQL', 'Bash'].map((l) => (
                  <option key={l} value={l} />
                ))}
              </datalist>
            </div>
          </div>

          <div>
            <label className="label" htmlFor="cti-code">
              Code{lineCount > 0 ? ` — ${lineCount} line${lineCount === 1 ? '' : 's'}, ${code.length} characters` : ''}
            </label>
            <textarea id="cti-code" className="input font-mono" rows={14} spellCheck={false}
              value={code} onChange={(e) => setCode(e.target.value)}
              placeholder="Paste your code here…" />
          </div>

          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-secondary"
              onClick={() => { setCode(SAMPLE); setTitle('greet-users.js'); setLanguage('JavaScript'); }}>
              <FileCode2 className="h-4 w-4" /> Load sample
            </button>
            <CopyButton text={code} label="Copy code" />
            <button type="button" className="btn-secondary" onClick={clear}>
              <Eraser className="h-4 w-4" /> Clear
            </button>
          </div>

          <div>
            <span className="label">Background gradient</span>
            <div className="flex flex-wrap gap-2">
              {GRADIENTS.map((g) => (
                <button key={g.name} type="button" title={g.name} aria-label={`${g.name} gradient`}
                  aria-pressed={!custom && gradient === g.name}
                  className={`h-9 w-12 rounded-lg transition ${!custom && gradient === g.name ? 'ring-2 ring-violet-500 ring-offset-2 dark:ring-offset-neutral-900' : 'hover:scale-105'}`}
                  style={{ background: g.css }}
                  onClick={() => { setGradient(g.name); setCustom(false); }} />
              ))}
              <button type="button" className={`chip ${custom ? 'chip-active' : ''}`}
                onClick={() => setCustom(true)}>Custom</button>
            </div>
            {custom && (
              <div className="mt-3 flex flex-wrap items-end gap-4">
                <div>
                  <label className="label" htmlFor="cti-c1">From</label>
                  <input id="cti-c1" type="color" value={color1} onChange={(e) => setColor1(e.target.value)} />
                </div>
                <div>
                  <label className="label" htmlFor="cti-c2">To</label>
                  <input id="cti-c2" type="color" value={color2} onChange={(e) => setColor2(e.target.value)} />
                </div>
                <div className="min-w-36 flex-1">
                  <label className="label" htmlFor="cti-angle">Angle — {angle}°</label>
                  <input id="cti-angle" type="range" min={0} max={360} value={angle}
                    onChange={(e) => setAngle(Number(e.target.value))} className="w-full" />
                </div>
              </div>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="cti-pad">Padding — {padding}px</label>
              <input id="cti-pad" type="range" min={12} max={96} step={4} value={padding}
                onChange={(e) => setPadding(Number(e.target.value))} className="w-full" />
            </div>
            <div>
              <label className="label" htmlFor="cti-font">Font size — {fontSize}px</label>
              <input id="cti-font" type="range" min={11} max={22} value={fontSize}
                onChange={(e) => setFontSize(Number(e.target.value))} className="w-full" />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button type="button" className={`chip ${theme === 'dark' ? 'chip-active' : ''}`}
              onClick={() => setTheme('dark')}>Dark theme</button>
            <button type="button" className={`chip ${theme === 'light' ? 'chip-active' : ''}`}
              onClick={() => setTheme('light')}>Light theme</button>
            <button type="button" aria-pressed={chrome} className={`chip ${chrome ? 'chip-active' : ''}`}
              onClick={() => setChrome((v) => !v)}>Window chrome</button>
            <button type="button" aria-pressed={lineNumbers} className={`chip ${lineNumbers ? 'chip-active' : ''}`}
              onClick={() => setLineNumbers((v) => !v)}>Line numbers</button>
          </div>
          {!chrome && <p className="text-sm opacity-60">Window chrome is off — the title bar is hidden in the image.</p>}
        </div>

        <div className="space-y-4">
          <div className="overflow-x-auto">
            <div ref={previewRef} className="min-w-[320px] rounded-2xl"
              style={{ background, padding }}>
              <div className="overflow-hidden rounded-xl shadow-2xl" style={{ background: palette.window }}>
                {chrome && (
                  <div className="flex items-center gap-3 px-4 py-3" style={{ background: palette.header }}>
                    <span className="flex gap-2" aria-hidden>
                      <span className="h-3 w-3 rounded-full" style={{ background: '#ff5f57' }} />
                      <span className="h-3 w-3 rounded-full" style={{ background: '#febc2e' }} />
                      <span className="h-3 w-3 rounded-full" style={{ background: '#28c840' }} />
                    </span>
                    <span className="min-w-0 flex-1 truncate text-center text-[13px] font-medium"
                      style={{ color: palette.title }}>
                      {title || 'untitled'}
                    </span>
                    {language.trim() && (
                      <span className="shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                        style={{ background: palette.badge, color: palette.title }}>
                        {language.trim()}
                      </span>
                    )}
                  </div>
                )}
                <div className="px-5 py-4 font-mono"
                  style={{ fontSize, lineHeight: 1.6, color: palette.plain }}>
                  {lines.map(renderLine)}
                </div>
              </div>
            </div>
          </div>

          <button type="button" className="btn-primary" disabled={busy || !code.trim()} onClick={exportPng}>
            <ImageDown className="h-4 w-4" /> {busy ? 'Rendering…' : 'Download PNG (2×)'}
          </button>
          {busy && <LoadingSpinner label="Rendering high-DPI image…" />}
          {error && (
            <p className="flex items-start gap-2 rounded-2xl border border-red-300 bg-red-50 p-4 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300" role="alert">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> {error}
            </p>
          )}
          <p className="text-sm opacity-60">
            Highlighting is a lightweight approximation (keywords, strings, numbers, comments) that works across
            common languages. Long lines wrap so nothing is clipped in the export.
          </p>
        </div>
      </div>
    </div>
  );
}
