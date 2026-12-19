import { useMemo, useState } from 'react';
import { Shuffle } from 'lucide-react';
import { Chips, TextIO, Toggle } from '../../components/texttool';

const SAMPLE = 'banana\nApple 10\ncherry\nApple 2\ndate\nfig';

type Mode = 'az' | 'za' | 'length-asc' | 'length-desc' | 'numeric' | 'shuffle';

export function sortLines(text: string, mode: Mode, removeBlank: boolean, seed: number): string {
  if (!text) return '';
  let lines = text.replace(/\r\n?/g, '\n').split('\n');
  if (removeBlank) lines = lines.filter((l) => l.trim() !== '');
  const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });
  switch (mode) {
    case 'az': lines = [...lines].sort((a, b) => collator.compare(a, b)); break;
    case 'za': lines = [...lines].sort((a, b) => collator.compare(b, a)); break;
    case 'length-asc': lines = [...lines].sort((a, b) => a.length - b.length || collator.compare(a, b)); break;
    case 'length-desc': lines = [...lines].sort((a, b) => b.length - a.length || collator.compare(a, b)); break;
    case 'numeric':
      lines = [...lines].sort((a, b) => {
        const na = parseFloat(a.replace(/[^0-9.+-]/g, ''));
        const nb = parseFloat(b.replace(/[^0-9.+-]/g, ''));
        if (Number.isNaN(na) && Number.isNaN(nb)) return collator.compare(a, b);
        if (Number.isNaN(na)) return 1;
        if (Number.isNaN(nb)) return -1;
        return na - nb;
      });
      break;
    case 'shuffle': {
      let s = seed >>> 0 || 1;
      const rand = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
      lines = [...lines];
      for (let i = lines.length - 1; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1));
        [lines[i], lines[j]] = [lines[j], lines[i]];
      }
      break;
    }
  }
  return lines.join('\n');
}

export default function SortLines() {
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<Mode>('az');
  const [removeBlank, setRemoveBlank] = useState(true);
  const [seed, setSeed] = useState(7);

  const output = useMemo(() => sortLines(input, mode, removeBlank, seed), [input, mode, removeBlank, seed]);
  const lineCount = output ? output.split('\n').length : 0;

  return (
    <TextIO
      input={input}
      onInput={setInput}
      output={output}
      sample={SAMPLE}
      inputLabel="Lines (one per row)"
      outputLabel="Sorted lines"
      downloadName="sorted-lines.txt"
      stats={input ? `${lineCount} lines` : undefined}
      options={
        <div className="flex flex-wrap items-end gap-6">
          <Chips
            label="Sort order"
            value={mode}
            onChange={setMode}
            options={[
              { id: 'az', label: 'A → Z' },
              { id: 'za', label: 'Z → A' },
              { id: 'length-asc', label: 'Shortest first' },
              { id: 'length-desc', label: 'Longest first' },
              { id: 'numeric', label: 'Numeric value' },
              { id: 'shuffle', label: 'Shuffle' },
            ]}
          />
          <Toggle label="Remove blank lines" checked={removeBlank} onChange={setRemoveBlank} />
          {mode === 'shuffle' && (
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setSeed(Math.floor(Math.random() * 1e9))}
            >
              <Shuffle className="h-4 w-4" /> Shuffle again
            </button>
          )}
          <p className="w-full text-sm opacity-60">
            A → Z uses natural ordering, so “Apple 2” comes before “Apple 10”.
          </p>
        </div>
      }
    />
  );
}
