import { useMemo, useState } from 'react';
import { TextIO, graphemes } from '../../components/texttool';

const SAMPLE = 'Hello World 2026!';

const FLIP: Record<string, string> = {
  a: 'ɐ', b: 'q', c: 'ɔ', d: 'p', e: 'ǝ', f: 'ɟ', g: 'ƃ', h: 'ɥ', i: 'ᴉ', j: 'ɾ',
  k: 'ʞ', l: 'l', m: 'ɯ', n: 'u', o: 'o', p: 'd', q: 'b', r: 'ɹ', s: 's', t: 'ʇ',
  u: 'n', v: 'ʌ', w: 'ʍ', x: 'x', y: 'ʎ', z: 'z',
  A: '∀', B: '𐐒', C: 'Ɔ', D: 'ᗡ', E: 'Ǝ', F: 'Ⅎ', G: '⅁', H: 'H', I: 'I', J: 'ſ',
  K: 'ʞ', L: '˥', M: 'W', N: 'N', O: 'O', P: 'Ԁ', Q: 'Ό', R: 'ᴚ', S: 'S', T: '⊥',
  U: '∩', V: 'Λ', W: 'M', X: 'X', Y: '⅄', Z: 'Z',
  '0': '0', '1': 'Ɩ', '2': 'ᄅ', '3': 'Ɛ', '4': 'ㄣ', '5': 'ϛ', '6': '9', '7': 'ㄥ',
  '8': '8', '9': '6',
  '.': '˙', ',': "'", "'": ',', '"': '„', '!': '¡', '?': '¿', '(': ')', ')': '(',
  '[': ']', ']': '[', '{': '}', '}': '{', '<': '>', '>': '<', '&': '⅋', '_': '‾',
};

export function upsideDown(text: string): string {
  return text
    .split('\n')
    .map((line) => graphemes(line).reverse().map((g) => FLIP[g] ?? g).join(''))
    .join('\n');
}

export default function UpsideDownText() {
  const [input, setInput] = useState('');
  const output = useMemo(() => upsideDown(input), [input]);

  return (
    <TextIO
      input={input}
      onInput={setInput}
      output={output}
      sample={SAMPLE}
      outputLabel="Upside-down text"
      downloadName="upside-down.txt"
      options={
        <p className="text-sm opacity-70">
          Uses Unicode look-alike characters and reverses the order, so the text reads correctly
          when flipped. Covers <strong>Latin letters, digits and common punctuation</strong>;
          other characters pass through unchanged.
        </p>
      }
    />
  );
}
