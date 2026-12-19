import { useMemo, useState } from 'react';
import { NumField, ResultPanel, Stat, fmtTrim } from '../../components/calc';
import { TextIO } from '../../components/texttool';

const SAMPLE = 'Reading is one of the simplest ways to learn something new every day. A short article can teach a skill, explain a difficult idea, or tell a story that stays with you for years. When you know how long a text takes to read, you can plan your time better and decide what deserves your attention first.';
const fmtTime = (minutes: number) => {
  const totalSec = Math.round(minutes * 60);
  const m = Math.floor(totalSec / 60); const s = totalSec % 60;
  return m ? `${m} min ${s} sec` : `${s} sec`;
};
export default function ReadingTimeCalculator() {
  const [text, setText] = useState(SAMPLE);
  const [wpmS, setWpm] = useState('200');
  const r = useMemo(() => {
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const chars = text.length;
    const wpm = Math.min(1000, Math.max(30, Number(wpmS) || 200));
    return { words, chars, wpm, reading: words / wpm, speaking: words / 130, slow: words / 150, fast: words / 300 };
  }, [text, wpmS]);
  return (
    <div className="space-y-5">
      <TextIO input={text} onInput={setText} sample={SAMPLE}
        output={`${r.words} words\nReading: ${fmtTime(r.reading)} at ${r.wpm} wpm\nSpeaking: ${fmtTime(r.speaking)} at 130 wpm`}
        inputLabel="Your text" outputLabel="Summary" stats={`${r.words} words`} />
      <div className="panel">
        <NumField label="Your reading speed (words per minute)" value={wpmS} onChange={setWpm} suffix="wpm" />
        <p className="mt-2 text-sm opacity-70">Average adult silent reading is about 200–250 wpm; speaking aloud is about 130 wpm.</p>
      </div>
      <ResultPanel copyText={`${r.words} words — reading time ${fmtTime(r.reading)} at ${r.wpm} wpm`}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Stat hero label={`Reading time at ${r.wpm} wpm`} value={fmtTime(r.reading)} sub={`${r.words} words · ${r.chars} characters`} />
          <Stat hero label="Speaking time at 130 wpm" value={fmtTime(r.speaking)} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Stat label="Slow reading (150 wpm)" value={fmtTime(r.slow)} />
          <Stat label="Fast reading (300 wpm)" value={fmtTime(r.fast)} />
        </div>
        <p className="text-sm opacity-70">Decimal minutes: {fmtTrim(r.reading, 2)} min reading, {fmtTrim(r.speaking, 2)} min speaking.</p>
      </ResultPanel>
    </div>
  );
}
