import { useState } from 'react';
import { ModeTabs } from '../../components/calc';
import { ScoreBar, btnRow, randInt } from '../../components/edu';

type Level = 'easy' | 'medium' | 'hard';
const RANGES: Record<Level, [number, number]> = { easy: [2, 5], medium: [2, 12], hard: [6, 19] };
const makeQ = (level: Level) => { const [lo, hi] = RANGES[level]; return { a: randInt(lo, hi), b: randInt(2, 12) }; };

export default function TimesTableQuiz() {
  const [level, setLevel] = useState<Level>('medium');
  const [q, setQ] = useState(() => makeQ('medium'));
  const [answer, setAnswer] = useState(''); const [feedback, setFeedback] = useState<string | null>(null);
  const [correct, setCorrect] = useState(0); const [total, setTotal] = useState(0); const [streak, setStreak] = useState(0);
  const next = (lv = level) => { setQ(makeQ(lv)); setAnswer(''); setFeedback(null); };
  const submit = () => {
    if (feedback !== null || answer.trim() === '') return;
    const ok = Number(answer) === q.a * q.b;
    setTotal((t) => t + 1); if (ok) { setCorrect((c) => c + 1); setStreak((s) => s + 1); } else setStreak(0);
    setFeedback(ok ? 'Correct! 🎉' : `Not quite — ${q.a} × ${q.b} = ${q.a * q.b}.`);
  };
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <ModeTabs value={level} onChange={(lv) => { setLevel(lv); next(lv); }} options={[
          { value: 'easy', label: 'Easy (2–5)' }, { value: 'medium', label: 'Medium (2–12)' }, { value: 'hard', label: 'Hard (6–19)' }]} />
        <p className="text-center text-5xl font-extrabold tabular-nums" aria-live="polite">{q.a} × {q.b} = ?</p>
        <div className="mx-auto flex max-w-sm gap-2">
          <input aria-label="Your answer" type="number" inputMode="numeric" value={answer} autoFocus
            onChange={(e) => setAnswer(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') feedback === null ? submit() : next(); }}
            className="input w-full text-center text-xl" placeholder="Your answer" />
          {feedback === null
            ? <button type="button" className="btn-primary shrink-0" onClick={submit}>Check</button>
            : <button type="button" className="btn-primary shrink-0" onClick={() => next()}>Next question</button>}
        </div>
        {feedback && <p role="status" className="text-center text-lg font-semibold">{feedback}</p>}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <ScoreBar correct={correct} total={total} />
          <span className="text-sm font-semibold">Streak: {streak} 🔥</span>
          <div className={btnRow}>
            <button type="button" className="btn-secondary" onClick={() => { setCorrect(0); setTotal(0); setStreak(0); next(); }}>Reset score</button>
          </div>
        </div>
      </div>
    </div>
  );
}
