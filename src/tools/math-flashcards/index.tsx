import { useState } from 'react';
import { ModeTabs } from '../../components/calc';
import { BigCard, ScoreBar, btnRow, randInt } from '../../components/edu';

type Op = 'add' | 'sub' | 'mul' | 'div' | 'mix';
type Level = 'easy' | 'medium' | 'hard';
const MAX: Record<Level, number> = { easy: 20, medium: 100, hard: 999 };
function makeCard(op: Op, level: Level) {
  const max = MAX[level];
  const chosen = op === 'mix' ? (['add', 'sub', 'mul', 'div'] as Op[])[randInt(0, 3)] : op;
  if (chosen === 'mul') { const a = randInt(2, level === 'easy' ? 9 : level === 'medium' ? 15 : 49); const b = randInt(2, 12); return { text: `${a} × ${b}`, answer: a * b }; }
  if (chosen === 'div') { const b = randInt(2, 12); const ans = randInt(2, level === 'easy' ? 9 : 25); return { text: `${b * ans} ÷ ${b}`, answer: ans }; }
  const a = randInt(2, max), b = randInt(2, max);
  return chosen === 'add' ? { text: `${a} + ${b}`, answer: a + b } : { text: `${Math.max(a, b)} − ${Math.min(a, b)}`, answer: Math.abs(a - b) };
}
export default function MathFlashcards() {
  const [op, setOp] = useState<Op>('mix'); const [level, setLevel] = useState<Level>('easy');
  const [card, setCard] = useState(() => makeCard('mix', 'easy'));
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState(0); const [seen, setSeen] = useState(0);
  const next = (o = op, l = level) => { setCard(makeCard(o, l)); setFlipped(false); };
  const mark = (ok: boolean) => { setSeen((s) => s + 1); if (ok) setKnown((k) => k + 1); next(); };
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <ModeTabs value={op} onChange={(o) => { setOp(o); next(o, level); }} options={[
          { value: 'add', label: 'Addition' }, { value: 'sub', label: 'Subtraction' }, { value: 'mul', label: 'Multiplication' },
          { value: 'div', label: 'Division' }, { value: 'mix', label: 'Mixed' }]} />
        <ModeTabs value={level} onChange={(l) => { setLevel(l); next(op, l); }} options={[
          { value: 'easy', label: 'Easy' }, { value: 'medium', label: 'Medium' }, { value: 'hard', label: 'Hard' }]} />
        <BigCard onClick={() => setFlipped((f) => !f)}>
          <span className="text-5xl font-extrabold tabular-nums">{card.text}</span>
          {flipped
            ? <span className="text-3xl font-bold text-violet-600 dark:text-violet-400">= {card.answer}</span>
            : <span className="text-sm opacity-60">Tap the card to reveal the answer</span>}
        </BigCard>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <ScoreBar correct={known} total={seen} />
          <div className={btnRow}>
            <button type="button" className="btn-secondary" onClick={() => mark(false)}>Still learning</button>
            <button type="button" className="btn-primary" onClick={() => mark(true)}>I knew it ✓</button>
            <button type="button" className="btn-secondary" onClick={() => { setKnown(0); setSeen(0); next(); }}>Reset</button>
          </div>
        </div>
      </div>
    </div>
  );
}
