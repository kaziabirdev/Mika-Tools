import { useMemo, useState } from 'react';
import { CopyButton } from '../../components/ui/primitives';
import { TextIO } from '../../components/texttool';

const SAMPLE = 'Mika Tools 2026';

interface StyleDef {
  id: string;
  label: string;
  upper?: number;
  lower?: number;
  digit?: number;
  exceptions?: Record<string, string>;
  map?: Record<string, string>;
}

const STYLES: StyleDef[] = [
  { id: 'bold', label: 'Bold Serif', upper: 0x1d400, lower: 0x1d41a, digit: 0x1d7ce },
  { id: 'italic', label: 'Italic Serif', upper: 0x1d434, lower: 0x1d44e, exceptions: { h: 'ℎ' } },
  { id: 'bold-italic', label: 'Bold Italic', upper: 0x1d468, lower: 0x1d482 },
  { id: 'script', label: 'Script', upper: 0x1d49c, lower: 0x1d4b6,
    exceptions: { B: 'ℬ', E: 'ℰ', F: 'ℱ', H: 'ℋ', I: 'ℐ', L: 'ℒ', M: 'ℳ', R: 'ℛ', e: 'ℯ', g: 'ℊ', o: 'ℴ' } },
  { id: 'fraktur', label: 'Fraktur', upper: 0x1d504, lower: 0x1d51e,
    exceptions: { C: 'ℭ', H: 'ℌ', I: 'ℑ', R: 'ℜ', Z: 'ℨ' } },
  { id: 'double', label: 'Double-Struck', upper: 0x1d538, lower: 0x1d552, digit: 0x1d7d8,
    exceptions: { C: 'ℂ', H: 'ℍ', N: 'ℕ', P: 'ℙ', Q: 'ℚ', R: 'ℝ', Z: 'ℤ' } },
  { id: 'mono', label: 'Monospace', upper: 0x1d670, lower: 0x1d68a, digit: 0x1d7f6 },
  { id: 'sans-bold', label: 'Sans Bold', upper: 0x1d5d4, lower: 0x1d5ee, digit: 0x1d7ec },
  { id: 'sans-italic', label: 'Sans Italic', upper: 0x1d608, lower: 0x1d622 },
  { id: 'circled', label: 'Circled', upper: 0x24b6, lower: 0x24d0,
    map: { '0': '⓪', '1': '①', '2': '②', '3': '③', '4': '④', '5': '⑤', '6': '⑥', '7': '⑦', '8': '⑧', '9': '⑨' } },
  { id: 'fullwidth', label: 'Fullwidth', upper: 0xff21, lower: 0xff41, digit: 0xff10,
    map: { ' ': '　', '!': '！', '?': '？', '.': '．', ',': '，' } },
  { id: 'smallcaps', label: 'Small Caps',
    map: Object.fromEntries('abcdefghijklmnopqrstuvwxyz'.split('').map((c, i) =>
      [c, 'ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ'[i]])) },
];

export function fancy(text: string, style: StyleDef): string {
  return [...text].map((ch) => {
    if (style.exceptions?.[ch]) return style.exceptions[ch];
    if (style.map?.[ch]) return style.map[ch];
    const code = ch.codePointAt(0) ?? 0;
    if (style.upper && code >= 65 && code <= 90) return String.fromCodePoint(style.upper + code - 65);
    if (style.lower && code >= 97 && code <= 122) return String.fromCodePoint(style.lower + code - 97);
    if (style.digit && code >= 48 && code <= 57) return String.fromCodePoint(style.digit + code - 48);
    return ch;
  }).join('');
}

export default function FancyFontGenerator() {
  const [input, setInput] = useState('');
  const results = useMemo(
    () => (input ? STYLES.map((s) => ({ ...s, value: fancy(input, s) })) : []),
    [input],
  );

  return (
    <TextIO
      input={input}
      onInput={setInput}
      output={results[0]?.value ?? ''}
      sample={SAMPLE}
      inputLabel="Your text (Latin letters)"
      outputLabel="Bold Serif preview"
      placeholder="Type something fancy…"
      downloadName="fancy-text.txt"
      options={
        <p className="text-sm opacity-70">
          These are Unicode look-alike characters, not real fonts — they paste into social media,
          bios and usernames. They cover <strong>Latin letters A–Z</strong> (and digits where the
          set exists); other scripts pass through unchanged. Screen readers may struggle with
          them, so avoid using them for important content.
        </p>
      }
      below={
        results.length > 0 ? (
          <div className="panel">
            <span className="label">All styles — copy any</span>
            <ul className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {results.map((s) => (
                <li key={s.id} className="flex items-center gap-3 py-2.5">
                  <span className="w-32 shrink-0 text-sm font-semibold">{s.label}</span>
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
