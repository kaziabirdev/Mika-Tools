import { useMemo, useState } from 'react';
import { Dices } from 'lucide-react';
import { Chips, TextIO, Toggle } from '../../components/texttool';

const WORDS = (
  'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ' +
  'ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco ' +
  'laboris nisi aliquip ex ea commodo consequat duis aute irure in reprehenderit voluptate ' +
  'velit esse cillum fugiat nulla pariatur excepteur sint occaecat cupidatat non proident ' +
  'sunt culpa qui officia deserunt mollit anim id est laborum perspiciatis unde omnis iste ' +
  'natus error voluptatem accusantium doloremque laudantium totam rem aperiam eaque ipsa quae ' +
  'ab illo inventore veritatis quasi architecto beatae vitae dicta explicabo nemo enim ipsam ' +
  'voluptatem quia voluptas aspernatur odit aut fugit consequuntur magni dolores eos ratione ' +
  'sequi nesciunt neque porro quisquam numquam eius modi tempora incidunt magnam quaerat'
).split(' ');

function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function generateLorem(
  unit: 'paragraphs' | 'sentences' | 'words',
  count: number,
  startWithLorem: boolean,
  seed: number,
): string {
  const rand = rng(seed);
  const pick = () => WORDS[Math.floor(rand() * WORDS.length)];
  const sentence = (first: boolean) => {
    const n = 6 + Math.floor(rand() * 9);
    const words = Array.from({ length: n }, pick);
    if (first && startWithLorem) words.splice(0, 5, 'Lorem', 'ipsum', 'dolor', 'sit', 'amet');
    else words[0] = words[0][0].toUpperCase() + words[0].slice(1);
    return words.join(' ') + '.';
  };
  if (unit === 'words') {
    const words = Array.from({ length: count }, pick);
    if (startWithLorem && count >= 2) words.splice(0, 2, 'Lorem', 'ipsum');
    else if (words.length) words[0] = words[0][0].toUpperCase() + words[0].slice(1);
    return words.join(' ');
  }
  if (unit === 'sentences') {
    return Array.from({ length: count }, (_, i) => sentence(i === 0)).join(' ');
  }
  return Array.from({ length: count }, (_, p) => {
    const n = 3 + Math.floor(rand() * 4);
    return Array.from({ length: n }, (_, i) => sentence(p === 0 && i === 0)).join(' ');
  }).join('\n\n');
}

export default function LoremIpsumGenerator() {
  const [unit, setUnit] = useState<'paragraphs' | 'sentences' | 'words'>('paragraphs');
  const [count, setCount] = useState(3);
  const [startWithLorem, setStartWithLorem] = useState(true);
  const [seed, setSeed] = useState(42);

  const clamped = Math.max(1, Math.min(unit === 'words' ? 5000 : 100, count || 1));
  const output = useMemo(
    () => generateLorem(unit, clamped, startWithLorem, seed),
    [unit, clamped, startWithLorem, seed],
  );
  const wordCount = output ? output.split(/\s+/).filter(Boolean).length : 0;

  return (
    <TextIO
      input=""
      onInput={() => {}}
      hideInput
      output={output}
      sample=""
      outputLabel="Generated lorem ipsum"
      downloadName="lorem-ipsum.txt"
      stats={`${wordCount.toLocaleString()} words · ${output.length.toLocaleString()} characters`}
      options={
        <div className="flex flex-wrap items-end gap-6">
          <Chips
            label="Unit"
            value={unit}
            onChange={setUnit}
            options={[
              { id: 'paragraphs', label: 'Paragraphs' },
              { id: 'sentences', label: 'Sentences' },
              { id: 'words', label: 'Words' },
            ]}
          />
          <div>
            <label htmlFor="lorem-count" className="label">Count</label>
            <input
              id="lorem-count"
              type="number"
              min={1}
              max={unit === 'words' ? 5000 : 100}
              className="input w-28"
              value={count}
              onChange={(e) => setCount(parseInt(e.target.value, 10) || 0)}
            />
          </div>
          <Toggle label="Start with “Lorem ipsum”" checked={startWithLorem} onChange={setStartWithLorem} />
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setSeed(Math.floor(Math.random() * 1e9))}
          >
            <Dices className="h-4 w-4" /> Regenerate
          </button>
        </div>
      }
    />
  );
}
