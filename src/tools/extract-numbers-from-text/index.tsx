import { useMemo, useState } from 'react';
import { Stat } from '../../components/calc';
import { TextIO, Toggle } from '../../components/texttool';

const SAMPLE = 'Prices: 10, 20.5 and -4.5, total budget 100.';

const NUM_RE = /-?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?(?:[eE][+-]?\d+)?/g;

export default function ExtractNumbers() {
  const [input, setInput] = useState(SAMPLE);
  const [unique, setUnique] = useState(false);
  const [sort, setSort] = useState(false);

  const r = useMemo(() => {
    let nums = (input.match(NUM_RE) ?? []).map((s) => Number(s.replace(/,/g, '')));
    const found = nums.length;
    if (unique) nums = [...new Set(nums)];
    const shown = sort ? [...nums].sort((a, b) => a - b) : nums;
    const sum = nums.reduce((a, b) => a + b, 0);
    return {
      output: shown.map((n) => String(n)).join('\n'),
      found, count: nums.length, sum,
      avg: nums.length ? sum / nums.length : 0,
      min: nums.length ? Math.min(...nums) : 0,
      max: nums.length ? Math.max(...nums) : 0,
    };
  }, [input, unique, sort]);

  const fmt = (n: number) => Number(n.toFixed(6)).toLocaleString(undefined, { maximumFractionDigits: 6 });

  return (
    <div className="space-y-5">
      <TextIO input={input} onInput={setInput} output={r.output} sample={SAMPLE} mono
        outputLabel="Numbers found" downloadName="numbers.txt"
        stats={`${r.count} numbers${unique ? ' (unique)' : ''} · ${r.found} total matches`}
        options={<div className="flex flex-wrap items-end gap-6">
          <Toggle label="Unique values only" checked={unique} onChange={setUnique} />
          <Toggle label="Sort ascending" checked={sort} onChange={setSort} />
        </div>} />
      {r.count > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <Stat label="Count" value={String(r.count)} />
          <Stat label="Sum" value={fmt(r.sum)} />
          <Stat label="Average" value={fmt(r.avg)} />
          <Stat label="Minimum" value={fmt(r.min)} />
          <Stat label="Maximum" value={fmt(r.max)} />
        </div>
      )}
      <p className="text-sm opacity-70">
        Recognises integers, decimals, negatives, thousands separators (1,234) and scientific
        notation. A hyphen between words can be read as a minus sign — check ranges like 5-10.
      </p>
    </div>
  );
}
