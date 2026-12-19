import { useMemo, useState } from 'react';
import { TextIO, Toggle } from '../../components/texttool';

const SAMPLE = 'banana';

export default function LetterFrequencyAnalyzer() {
  const [input, setInput] = useState(SAMPLE);
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [includeDigits, setIncludeDigits] = useState(false);

  const r = useMemo(() => {
    const chars = [...input].filter((c) =>
      includeDigits ? /[\p{L}\p{N}]/u.test(c) : /\p{L}/u.test(c));
    const counts = new Map<string, number>();
    for (const c of chars) {
      const key = caseSensitive ? c : c.toLowerCase();
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    const rows = [...counts.entries()]
      .map(([char, count]) => ({ char, count, pct: chars.length ? (count / chars.length) * 100 : 0 }))
      .sort((a, b) => b.count - a.count || a.char.localeCompare(b.char));
    const output = rows.map((x) => `${x.char} — ${x.count} (${x.pct.toFixed(1)}%)`).join('\n');
    return { rows, total: chars.length, output };
  }, [input, caseSensitive, includeDigits]);

  return (
    <TextIO input={input} onInput={setInput} output={r.output} sample={SAMPLE} mono
      outputLabel="Letter frequency" downloadName="letter-frequency.txt"
      stats={`${r.total.toLocaleString()} letters · ${r.rows.length} distinct`}
      options={<div className="flex flex-wrap items-end gap-6">
        <Toggle label="Case-sensitive (A ≠ a)" checked={caseSensitive} onChange={setCaseSensitive} />
        <Toggle label="Include digits" checked={includeDigits} onChange={setIncludeDigits} />
      </div>}
      below={r.rows.length > 0 ? (
        <div className="panel space-y-1.5">
          <span className="label">Distribution</span>
          {r.rows.slice(0, 30).map((x) => (
            <div key={x.char} className="flex items-center gap-3 text-sm">
              <span className="w-6 font-mono font-semibold">{x.char}</span>
              <div className="h-3 flex-1 overflow-hidden rounded bg-neutral-200 dark:bg-neutral-800">
                <div className="h-full rounded bg-violet-500"
                  style={{ width: `${Math.max(1, x.pct)}%` }} />
              </div>
              <span className="w-24 text-right tabular-nums">{x.count} · {x.pct.toFixed(1)}%</span>
            </div>
          ))}
        </div>
      ) : undefined} />
  );
}
