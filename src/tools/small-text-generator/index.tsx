import { useMemo, useState } from 'react';
import { TextIO } from '../../components/texttool';

const SAMPLE = 'Mika Tools 2026';
const SUPER: Record<string, string> = {
  a: 'ᵃ', b: 'ᵇ', c: 'ᶜ', d: 'ᵈ', e: 'ᵉ', f: 'ᶠ', g: 'ᵍ', h: 'ʰ', i: 'ⁱ', j: 'ʲ', k: 'ᵏ', l: 'ˡ', m: 'ᵐ',
  n: 'ⁿ', o: 'ᵒ', p: 'ᵖ', q: '۹', r: 'ʳ', s: 'ˢ', t: 'ᵗ', u: 'ᵘ', v: 'ᵛ', w: 'ʷ', x: 'ˣ', y: 'ʸ', z: 'ᶻ',
  '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
  '+': '⁺', '-': '⁻', '=': '⁼', '(': '⁽', ')': '⁾',
};
const SUB: Record<string, string> = {
  a: 'ₐ', e: 'ₑ', h: 'ₕ', i: 'ᵢ', j: 'ⱼ', k: 'ₖ', l: 'ₗ', m: 'ₘ', n: 'ₙ', o: 'ₒ', p: 'ₚ', r: 'ᵣ', s: 'ₛ',
  t: 'ₜ', u: 'ᵤ', v: 'ᵥ', x: 'ₓ',
  '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉',
  '+': '₊', '-': '₋', '=': '₌', '(': '₍', ')': '₎',
};
const convert = (text: string, map: Record<string, string>) =>
  [...text].map((c) => map[c.toLowerCase()] ?? c).join('');

export default function SmallTextGenerator() {
  const [text, setText] = useState(SAMPLE);
  const sup = useMemo(() => convert(text, SUPER), [text]);
  const sub = useMemo(() => convert(text, SUB), [text]);
  return (
    <div className="space-y-5">
      <TextIO input={text} onInput={setText} output={sup} sample={SAMPLE}
        inputLabel="Your text" outputLabel="Superscript (tiny raised text)"
        below={
          <div className="panel space-y-2">
            <span className="label">Subscript (tiny lowered text)</span>
            <p className="break-words text-2xl" aria-label="Subscript preview">{sub || '—'}</p>
            <p className="text-sm opacity-70">
              Unicode has no subscript form for b, c, d, f, g, q, w, y or z, so those letters stay normal size in subscript.
              Superscript q uses a look-alike character. Copy from the result box for superscript.
            </p>
          </div>
        } />
    </div>
  );
}
