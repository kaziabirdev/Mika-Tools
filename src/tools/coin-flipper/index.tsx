import { useState } from 'react';
import { NumField, Stat, num } from '../../components/calc';
import { GenerateButton, randInt } from '../../components/gen';

export default function CoinFlipper() {
  const [count, setCount] = useState('10');
  const [results, setResults] = useState<string[]>([]);
  const [all, setAll] = useState({ heads: 0, tails: 0 });
  const flip = () => {
    const c = Math.min(1000, Math.max(1, Math.floor(num(count) ?? 1)));
    const r = Array.from({ length: c }, () => (randInt(0, 1) === 0 ? 'Heads' : 'Tails'));
    setResults(r);
    setAll((a) => ({ heads: a.heads + r.filter((x) => x === 'Heads').length, tails: a.tails + r.filter((x) => x === 'Tails').length }));
  };
  const heads = results.filter((r) => r === 'Heads').length;
  const totalAll = all.heads + all.tails;
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className="flex flex-wrap items-end gap-4">
          <div className="w-36"><NumField label="Number of flips" value={count} onChange={setCount} step="1" min="1" /></div>
          <GenerateButton onClick={flip} label="Flip coin" />
          {totalAll > 0 && <button type="button" className="btn-secondary" onClick={() => { setResults([]); setAll({ heads: 0, tails: 0 }); }}>Reset stats</button>}
        </div>
      </div>
      {results.length > 0 && (
        <div className="panel space-y-4">
          <div className="flex flex-wrap gap-2" aria-label="Flip results">
            {results.slice(0, 100).map((r, i) => (
              <span key={i} className={`flex h-11 w-11 items-center justify-center rounded-full text-sm font-bold text-white ${r === 'Heads' ? 'bg-amber-500' : 'bg-slate-500'}`}>{r[0]}</span>
            ))}
            {results.length > 100 && <span className="self-center text-sm opacity-60">…and {results.length - 100} more</span>}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Stat hero label="This flip" value={`${heads} Heads · ${results.length - heads} Tails`} />
            <Stat label="Session total" value={`${all.heads} H (${totalAll ? ((all.heads / totalAll) * 100).toFixed(1) : 0}%) · ${all.tails} T`} sub={`${totalAll} flips`} />
          </div>
        </div>
      )}
    </div>
  );
}
