import { useMemo, useState } from 'react';
import { ModeTabs } from '../../components/calc';
import { TextIO } from '../../components/texttool';

// RFC 4648 Base32 (A-Z, 2-7, = padding)
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
export function base32Encode(bytes: Uint8Array): string {
  let out = '';
  for (let i = 0; i < bytes.length; i += 5) {
    const chunk = bytes.slice(i, i + 5);
    let buffer = 0n;
    chunk.forEach((b) => { buffer = (buffer << 8n) | BigInt(b); });
    buffer <<= BigInt((5 - chunk.length) * 8);
    const chars = Math.ceil((chunk.length * 8) / 5);
    for (let j = 0; j < 8; j++)
      out += j < chars ? ALPHABET[Number((buffer >> BigInt(35 - j * 5)) & 31n)] : '=';
  }
  return out;
}
export function base32Decode(text: string): Uint8Array {
  const clean = text.toUpperCase().replace(/[\s-]/g, '');
  if (!/^[A-Z2-7]*={0,6}$/.test(clean) || clean.replace(/=/g, '').length % 8 === 1)
    throw new Error('Not valid Base32 — only A–Z, 2–7 and = padding are allowed.');
  const body = clean.replace(/=/g, '');
  const bytes: number[] = [];
  for (let i = 0; i < body.length; i += 8) {
    const chunk = body.slice(i, i + 8);
    let buffer = 0n;
    [...chunk].forEach((c) => { buffer = (buffer << 5n) | BigInt(ALPHABET.indexOf(c)); });
    const totalBits = chunk.length * 5;
    const byteCount = Math.floor(totalBits / 8);
    buffer >>= BigInt(totalBits - byteCount * 8);
    for (let j = byteCount - 1; j >= 0; j--) bytes.push(Number((buffer >> BigInt(j * 8)) & 255n));
  }
  return new Uint8Array(bytes);
}
export default function Base32EncoderDecoder() {
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');
  const [text, setText] = useState('foobar');
  const r = useMemo(() => {
    try {
      if (mode === 'encode') return { output: base32Encode(new TextEncoder().encode(text)), error: undefined as string | undefined };
      return { output: new TextDecoder('utf-8', { fatal: true }).decode(base32Decode(text)), error: undefined as string | undefined };
    } catch (e) {
      return { output: '', error: e instanceof Error ? e.message : 'Conversion failed.' };
    }
  }, [mode, text]);
  return (
    <TextIO input={text} onInput={setText} output={r.output} sample={mode === 'encode' ? 'foobar' : 'MZXW6YTBOI======'}
      mono inputLabel={mode === 'encode' ? 'Plain text' : 'Base32 text'}
      outputLabel={mode === 'encode' ? 'Base32 (RFC 4648)' : 'Decoded text'} error={r.error}
      options={
        <ModeTabs value={mode} onChange={(m) => { setMode(m); setText(m === 'encode' ? 'foobar' : 'MZXW6YTBOI======'); }}
          options={[{ value: 'encode', label: 'Encode to Base32' }, { value: 'decode', label: 'Decode from Base32' }]} />
      } />
  );
}
