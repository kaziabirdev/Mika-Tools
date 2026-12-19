import { useMemo, useState } from 'react';
import { CopyButton } from '../../components/ui/primitives';
import { Chips, TextIO } from '../../components/texttool';

const SAMPLE = 'Attack at dawn! Meet at the old bridge.';

export function caesar(text: string, shift: number): string {
  const s = ((shift % 26) + 26) % 26;
  return [...text].map((ch) => {
    const code = ch.codePointAt(0) ?? 0;
    if (code >= 65 && code <= 90) return String.fromCharCode(65 + ((code - 65 + s) % 26));
    if (code >= 97 && code <= 122) return String.fromCharCode(97 + ((code - 97 + s) % 26));
    return ch;
  }).join('');
}

export default function CaesarCipher() {
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<'encrypt' | 'decrypt'>('encrypt');
  const [shift, setShift] = useState(3);

  const effective = mode === 'encrypt' ? shift : -shift;
  const output = useMemo(() => caesar(input, effective), [input, effective]);
  const allShifts = useMemo(
    () => (input ? Array.from({ length: 25 }, (_, i) => ({ shift: i + 1, value: caesar(input, i + 1) })) : []),
    [input],
  );

  return (
    <TextIO
      input={input}
      onInput={setInput}
      output={output}
      sample={SAMPLE}
      outputLabel={mode === 'encrypt' ? 'Ciphertext' : 'Plaintext'}
      downloadName="caesar.txt"
      options={
        <div className="flex flex-wrap items-end gap-6">
          <Chips
            label="Mode"
            value={mode}
            onChange={setMode}
            options={[
              { id: 'encrypt', label: 'Encrypt' },
              { id: 'decrypt', label: 'Decrypt' },
            ]}
          />
          <div>
            <label htmlFor="caesar-shift" className="label">Shift: {shift}</label>
            <input
              id="caesar-shift"
              type="range"
              min={1}
              max={25}
              value={shift}
              onChange={(e) => setShift(parseInt(e.target.value, 10))}
            />
          </div>
          <p className="w-full text-sm opacity-60">
            Shifts Latin letters A–Z only; numbers, punctuation and other scripts pass through.
            A Caesar cipher is a puzzle, not real security — all 25 possibilities are listed below.
          </p>
        </div>
      }
      below={
        allShifts.length > 0 ? (
          <div className="panel">
            <span className="label">Brute force — every shift (click a row to use it)</span>
            <ul className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {allShifts.map((row) => (
                <li key={row.shift} className="flex items-center gap-3 py-2">
                  <button
                    type="button"
                    onClick={() => { setShift(row.shift); setMode('encrypt'); }}
                    className="w-20 shrink-0 text-left text-sm font-semibold hover:text-violet-600 dark:hover:text-violet-300"
                  >
                    Shift {row.shift}
                  </button>
                  <span className="min-w-0 flex-1 truncate font-mono text-sm opacity-80" title={row.value}>
                    {row.value}
                  </span>
                  <CopyButton text={row.value} label="Copy" className="!px-3 !py-1.5" />
                </li>
              ))}
            </ul>
          </div>
        ) : undefined
      }
    />
  );
}
