import { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { NumField, Stat, ResultPanel, CalcError, num, fmt, grid3 } from '../../components/calc';

interface Cat { id: number; name: string; weight: string; score: string }
let nextId = 4;

const letter = (p: number) =>
  p >= 93 ? 'A' : p >= 90 ? 'A-' : p >= 87 ? 'B+' : p >= 83 ? 'B' : p >= 80 ? 'B-'
  : p >= 77 ? 'C+' : p >= 73 ? 'C' : p >= 70 ? 'C-' : p >= 67 ? 'D+' : p >= 63 ? 'D' : p >= 60 ? 'D-' : 'F';

export default function GradeCalculator() {
  const [cats, setCats] = useState<Cat[]>([
    { id: 1, name: 'Assignments', weight: '30', score: '85' },
    { id: 2, name: 'Midterm', weight: '30', score: '78' },
    { id: 3, name: 'Final exam', weight: '40', score: '' },
  ]);
  const [target, setTarget] = useState('90');

  const calc = useMemo(() => {
    let earned = 0, doneWeight = 0, totalWeight = 0, remainingWeight = 0, error: string | null = null;
    for (const c of cats) {
      const w = num(c.weight);
      if (w === null || w < 0) { error = 'Every category needs a weight of 0 or more.'; continue; }
      totalWeight += w;
      const s = num(c.score);
      if (s === null) remainingWeight += w;
      else if (s < 0 || s > 100) error = 'Scores must be between 0 and 100.';
      else { earned += w * s / 100; doneWeight += w; }
    }
    if (!error && totalWeight === 0) error = 'Add at least one category with weight above 0.';
    const currentPct = doneWeight > 0 ? earned / doneWeight * 100 : null;
    const securedPct = totalWeight > 0 ? earned / totalWeight * 100 : 0;
    const t = num(target);
    let needed: number | null = null;
    if (t !== null && remainingWeight > 0 && totalWeight > 0) {
      needed = (t / 100 * totalWeight - earned) / remainingWeight * 100;
    }
    return { earned, doneWeight, totalWeight, remainingWeight, currentPct, securedPct, needed, target: t, error };
  }, [cats, target]);

  const update = (id: number, patch: Partial<Cat>) => setCats((xs) => xs.map((x) => x.id === id ? { ...x, ...patch } : x));
  const copyText = calc.currentPct === null ? '' :
    `Current grade: ${fmt(calc.currentPct)}% (${letter(calc.currentPct)}), secured ${fmt(calc.securedPct)}% of final` +
    (calc.needed !== null ? `, need ${fmt(calc.needed)}% on remaining ${fmt(calc.remainingWeight, 0)}% to reach ${calc.target}%` : '');

  return (
    <div className="space-y-5">
      <div className="panel space-y-3">
        <p className="text-sm opacity-70">Leave a score empty for categories not done yet (e.g. the final exam) — the calculator will tell you what you need on them.</p>
        {cats.map((c) => (
          <div key={c.id} className="flex flex-wrap items-end gap-2">
            <label className="min-w-36 flex-1">
              <span className="label">Category</span>
              <input aria-label="Category name" value={c.name} onChange={(e) => update(c.id, { name: e.target.value })} className="input w-full" />
            </label>
            <div className="w-28"><NumField label="Weight" value={c.weight} onChange={(v) => update(c.id, { weight: v })} suffix="%" min="0" /></div>
            <div className="w-28"><NumField label="Score" value={c.score} onChange={(v) => update(c.id, { score: v })} suffix="%" min="0" placeholder="—" /></div>
            <button type="button" aria-label={`Remove ${c.name}`} onClick={() => setCats((xs) => xs.filter((x) => x.id !== c.id))}
              className="pb-2 opacity-60 hover:opacity-100"><Trash2 className="h-5 w-5" /></button>
          </div>
        ))}
        <div className="flex flex-wrap items-end gap-4">
          <button type="button" onClick={() => setCats((xs) => [...xs, { id: nextId++, name: '', weight: '', score: '' }])}
            className="chip inline-flex items-center gap-1"><Plus className="h-4 w-4" /> Add category</button>
          <div className="w-40"><NumField label="Target final grade" value={target} onChange={setTarget} suffix="%" min="0" /></div>
          <p className="pb-2 text-sm opacity-70">Total weight: {fmt(calc.totalWeight, 0)}%{calc.totalWeight !== 100 ? ' (usually 100%)' : ''}</p>
        </div>
      </div>
      <CalcError message={calc.error} />
      {!calc.error && calc.currentPct !== null && (
        <ResultPanel copyText={copyText}>
          <div className={grid3}>
            <Stat label="Current grade" value={`${fmt(calc.currentPct)}%`} sub={`Letter grade ${letter(calc.currentPct)} (common scale)`} hero />
            <Stat label="Already secured" value={`${fmt(calc.securedPct)}%`} sub={`of the final grade, from ${fmt(calc.doneWeight, 0)}% completed`} />
            <Stat label="Remaining" value={`${fmt(calc.remainingWeight, 0)}%`} sub="of the final grade still to earn" />
          </div>
          {calc.target !== null && calc.remainingWeight > 0 && calc.needed !== null && (
            <p role="status" className="rounded-xl bg-neutral-100 px-4 py-3 text-sm font-medium dark:bg-neutral-800/70">
              {calc.needed <= 0
                ? `You have already secured ${calc.target}% — even 0% on the rest keeps you at target.`
                : calc.needed > 100
                  ? `Reaching ${calc.target}% needs ${fmt(calc.needed)}% on the remaining work — not possible. Best possible final grade: ${fmt((calc.earned + calc.remainingWeight) / calc.totalWeight * 100)}%.`
                  : `To finish at ${calc.target}%, you need an average of ${fmt(calc.needed)}% on the remaining ${fmt(calc.remainingWeight, 0)}%.`}
            </p>
          )}
        </ResultPanel>
      )}
    </div>
  );
}
