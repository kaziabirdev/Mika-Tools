import { useMemo, useState } from 'react';
import { CopyButton } from '../../components/ui/primitives';
import { TextIO, graphemes } from '../../components/texttool';

const SAMPLE = 'Mika Tools makes text fancy';

const STYLES = [
  { id: 'strike', label: 'Strikethrough', mark: '̶' },
  { id: 'underline', label: 'Underline', mark: '̲' },
  { id: 'double-underline', label: 'Double Underline', mark: '̳' },
  { id: 'slash', label: 'Slash Through', mark: '̸' },
  { id: 'overline', label: 'Overline', mark: '̅' },
  { id: 'cross', label: 'Crossed Out', mark: '̵' },
];

export function applyMark(text: string, mark: string): string {
  return graphemes(text)
    .map((g) => (g === '\n' || g === ' ' ? g : g + mark))
    .join('');
}

export default function StrikethroughTextGenerator() {
  const [input, setInput] = useState('');
  const results = useMemo(
    () => (input ? STYLES.map((s) => ({ ...s, value: applyMark(input, s.mark) })) : []),
    [input],
  );

  return (
    <TextIO
      input={input}
      onInput={setInput}
      output={results[0]?.value ?? ''}
      sample={SAMPLE}
      outputLabel="Strikethrough preview"
      downloadName="strikethrough.txt"
      options={
        <p className="text-sm opacity-70">
          Adds a Unicode combining mark after every character, so the effect pastes into social
          media, chats and bios that don&apos;t support formatting. Works with any script.
        </p>
      }
      below={
        results.length > 0 ? (
          <div className="panel">
            <span className="label">All styles — copy any</span>
            <ul className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {results.map((s) => (
                <li key={s.id} className="flex items-center gap-3 py-2.5">
                  <span className="w-40 shrink-0 text-sm font-semibold">{s.label}</span>
                  <span className="min-w-0 flex-1 truncate text-base" title={s.value}>{s.value}</span>
                  <CopyButton text={s.value} label="Copy" className="!px-3 !py-1.5" />
                </li>
              ))}
            </ul>
          </div>
        ) : undefined
      }
    />
  );
}
