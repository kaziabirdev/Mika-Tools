import { useMemo, useState } from 'react';
import { ResultPanel, Stat, fmtTrim } from '../../components/calc';
import { TextIO } from '../../components/texttool';

const SAMPLE = 'Mika Tools keeps your files on your own device. Every tool runs inside the browser! Is that really true? Yes, and it works offline too.\n\nShort sentences help readers. Longer sentences, when they are carefully written with clear structure and purposeful rhythm, can carry more detail without becoming confusing for the person reading them.';
export default function SentenceCounterAnalyzer() {
  const [text, setText] = useState(SAMPLE);
  const r = useMemo(() => {
    const sentences = text.match(/[^.!?]+[.!?]+["')\]]*/g)?.map((s) => s.trim()).filter(Boolean) ?? [];
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const lengths = sentences.map((s) => s.split(/\s+/).filter(Boolean).length);
    const longest = sentences.length ? sentences[lengths.indexOf(Math.max(...lengths))] : '';
    const shortest = sentences.length ? sentences[lengths.indexOf(Math.min(...lengths))] : '';
    return {
      sentences: sentences.length, words,
      paragraphs: text.trim() ? text.trim().split(/\n\s*\n/).length : 0,
      questions: (text.match(/\?/g) ?? []).length,
      exclamations: (text.match(/!/g) ?? []).length,
      avg: sentences.length ? words / sentences.length : 0,
      longest, shortest, longestWords: lengths.length ? Math.max(...lengths) : 0,
      shortestWords: lengths.length ? Math.min(...lengths) : 0,
    };
  }, [text]);
  return (
    <div className="space-y-5">
      <TextIO input={text} onInput={setText} sample={SAMPLE}
        output={`${r.sentences} sentences, ${r.words} words, ${r.paragraphs} paragraphs\nAverage ${fmtTrim(r.avg, 1)} words per sentence`}
        inputLabel="Your text" outputLabel="Summary" stats={`${r.sentences} sentences · ${r.words} words`} />
      <ResultPanel copyText={`${r.sentences} sentences, ${r.words} words, avg ${fmtTrim(r.avg, 1)} words/sentence`}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Stat hero label="Sentences" value={String(r.sentences)} />
          <Stat label="Words" value={String(r.words)} />
          <Stat label="Avg words / sentence" value={fmtTrim(r.avg, 1)} />
          <Stat label="Paragraphs" value={String(r.paragraphs)} />
          <Stat label="Questions" value={String(r.questions)} />
          <Stat label="Exclamations" value={String(r.exclamations)} />
          <Stat label="Longest sentence" value={`${r.longestWords} words`} sub={r.longest} />
          <Stat label="Shortest sentence" value={`${r.shortestWords} words`} sub={r.shortest} />
        </div>
      </ResultPanel>
    </div>
  );
}
