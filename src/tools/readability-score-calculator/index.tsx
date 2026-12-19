import { useMemo, useState } from 'react';
import { Stat } from '../../components/calc';
import { TextIO } from '../../components/texttool';

const SAMPLE = 'The cat sat on the mat. The dog ran in the sun.';

/** Heuristic English syllable estimate: vowel groups, silent-e and -le rules. */
export function countSyllables(word: string): number {
  const w = word.toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return 0;
  if (w.length <= 3) return 1;
  let count = (w.match(/[aeiouy]+/g) ?? []).length;
  if (w.endsWith('e') && !/(le|ee|ye)$/.test(w)) count -= 1;
  if (w.endsWith('ed') && !/[td]ed$/.test(w) && count > 1) count -= 1;
  return Math.max(1, count);
}

function band(fre: number): string {
  if (fre >= 90) return 'Very easy — 5th grade';
  if (fre >= 80) return 'Easy — 6th grade';
  if (fre >= 70) return 'Fairly easy — 7th grade';
  if (fre >= 60) return 'Plain English — 8th–9th grade';
  if (fre >= 50) return 'Fairly difficult — 10th–12th grade';
  if (fre >= 30) return 'Difficult — college';
  return 'Very difficult — graduate';
}

export default function ReadabilityScore() {
  const [input, setInput] = useState(SAMPLE);

  const r = useMemo(() => {
    const words = input.match(/[\p{L}]+(?:['’-][\p{L}]+)*/gu) ?? [];
    const sentences = Math.max(1, (input.match(/[.!?]+(?=\s|$)/g) ?? []).length);
    const syllables = words.reduce((s, w) => s + countSyllables(w), 0);
    const complex = words.filter((w) => countSyllables(w) >= 3).length;
    const asl = words.length / sentences;
    const asw = words.length ? syllables / words.length : 0;
    const fre = 206.835 - 1.015 * asl - 84.6 * asw;
    const fk = 0.39 * asl + 11.8 * asw - 15.59;
    const fog = 0.4 * (asl + (words.length ? (complex / words.length) * 100 : 0));
    return { words: words.length, sentences, syllables, asl, asw, fre, fk, fog };
  }, [input]);

  const summary = r.words
    ? `Flesch Reading Ease: ${r.fre.toFixed(1)} (${band(r.fre)})\n` +
      `Flesch–Kincaid Grade: ${r.fk.toFixed(1)}\nGunning Fog Index: ${r.fog.toFixed(1)}\n` +
      `${r.words} words · ${r.sentences} sentences · ${r.syllables} syllables`
    : '';

  return (
    <div className="space-y-5">
      <TextIO input={input} onInput={setInput} output={summary} sample={SAMPLE}
        outputLabel="Readability summary" downloadName="readability.txt"
        stats={`${r.words} words · ${r.sentences} sentences`} />
      {r.words > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Stat hero label="Flesch Reading Ease" value={r.fre.toFixed(1)} sub={band(r.fre)} />
          <Stat label="Flesch–Kincaid Grade" value={r.fk.toFixed(1)} sub="US school grade level" />
          <Stat label="Gunning Fog" value={r.fog.toFixed(1)} sub="Years of education to read easily" />
          <Stat label="Avg sentence / syllables" value={`${r.asl.toFixed(1)} words`}
            sub={`${r.asw.toFixed(2)} syllables per word`} />
        </div>
      )}
      <p className="text-sm opacity-70">
        Estimate for English text: syllables are counted with a vowel-group heuristic, so unusual
        words can shift the score. Short samples are unstable — use at least a paragraph.
      </p>
    </div>
  );
}
