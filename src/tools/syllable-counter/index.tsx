import { useMemo, useState } from 'react';
import { Stat } from '../../components/calc';
import { TextIO } from '../../components/texttool';
import { countSyllables } from '../readability-score-calculator';

const SAMPLE = 'beautiful syllable queue';

export default function SyllableCounter() {
  const [input, setInput] = useState(SAMPLE);

  const r = useMemo(() => {
    const words = input.match(/[\p{L}]+(?:['’-][\p{L}]+)*/gu) ?? [];
    const rows = words.map((w) => ({ word: w, syllables: countSyllables(w) }));
    const total = rows.reduce((s, x) => s + x.syllables, 0);
    const output = rows.map((x) => `${x.word} — ${x.syllables}`).join('\n');
    return { rows, total, output };
  }, [input]);

  return (
    <div className="space-y-5">
      <TextIO input={input} onInput={setInput} output={r.output} sample={SAMPLE}
        outputLabel="Syllables per word" downloadName="syllables.txt"
        stats={`${r.rows.length} words · ${r.total} total syllables`} />
      {r.rows.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-3">
          <Stat hero label="Total syllables" value={String(r.total)} />
          <Stat label="Words" value={String(r.rows.length)} />
          <Stat label="Average per word"
            value={(r.total / r.rows.length).toFixed(2)} />
        </div>
      )}
      <p className="text-sm opacity-70">
        English estimate using vowel groups with silent-e and consonant+-le rules
        (beautiful = 3, syllable = 3, queue = 1). Proper names and borrowed words may differ
        from a dictionary.
      </p>
    </div>
  );
}
