import { useMemo, useState } from 'react';
import { Toggle } from '../../components/texttool';
import { ErrorBox, Field, Stat } from '../../components/devtool';

export default function RegexTester() {
  const [pattern, setPattern] = useState('(\\w+)@(\\w+)\\.com');
  const [text, setText] = useState('Contact kazi@example.com or support@mikatools.com today.');
  const [flags, setFlags] = useState({ g: true, i: false, m: false, s: false });
  const [replacement, setReplacement] = useState('$1@hidden.com');
  const flagStr = Object.entries(flags).filter(([, v]) => v).map(([k]) => k).join('');
  const result = useMemo(() => {
    try {
      const re = new RegExp(pattern, flagStr);
      const matches: { text: string; index: number; groups: (string | undefined)[] }[] = [];
      if (flags.g) {
        for (const m of text.matchAll(re)) matches.push({ text: m[0], index: m.index ?? 0, groups: m.slice(1) });
      } else {
        const m = re.exec(text);
        if (m) matches.push({ text: m[0], index: m.index, groups: m.slice(1) });
      }
      const replaced = text.replace(new RegExp(pattern, flagStr), replacement);
      return { matches, replaced, error: '' };
    } catch (e) {
      return { matches: [], replaced: '', error: e instanceof Error ? e.message : 'Invalid regular expression' };
    }
  }, [pattern, text, flagStr, flags.g, replacement]);
  const highlighted = useMemo(() => {
    const parts: React.ReactNode[] = [];
    let last = 0;
    result.matches.forEach((m, i) => {
      if (m.index < last) return;
      parts.push(text.slice(last, m.index));
      parts.push(<mark key={i} className="rounded bg-amber-300 px-0.5 dark:bg-amber-600">{m.text || '∅'}</mark>);
      last = m.index + m.text.length;
    });
    parts.push(text.slice(last));
    return parts;
  }, [result.matches, text]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className="grid gap-4 lg:grid-cols-[1fr_auto]">
          <Field label="Regular expression">
            <input aria-label="Regular expression" className="input font-mono" value={pattern} onChange={(e) => setPattern(e.target.value)} />
          </Field>
          <Field label="Flags">
            <div className="flex gap-4 pt-2">
              {(Object.keys(flags) as (keyof typeof flags)[]).map((f) => (
                <Toggle key={f} label={f} checked={flags[f]} onChange={(v) => setFlags({ ...flags, [f]: v })} />
              ))}
            </div>
          </Field>
        </div>
        <Field label="Test text">
          <textarea aria-label="Test text" className="input min-h-28 resize-y" value={text} onChange={(e) => setText(e.target.value)} />
        </Field>
        <Field label="Replacement ($1, $2… for groups)">
          <input aria-label="Replacement" className="input font-mono" value={replacement} onChange={(e) => setReplacement(e.target.value)} />
        </Field>
        <ErrorBox message={result.error} />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Matches" value={result.matches.length} />
        <Stat label="Pattern" value={`/${pattern}/${flagStr}`} />
        <Stat label="First match index" value={result.matches[0]?.index ?? '—'} />
      </div>
      <div className="panel">
        <span className="label">Highlighted matches</span>
        <p className="whitespace-pre-wrap break-words rounded-xl bg-neutral-100 p-4 font-mono text-sm dark:bg-neutral-800/60">{highlighted}</p>
        {result.matches.length > 0 && (
          <ul className="mt-4 space-y-1 font-mono text-sm">
            {result.matches.map((m, i) => (
              <li key={i}>#{i + 1} “{m.text}” at {m.index}{m.groups.length ? ` — groups: ${m.groups.map((g) => g ?? '∅').join(', ')}` : ''}</li>
            ))}
          </ul>
        )}
      </div>
      <div className="panel">
        <span className="label">Replace preview</span>
        <p className="whitespace-pre-wrap break-words font-mono text-sm">{result.replaced || '—'}</p>
      </div>
    </div>
  );
}
