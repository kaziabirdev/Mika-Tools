import { useMemo, useState } from 'react';
import { Chips, TextIO } from '../../components/texttool';

const SAMPLE = 'Mika';

export function textToBinary(text: string): string {
  const bytes = new TextEncoder().encode(text);
  return [...bytes].map((b) => b.toString(2).padStart(8, '0')).join(' ');
}

export function binaryToText(binary: string): { output: string; error?: string } {
  const cleaned = binary.replace(/0b/gi, '').trim();
  if (!cleaned) return { output: '' };
  if (!/^[01\s]+$/.test(cleaned)) {
    return { output: '', error: 'Binary input may only contain 0, 1 and spaces.' };
  }
  const groups = cleaned.split(/\s+/).filter(Boolean);
  const bytes: number[] = [];
  for (const g of groups) {
    if (g.length % 8 !== 0 && groups.length > 1) {
      return { output: '', error: `Group "${g}" has ${g.length} bits — each byte needs exactly 8 bits.` };
    }
    if (groups.length === 1 && g.length % 8 !== 0) {
      return { output: '', error: `Input has ${g.length} bits, which is not a whole number of 8-bit bytes.` };
    }
    for (let i = 0; i < g.length; i += 8) bytes.push(parseInt(g.slice(i, i + 8), 2));
  }
  try {
    return { output: new TextDecoder('utf-8', { fatal: true }).decode(new Uint8Array(bytes)) };
  } catch {
    return { output: '', error: 'Those bytes are not valid UTF-8 text.' };
  }
}

export default function BinaryTextConverter() {
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');

  const { output, error } = useMemo(() => {
    if (!input) return { output: '', error: undefined as string | undefined };
    return mode === 'encode'
      ? { output: textToBinary(input), error: undefined }
      : binaryToText(input);
  }, [input, mode]);

  return (
    <TextIO
      input={input}
      onInput={setInput}
      output={output}
      sample={mode === 'encode' ? SAMPLE : '01001101 01101001 01101011 01100001'}
      inputLabel={mode === 'encode' ? 'Text' : 'Binary (8-bit groups)'}
      outputLabel={mode === 'encode' ? 'Binary' : 'Text'}
      placeholder={mode === 'encode' ? 'Type text…' : '01001000 01101001 …'}
      downloadName={mode === 'encode' ? 'binary.txt' : 'decoded.txt'}
      mono
      error={error}
      stats={output && !error
        ? mode === 'encode'
          ? `${output.split(' ').length} bytes`
          : `${output.length} characters`
        : undefined}
      options={
        <>
          <Chips
            label="Direction"
            value={mode}
            onChange={setMode}
            options={[
              { id: 'encode', label: 'Text → Binary' },
              { id: 'decode', label: 'Binary → Text' },
            ]}
          />
          <p className="text-sm opacity-60">
            Uses UTF-8 bytes, so emoji and non-English text convert correctly (they use several
            bytes each).
          </p>
        </>
      }
    />
  );
}
