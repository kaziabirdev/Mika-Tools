import { useState } from 'react';
import { ModeTabs } from '../../components/calc';
import { ScoreBar, btnRow, randInt, speak } from '../../components/edu';

const WORDS: Record<string, string[]> = {
  easy: ['apple','bridge','garden','pencil','rabbit','school','summer','tiger','window','yellow','banana','castle','dolphin','elephant','flower'],
  medium: ['adventure','butterfly','calendar','dinosaur','emerald','festival','guitar','hospital','island','journey','kitchen','library','mountain','notebook','octopus'],
  hard: ['accommodation','bureaucracy','conscientious','discipline','environment','fluorescent','guarantee','hierarchy','intelligence','knowledge','liaison','miscellaneous','necessary','occurrence','phenomenon','questionnaire','rhythm','silhouette','tomorrow','vocabulary'],
};
type Level = keyof typeof WORDS;
export default function SpellingBee() {
  const [level, setLevel] = useState<Level>('easy');
  const [word, setWord] = useState(() => WORDS.easy[randInt(0, WORDS.easy.length - 1)]);
  const [guess, setGuess] = useState(''); const [feedback, setFeedback] = useState<string | null>(null);
  const [correct, setCorrect] = useState(0); const [total, setTotal] = useState(0);
  const [custom, setCustom] = useState('');
  const customWords = custom.split(/[\n,]+/).map((s) => s.trim().toLowerCase()).filter(Boolean);
  const pool = customWords.length ? customWords : WORDS[level];
  const next = (p = pool) => { setWord(p[randInt(0, p.length - 1)]); setGuess(''); setFeedback(null); };
  const check = () => {
    if (feedback !== null || !guess.trim()) return;
    const ok = guess.trim().toLowerCase() === word;
    setTotal((t) => t + 1); if (ok) setCorrect((c) => c + 1);
    setFeedback(ok ? `Correct! The word is “${word}”. 🎉` : `Not quite — the correct spelling is “${word}”.`);
  };
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <ModeTabs value={level} onChange={(l) => { setLevel(l); next(WORDS[l]); }} options={[
          { value: 'easy', label: 'Easy' }, { value: 'medium', label: 'Medium' }, { value: 'hard', label: 'Hard' }]} />
        <p className="text-sm opacity-70">Listen to the word, then type its spelling. The word stays hidden until you check.</p>
        <div className={btnRow}>
          <button type="button" className="btn-primary" onClick={() => speak(word)}>🔊 Hear the word</button>
          <button type="button" className="btn-secondary" onClick={() => speak(word)}>Hear it again</button>
          <span className="text-sm opacity-70">{word.length} letters</span>
        </div>
        <div className="flex max-w-md gap-2">
          <input aria-label="Type the spelling" value={guess} autoComplete="off" autoCapitalize="none"
            onChange={(e) => setGuess(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') feedback === null ? check() : next(); }}
            className="input w-full" placeholder="Type the spelling…" />
          {feedback === null
            ? <button type="button" className="btn-primary shrink-0" onClick={check}>Check spelling</button>
            : <button type="button" className="btn-primary shrink-0" onClick={() => next()}>Next word</button>}
        </div>
        {feedback && <p role="status" className="text-lg font-semibold">{feedback}</p>}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <ScoreBar correct={correct} total={total} />
          <button type="button" className="btn-secondary" onClick={() => { setCorrect(0); setTotal(0); next(); }}>Reset score</button>
        </div>
        <label className="block">
          <span className="label">Your own word list (optional, one per line — overrides level)</span>
          <textarea aria-label="Your own word list" value={custom} onChange={(e) => setCustom(e.target.value)} rows={3}
            className="input w-full" placeholder={'photosynthesis\nchrysanthemum'} />
        </label>
        {customWords.length > 0 && (
          <button type="button" className="btn-secondary" onClick={() => next(customWords)}>Use my {customWords.length} words</button>
        )}
      </div>
    </div>
  );
}
