import { useMemo, useState } from 'react';
import { CalcError, NumField, grid3, num } from '../../components/calc';
import { downloadText, btnRow } from '../../components/edu';

export default function MultiplicationTable() {
  const [fromS, setFrom] = useState('2'); const [toS, setTo] = useState('12'); const [uptoS, setUpto] = useState('10');
  const r = useMemo(() => {
    const from = num(fromS), to = num(toS), upto = num(uptoS);
    if (from === null || to === null || upto === null) return { error: 'Enter whole numbers for all three fields.' };
    if (![from, to, upto].every(Number.isInteger)) return { error: 'Use whole numbers only.' };
    if (from < 1 || to < from || to - from > 30) return { error: 'Range must start at 1 or more and span at most 31 tables.' };
    if (upto < 1 || upto > 100) return { error: 'Rows per table must be between 1 and 100.' };
    const tables = Array.from({ length: to - from + 1 }, (_, k) => from + k);
    const text = tables.map((n) => `Table of ${n}\n` + Array.from({ length: upto }, (_, k) => `${n} × ${k + 1} = ${n * (k + 1)}`).join('\n')).join('\n\n');
    return { error: null as string | null, tables, upto, text };
  }, [fromS, toS, uptoS]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid3}>
          <NumField label="Tables from" value={fromS} onChange={setFrom} />
          <NumField label="Tables to" value={toS} onChange={setTo} />
          <NumField label="Rows per table" value={uptoS} onChange={setUpto} />
        </div>
        {!r.error && (
          <div className={btnRow}>
            <button type="button" className="btn-primary" onClick={() => window.print()}>Print tables</button>
            <button type="button" className="btn-secondary" onClick={() => downloadText('multiplication-tables.txt', r.text!)}>Download .txt</button>
          </div>
        )}
      </div>
      <CalcError message={r.error} />
      {!r.error && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {r.tables!.map((n) => (
            <div key={n} className="panel">
              <h3 className="mb-2 font-bold">Table of {n}</h3>
              <ul className="space-y-1 tabular-nums">
                {Array.from({ length: r.upto! }, (_, k) => (
                  <li key={k} className="flex justify-between border-b border-neutral-100 pb-1 last:border-0 dark:border-neutral-800">
                    <span>{n} × {k + 1}</span><strong>{n * (k + 1)}</strong>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
