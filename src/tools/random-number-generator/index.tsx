import { useCallback, useEffect, useState } from 'react';
import { Toggle } from '../../components/texttool';
import { CalcError, NumField, grid3, num } from '../../components/calc';
import { GenerateButton, ResultList, randInt } from '../../components/gen';

export default function RandomNumberGenerator() {
  const [min, setMin] = useState('1');
  const [max, setMax] = useState('100');
  const [count, setCount] = useState('10');
  const [unique, setUnique] = useState(false);
  const [sorted, setSorted] = useState(false);
  const [items, setItems] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const gen = useCallback(() => {
    const lo = num(min); const hi = num(max); const n = num(count);
    if (lo === null || hi === null || n === null || !Number.isInteger(lo) || !Number.isInteger(hi)) { setError('Enter whole numbers for minimum and maximum.'); return; }
    if (hi < lo) { setError('Maximum must be greater than or equal to minimum.'); return; }
    const c = Math.min(1000, Math.max(1, Math.floor(n)));
    if (unique && c > hi - lo + 1) { setError(`Only ${hi - lo + 1} unique numbers exist in this range.`); return; }
    setError(null);
    let out: number[] = [];
    if (unique) { const s = new Set<number>(); while (s.size < c) s.add(randInt(lo, hi)); out = [...s]; }
    else out = Array.from({ length: c }, () => randInt(lo, hi));
    if (sorted) out.sort((a, b) => a - b);
    setItems(out.map(String));
  }, [min, max, count, unique, sorted]);
  useEffect(() => { gen(); }, []); // eslint-disable-line
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid3}>
          <NumField label="Minimum" value={min} onChange={setMin} step="1" />
          <NumField label="Maximum" value={max} onChange={setMax} step="1" />
          <NumField label="How many" value={count} onChange={setCount} step="1" min="1" />
        </div>
        <div className="flex flex-wrap items-center gap-5">
          <Toggle label="Unique (no duplicates)" checked={unique} onChange={setUnique} />
          <Toggle label="Sort ascending" checked={sorted} onChange={setSorted} />
          <GenerateButton onClick={gen} label="Generate numbers" />
        </div>
        <p className="text-sm opacity-70">Uses your browser's cryptographic random generator — every number in the range is equally likely.</p>
      </div>
      <CalcError message={error} />
      <ResultList items={items} downloadName="random-numbers.txt" mono />
    </div>
  );
}
