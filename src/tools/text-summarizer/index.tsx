import { useMemo, useState } from 'react';
import { NumField } from '../../components/calc';
import { TextIO } from '../../components/texttool';

const SAMPLE = 'Photosynthesis is the process plants use to turn sunlight, water and carbon dioxide into oxygen and glucose. This process takes place mainly in the leaves, inside structures called chloroplasts. Chlorophyll, the green pigment in leaves, captures light energy for the reaction. The oxygen released during photosynthesis comes from water molecules that are split apart. Photosynthesis sustains nearly all life on Earth, either directly or indirectly. Animals depend on plants for food and for the oxygen they breathe. Farmers also rely on photosynthesis because crop yields depend on sunlight and healthy leaves. Scientists study photosynthesis to improve crops and to design artificial systems that capture carbon.';
const STOP = new Set('the a an and or of to in is are was were for on with as by at from this that it its be'.split(' '));
export function summarize(text: string, count: number): string {
  const sentences = text.match(/[^.!?]+[.!?]+["')\]]*\s*/g)?.map((s) => s.trim()).filter(Boolean) ?? [];
  if (sentences.length <= count) return sentences.join(' ');
  const freq = new Map<string, number>();
  text.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/)
    .filter((w) => w.length > 2 && !STOP.has(w))
    .forEach((w) => freq.set(w, (freq.get(w) ?? 0) + 1));
  const scored = sentences.map((s, idx) => {
    const words = s.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);
    const score = words.reduce((sum, w) => sum + (freq.get(w) ?? 0), 0) / Math.max(1, words.length);
    return { s, idx, score: score + (idx === 0 ? 0.5 : 0) };
  });
  return scored.sort((x, y) => y.score - x.score).slice(0, count)
    .sort((x, y) => x.idx - y.idx).map((x) => x.s).join(' ');
}
export default function TextSummarizer() {
  const [text, setText] = useState(SAMPLE);
  const [countS, setCount] = useState('3');
  const count = Math.min(20, Math.max(1, Math.floor(Number(countS) || 3)));
  const output = useMemo(() => summarize(text, count), [text, count]);
  const inWords = text.trim() ? text.trim().split(/\s+/).length : 0;
  const outWords = output.trim() ? output.trim().split(/\s+/).length : 0;
  return (
    <div className="space-y-5">
      <p className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
        Extractive summary — this picks the most important original sentences by word frequency. It is not AI and does not rewrite your text.
      </p>
      <TextIO input={text} onInput={setText} output={output} sample={SAMPLE}
        inputLabel="Original text" outputLabel="Extractive summary"
        stats={`${inWords} → ${outWords} words`}
        options={<div className="max-w-xs"><NumField label="Sentences to keep" value={countS} onChange={setCount} /></div>} />
    </div>
  );
}
