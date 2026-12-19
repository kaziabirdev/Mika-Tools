import { useMemo, useState } from 'react';
import { TextIO, Toggle, graphemes } from '../../components/texttool';

const SAMPLE = 'Hello 👋 World 🌍! Great job 🎉👍🏽 Family 👨‍👩‍👧‍👦 Flag 🇧🇩 Heart ❤️ Star ⭐';

const EMOJI_RE = /[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{1F3FB}-\u{1F3FF}\uFE0F\u20E3]/u;

export function removeEmoji(
  text: string,
  collapseSpaces: boolean,
): { output: string; removed: number } {
  if (!text) return { output: '', removed: 0 };
  let removed = 0;
  const kept = graphemes(text).filter((g) => {
    if (EMOJI_RE.test(g)) { removed++; return false; }
    return true;
  });
  let output = kept.join('');
  if (collapseSpaces) {
    output = output
      .split('\n')
      .map((l) => l.replace(/[ \t]{2,}/g, ' ').replace(/ ([,.!?;:])/g, '$1').trim())
      .join('\n');
  }
  return { output, removed };
}

export default function EmojiRemover() {
  const [input, setInput] = useState('');
  const [collapse, setCollapse] = useState(true);
  const { output, removed } = useMemo(() => removeEmoji(input, collapse), [input, collapse]);

  return (
    <TextIO
      input={input}
      onInput={setInput}
      output={output}
      sample={SAMPLE}
      outputLabel="Text without emoji"
      downloadName="no-emoji.txt"
      stats={input ? `${removed} emoji removed` : undefined}
      options={
        <div className="flex flex-wrap items-center gap-6">
          <Toggle label="Tidy leftover spaces" checked={collapse} onChange={setCollapse} />
          <p className="text-sm opacity-60">
            Removes pictographs, flags, skin-tone modifiers, ZWJ sequences (family emoji) and
            keycap marks. Ordinary symbols like © ™ → stay.
          </p>
        </div>
      }
    />
  );
}
