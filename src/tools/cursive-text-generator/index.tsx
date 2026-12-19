import { useMemo, useState } from 'react';
import { TextIO } from '../../components/texttool';
import { CopyButton } from '../../components/ui/primitives';

const SAMPLE = 'Mika Tools';
const SCRIPT_EXC: Record<string, string> = {
  B: 'ℬ', E: 'ℰ', F: 'ℱ', H: 'ℋ', I: 'ℐ', L: 'ℒ', M: 'ℳ', R: 'ℛ', e: 'ℯ', g: 'ℊ', o: 'ℴ',
};
function styled(text: string, upper: number, lower: number, digit?: number, exc?: Record<string, string>): string {
  return [...text].map((c) => {
    if (exc?.[c]) return exc[c];
    if (c >= 'A' && c <= 'Z') return String.fromCodePoint(upper + c.charCodeAt(0) - 65);
    if (c >= 'a' && c <= 'z') return String.fromCodePoint(lower + c.charCodeAt(0) - 97);
    if (digit && c >= '0' && c <= '9') return String.fromCodePoint(digit + c.charCodeAt(0) - 48);
    return c;
  }).join('');
}
export default function CursiveTextGenerator() {
  const [text, setText] = useState(SAMPLE);
  const script = useMemo(() => styled(text, 0x1d49c, 0x1d4b6, undefined, SCRIPT_EXC), [text]);
  const boldScript = useMemo(() => styled(text, 0x1d4d0, 0x1d4ea), [text]);
  return (
    <div className="space-y-5">
      <TextIO input={text} onInput={setText} output={script} sample={SAMPLE}
        inputLabel="Your text" outputLabel="Cursive / script text"
        below={
          <div className="panel space-y-3">
            <span className="label">Bold cursive</span>
            <p className="break-words text-3xl" aria-label="Bold cursive preview">{boldScript || '—'}</p>
            <CopyButton text={boldScript} label="Copy bold cursive" />
            <p className="text-sm opacity-70">Real Unicode mathematical script characters — they paste into social posts, bios and messages. Latin letters only; other characters pass through unchanged.</p>
          </div>
        } />
    </div>
  );
}
