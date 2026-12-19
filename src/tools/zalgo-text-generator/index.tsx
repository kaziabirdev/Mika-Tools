import { useMemo, useState } from 'react';
import { Dices } from 'lucide-react';
import { TextIO, graphemes } from '../../components/texttool';

const SAMPLE = 'Mika Tools';

const UP = ['̍', '̎', '̄', '̅', '̿', '̑', '̆', '̐', '͒', '͗', '͑', '̇', '̈', '̊', '͂', '̓', '̈́', '͊', '͋', '͌', '̃', '̂', '̌', '͐', '́', '̋', '̏', '̽', '̉', 'ͣ', 'ͤ', 'ͥ', 'ͦ', 'ͧ', 'ͨ', 'ͩ', 'ͪ', 'ͫ', 'ͬ', 'ͭ', 'ͮ', 'ͯ', '̾', '͛', '͆', '̚'];
const MID = ['̕', '̛', '̀', '́', '͘', '̡', '̢', '̧', '̨', '̴', '̵', '̶', '͜', '͝', '͞', '͟', '͠', '͢', '̸', '̷', '͡', ' ҉'];
const DOWN = ['̖', '̗', '̘', '̙', '̜', '̝', '̞', '̟', '̠', '̤', '̥', '̦', '̩', '̪', '̫', '̬', '̭', '̮', '̯', '̰', '̱', '̲', '̳', '̹', '̺', '̻', '̼', 'ͅ', '͇', '͈', '͉', '͍', '͎', '͓', '͔', '͕', '͖', '͙', '͚', '̣'];

export function zalgo(text: string, intensity: number, seed: number): string {
  let s = seed >>> 0 || 1;
  const rand = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const marks = (pool: string[], max: number) => {
    const n = Math.floor(rand() * (max + 1));
    let out = '';
    for (let i = 0; i < n; i++) out += pool[Math.floor(rand() * pool.length)];
    return out;
  };
  return graphemes(text)
    .map((g) => {
      if (g === '\n' || g === ' ') return g;
      return g + marks(UP, intensity) + marks(MID, Math.ceil(intensity / 2)) + marks(DOWN, intensity);
    })
    .join('');
}

export default function ZalgoTextGenerator() {
  const [input, setInput] = useState('');
  const [intensity, setIntensity] = useState(6);
  const [seed, setSeed] = useState(13);
  const output = useMemo(() => zalgo(input, intensity, seed), [input, intensity, seed]);

  return (
    <TextIO
      input={input}
      onInput={setInput}
      output={output}
      sample={SAMPLE}
      outputLabel="Zalgo text"
      downloadName="zalgo.txt"
      options={
        <div className="flex flex-wrap items-end gap-6">
          <div>
            <label htmlFor="zalgo-intensity" className="label">
              Intensity: {intensity} {intensity <= 3 ? '(mild)' : intensity <= 8 ? '(creepy)' : '(maximum chaos)'}
            </label>
            <input
              id="zalgo-intensity"
              type="range"
              min={1}
              max={15}
              value={intensity}
              onChange={(e) => setIntensity(parseInt(e.target.value, 10))}
            />
          </div>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setSeed(Math.floor(Math.random() * 1e9))}
          >
            <Dices className="h-4 w-4" /> Regenerate
          </button>
          <p className="w-full text-sm opacity-60">
            Stacks Unicode combining marks above, through and below each character. Some platforms
            trim excessive marks — if it looks tamer after pasting, that is the platform, not the
            generator.
          </p>
        </div>
      }
    />
  );
}
