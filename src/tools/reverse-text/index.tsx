import { useMemo, useState } from 'react';
import { Chips, TextIO, graphemes } from '../../components/texttool';

const SAMPLE = 'Hello Mika Tools!\nEmoji stay intact 👨‍👩‍👧‍👦🇧🇩 and café too.';

export function reverseText(text: string, mode: 'chars' | 'words' | 'lines'): string {
  if (!text) return '';
  if (mode === 'chars') return graphemes(text).reverse().join('');
  if (mode === 'lines') return text.split('\n').reverse().join('\n');
  return text
    .split('\n')
    .map((line) => line.split(/(\s+)/).filter((p) => p !== '').reverse().join(''))
    .join('\n');
}

export default function ReverseText() {
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<'chars' | 'words' | 'lines'>('chars');
  const output = useMemo(() => reverseText(input, mode), [input, mode]);

  return (
    <TextIO
      input={input}
      onInput={setInput}
      output={output}
      sample={SAMPLE}
      outputLabel="Reversed text"
      downloadName="reversed.txt"
      options={
        <>
          <Chips
            label="Reverse by"
            value={mode}
            onChange={setMode}
            options={[
              { id: 'chars', label: 'Characters' },
              { id: 'words', label: 'Words (per line)' },
              { id: 'lines', label: 'Lines' },
            ]}
          />
          <p className="text-sm opacity-60">
            Character mode is grapheme-safe: emoji sequences, flags and accented letters are
            reversed as single units, never torn apart.
          </p>
        </>
      }
    />
  );
}
