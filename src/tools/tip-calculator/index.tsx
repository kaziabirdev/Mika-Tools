import { useMemo, useState } from 'react';
import { CalcError, NumField, ResultPanel, Stat, fmt, grid3, num } from '../../components/calc';

export default function TipCalculator() {
  const [bill, setBill] = useState('850');
  const [tipPct, setTipPct] = useState('10');
  const [people, setPeople] = useState('4');

  const r = useMemo(() => {
    const b = num(bill); const t = num(tipPct); const p = num(people);
    if (b === null || t === null || p === null) return { error: 'Enter bill amount, tip percentage and number of people.' as string | null };
    if (b < 0) return { error: 'Bill amount cannot be negative.' as string | null };
    if (t < 0) return { error: 'Tip percentage cannot be negative.' as string | null };
    if (!Number.isInteger(p) || p < 1) return { error: 'Number of people must be a whole number of at least 1.' as string | null };
    const tip = (b * t) / 100;
    const total = b + tip;
    return { error: null as string | null, tip, total, perPerson: total / p, tipPerPerson: tip / p, people: p };
  }, [bill, tipPct, people]);

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid3}>
          <NumField label="Bill amount" value={bill} onChange={setBill} min="0" />
          <NumField label="Tip" value={tipPct} onChange={setTipPct} suffix="%" min="0" />
          <NumField label="Split between" value={people} onChange={setPeople} suffix="people" step="1" min="1" />
        </div>
        <div className="flex flex-wrap gap-2">
          {[0, 5, 10, 15, 18, 20, 25].map((v) => (
            <button key={v} type="button" onClick={() => setTipPct(String(v))}
              className={`chip ${tipPct === String(v) ? 'chip-active' : ''}`}>{v}% tip</button>
          ))}
        </div>
      </div>
      <CalcError message={r.error} />
      {!r.error && r.total !== undefined && (
        <ResultPanel copyText={`Bill ${fmt(num(bill)!)} + tip ${fmt(r.tip!)} (${tipPct}%) = ${fmt(r.total)} total; ${fmt(r.perPerson!)} per person (${r.people} people).`}>
          <Stat hero label="Each person pays" value={fmt(r.perPerson!)} sub={`split between ${r.people} ${r.people === 1 ? 'person' : 'people'}`} />
          <div className={grid3}>
            <Stat label="Tip amount" value={fmt(r.tip!)} sub={`${fmt(r.tipPerPerson!)} per person`} />
            <Stat label="Total with tip" value={fmt(r.total)} />
            <Stat label="Bill before tip" value={fmt(num(bill)!)} />
          </div>
        </ResultPanel>
      )}
    </div>
  );
}
