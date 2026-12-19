import { useMemo, useState } from 'react';
import { CalcError, ModeTabs, NumField, ResultPanel, Stat, fmtTrim, grid2, num } from '../../components/calc';

type Mode = 'coin' | 'dice' | 'single' | 'both' | 'either' | 'not';
function binom(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  k = Math.min(k, n - k); let res = 1;
  for (let i = 1; i <= k; i++) res = (res * (n - k + i)) / i;
  return res;
}
export default function ProbabilityCalculator() {
  const [mode, setMode] = useState<Mode>('coin');
  const [v, setV] = useState({ flips: '3', heads: '2', dice: '2', sum: '7', fav: '1', total: '6', pa: '0.5', pb: '0.3' });
  const set = (k: keyof typeof v) => (val: string) => setV((s) => ({ ...s, [k]: val }));
  const r = useMemo(() => {
    const g = (k: keyof typeof v) => num(v[k]);
    let p: number | null = null, detail = '';
    if (mode === 'coin') {
      const n = g('flips'), k = g('heads');
      if (n === null || k === null || !Number.isInteger(n) || !Number.isInteger(k) || n < 1 || n > 100 || k < 0 || k > n)
        return { error: 'Flips must be 1–100 and heads between 0 and flips.' };
      p = binom(n, k) / 2 ** n;
      detail = `C(${n},${k}) = ${binom(n, k)} favourable outcomes out of ${2 ** n}`;
    } else if (mode === 'dice') {
      const d = g('dice'), s = g('sum');
      if (d === null || s === null || !Number.isInteger(d) || !Number.isInteger(s) || d < 1 || d > 6)
        return { error: 'Dice must be a whole number from 1 to 6.' };
      // exact distribution by convolution
      let dist = [1];
      for (let i = 0; i < d; i++) { const next = new Array(dist.length + 6).fill(0); dist.forEach((c, j) => { for (let f = 1; f <= 6; f++) next[j + f] += c; }); dist = next; }
      const fav = s >= 0 && s < dist.length ? dist[s] : 0;
      p = fav / 6 ** d;
      detail = `${fav} of ${6 ** d} outcomes sum to ${s} with ${d} ${d === 1 ? 'die' : 'dice'}`;
    } else if (mode === 'single') {
      const fav = g('fav'), total = g('total');
      if (fav === null || total === null || total <= 0 || fav < 0 || fav > total)
        return { error: 'Favourable outcomes must be between 0 and the total (total > 0).' };
      p = fav / total; detail = `${fav} favourable out of ${total} equally likely outcomes`;
    } else {
      const pa = g('pa'), pb = g('pb');
      if (pa === null || pa < 0 || pa > 1) return { error: 'P(A) must be between 0 and 1.' };
      if (mode !== 'not' && (pb === null || pb < 0 || pb > 1)) return { error: 'P(B) must be between 0 and 1.' };
      if (mode === 'both') { p = pa * pb!; detail = 'Independent events: P(A and B) = P(A) × P(B)'; }
      if (mode === 'either') { p = pa + pb! - pa * pb!; detail = 'Independent events: P(A or B) = P(A) + P(B) − P(A)×P(B)'; }
      if (mode === 'not') { p = 1 - pa; detail = 'Complement: P(not A) = 1 − P(A)'; }
    }
    return { error: null as string | null, p: p!, detail };
  }, [mode, v]);
  const fields: Record<Mode, [keyof typeof v, string][]> = {
    coin: [['flips', 'Coin flips'], ['heads', 'Exactly this many heads']],
    dice: [['dice', 'Number of dice'], ['sum', 'Target sum']],
    single: [['fav', 'Favourable outcomes'], ['total', 'Total outcomes']],
    both: [['pa', 'P(A) 0–1'], ['pb', 'P(B) 0–1']],
    either: [['pa', 'P(A) 0–1'], ['pb', 'P(B) 0–1']],
    not: [['pa', 'P(A) 0–1']],
  };
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <ModeTabs value={mode} onChange={setMode} options={[
          { value: 'coin', label: 'Coin flips' }, { value: 'dice', label: 'Dice sum' }, { value: 'single', label: 'Favourable / total' },
          { value: 'both', label: 'A and B' }, { value: 'either', label: 'A or B' }, { value: 'not', label: 'Not A' }]} />
        <div className={grid2}>
          {fields[mode].map(([k, label]) => <NumField key={k} label={label} value={v[k]} onChange={set(k)} />)}
        </div>
        <p className="text-sm opacity-70">Exact probabilities — dice distributions are counted by convolution, coin results by the binomial coefficient. “And/or” assume independent events.</p>
      </div>
      <CalcError message={r.error} />
      {!r.error && (
        <ResultPanel copyText={`Probability = ${fmtTrim(r.p!, 6)} (${fmtTrim(r.p! * 100, 4)}%) — ${r.detail}`}>
          <div className={grid2}>
            <Stat hero label="Probability" value={`${fmtTrim(r.p! * 100, 4)}%`} sub={r.detail} />
            <Stat label="As a decimal" value={fmtTrim(r.p!, 6)} sub={r.p! > 0 ? `About 1 in ${fmtTrim(1 / r.p!, 2)}` : 'Impossible event'} />
          </div>
        </ResultPanel>
      )}
    </div>
  );
}
