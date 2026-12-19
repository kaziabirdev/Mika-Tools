import { useMemo, useState } from 'react';
import { Chips, TextIO, Toggle } from '../../components/texttool';

const SAMPLE = 'apple\nbanana\nApple\ncherry\nbanana\napple\ndate\ncherry';

export function dedupeLines(
  text: string,
  keep: 'first' | 'last',
  caseSensitive: boolean,
  trimCompare: boolean,
): { output: string; total: number; removed: number } {
  if (!text) return { output: '', total: 0, removed: 0 };
  const lines = text.replace(/\r\n?/g, '\n').split('\n');
  const key = (l: string) => {
    let k = trimCompare ? l.trim() : l;
    if (!caseSensitive) k = k.toLowerCase();
    return k;
  };
  const seen = new Set<string>();
  const kept: string[] = [];
  const order = keep === 'first' ? lines : [...lines].reverse();
  for (const line of order) {
    const k = key(line);
    if (seen.has(k)) continue;
    seen.add(k);
    kept.push(line);
  }
  const result = keep === 'first' ? kept : kept.reverse();
  return { output: result.join('\n'), total: lines.length, removed: lines.length - result.length };
}

export default function DuplicateLineRemover() {
  const [input, setInput] = useState('');
  const [keep, setKeep] = useState<'first' | 'last'>('first');
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [trimCompare, setTrimCompare] = useState(true);

  const { output, total, removed } = useMemo(
    () => dedupeLines(input, keep, caseSensitive, trimCompare),
    [input, keep, caseSensitive, trimCompare],
  );

  return (
    <TextIO
      input={input}
      onInput={setInput}
      output={output}
      sample={SAMPLE}
      inputLabel="Lines (one per row)"
      outputLabel="Unique lines"
      placeholder={'Paste your list here — one item per line…'}
      downloadName="unique-lines.txt"
      stats={input ? `${total} lines in · ${removed} duplicate${removed === 1 ? '' : 's'} removed · ${total - removed} kept` : undefined}
      options={
        <div className="flex flex-wrap items-end gap-6">
          <Chips
            label="Keep"
            value={keep}
            onChange={setKeep}
            options={[
              { id: 'first', label: 'First occurrence' },
              { id: 'last', label: 'Last occurrence' },
            ]}
          />
          <Toggle label="Case-sensitive" checked={caseSensitive} onChange={setCaseSensitive} />
          <Toggle label="Ignore surrounding spaces" checked={trimCompare} onChange={setTrimCompare} />
        </div>
      }
    />
  );
}
