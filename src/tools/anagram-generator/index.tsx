import { useMemo, useState } from 'react';
import { CalcError, ResultPanel, Stat } from '../../components/calc';
import { CopyButton } from '../../components/ui/primitives';

function permutations(word: string, cap: number): string[] {
  const out: string[] = []; const used = new Array(word.length).fill(false); const cur: string[] = [];
  const sorted = [...word].sort().join('');
  const backtrack = () => {
    if (out.length >= cap) return;
    if (cur.length === sorted.length) { out.push(cur.join('')); return; }
    for (let i = 0; i < sorted.length; i++) {
      if (used[i]) continue;
      if (i > 0 && sorted[i] === sorted[i - 1] && !used[i - 1]) continue; // skip duplicate branches
      used[i] = true; cur.push(sorted[i]); backtrack(); cur.pop(); used[i] = false;
      if (out.length >= cap) return;
    }
  };
  backtrack(); return out;
}
const factorial = (n: number) => { let f = 1; for (let i = 2; i <= n; i++) f *= i; return f; };

export default function AnagramGenerator() {
  const [word, setWord] = useState('listen');
  const r = useMemo(() => {
    const clean = word.toLowerCase().replace(/[^a-z]/g, '');
    if (clean.length < 2) return { error: 'Enter a word with at least 2 letters (a–z).' as string | null };
    if (clean.length > 10) return { error: 'Keep it to 10 letters or fewer — permutations grow factorially.' as string | null };
    const counts = new Map<string, number>();
    [...clean].forEach((c) => counts.set(c, (counts.get(c) ?? 0) + 1));
    let total = factorial(clean.length);
    counts.forEach((c) => { total /= factorial(c); });
    const list = permutations(clean, 200);
    return { error: null as string | null, clean, total, list };
  }, [word]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <label className="block">
          <span className="label">Word</span>
          <input aria-label="Word" value={word} onChange={(e) => setWord(e.target.value)} className="input w-full font-mono text-lg" />
        </label>
        <p className="text-sm opacity-70">Dictionary-free: every letter arrangement is listed, including ones that are not real words. Showing at most 200.</p>
      </div>
      <CalcError message={r.error} />
      {!r.error && (
        <ResultPanel copyText={r.list!.join('\n')}>
          <Stat hero label={`Unique arrangements of “${r.clean}”`} value={r.total!.toLocaleString('en-US')}
            sub={r.total! > r.list!.length ? `Showing first ${r.list!.length}` : 'All shown below'} />
          <div className="flex flex-wrap gap-2">
            {r.list!.map((w) => <span key={w} className="chip font-mono">{w}</span>)}
          </div>
          <CopyButton text={r.list!.join(', ')} label="Copy as comma list" />
        </ResultPanel>
      )}
    </div>
  );
}
