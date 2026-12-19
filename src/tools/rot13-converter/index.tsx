import { useMemo, useState } from 'react';
import { Chips, TextIO } from '../../components/texttool';

const SAMPLE = 'Hello Mika Tools!';

export function rot13(text: string): string {
  return [...text].map((ch) => {
    const code = ch.codePointAt(0) ?? 0;
    if (code >= 65 && code <= 90) return String.fromCharCode(65 + ((code - 65 + 13) % 26));
    if (code >= 97 && code <= 122) return String.fromCharCode(97 + ((code - 97 + 13) % 26));
    return ch;
  }).join('');
}

export function rot47(text: string): string {
  return [...text].map((ch) => {
    const code = ch.codePointAt(0) ?? 0;
    if (code >= 33 && code <= 126) return String.fromCharCode(33 + ((code - 33 + 47) % 94));
    return ch;
  }).join('');
}

export default function Rot13Converter() {
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<'rot13' | 'rot47'>('rot13');
  const output = useMemo(
    () => (mode === 'rot13' ? rot13(input) : rot47(input)),
    [input, mode],
  );

  return (
    <TextIO
      input={input}
      onInput={setInput}
      output={output}
      sample={mode === 'rot13' ? SAMPLE : 'Hello, World! 123'}
      outputLabel={mode === 'rot13' ? 'ROT13 text' : 'ROT47 text'}
      downloadName={`${mode}.txt`}
      mono
      options={
        <>
          <Chips
            label="Variant"
            value={mode}
            onChange={setMode}
            options={[
              { id: 'rot13', label: 'ROT13 (letters)' },
              { id: 'rot47', label: 'ROT47 (all printable ASCII)' },
            ]}
          />
          <p className="text-sm opacity-60">
            Both are self-inverse: applying the same conversion to the result gives back the
            original, so one box both encodes and decodes. This hides spoilers — it is not
            encryption.
          </p>
        </>
      }
    />
  );
}
