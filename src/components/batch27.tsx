import { useMemo, useState } from 'react';
import { CalcError, fmt, grid3, num, NumField, ResultPanel, Stat } from './calc';

export function Note({ children }: { children: string }) {
  return <p className="text-xs opacity-60">{children}</p>;
}

interface DebtRow { name: string; balance: string; apr: string; min: string }

const DEFAULT_DEBTS: DebtRow[] = [
  { name: 'Store card', balance: '600', apr: '5', min: '25' },
  { name: 'Credit card', balance: '3000', apr: '24', min: '75' },
  { name: 'Personal loan', balance: '8000', apr: '9', min: '160' },
];

/** Shared multi-debt payoff simulator: snowball = smallest balance first,
 *  avalanche = highest APR first. Total monthly budget stays fixed, so freed
 *  minimum payments roll into the target debt. */
export function DebtPlanner({ mode }: { mode: 'snowball' | 'avalanche' }) {
  const [rows, setRows] = useState<DebtRow[]>(DEFAULT_DEBTS);
  const [extra, setExtra] = useState('200');

  const r = useMemo(() => {
    const debts = rows.map((d) => ({ name: d.name.trim() || 'Debt', balance: num(d.balance), apr: num(d.apr), min: num(d.min) }));
    const ex = num(extra);
    if (debts.length === 0) return { error: 'Add at least one debt.' };
    if (debts.some((d) => d.balance === null || d.apr === null || d.min === null) || ex === null)
      return { error: 'Fill in balance, APR and minimum payment for every debt.' };
    if (debts.some((d) => d.balance! <= 0 || d.apr! < 0 || d.min! <= 0) || ex < 0)
      return { error: 'Balances and minimums must be more than 0; APR and extra payment cannot be negative.' };
    const budget = debts.reduce((s, d) => s + d.min!, 0) + ex;
    const bal = new Map(debts.map((d) => [d.name + Math.random(), d.balance!]));
    const state = debts.map((d, i) => ({ ...d, key: [...bal.keys()][i], left: d.balance!, doneMonth: 0 }));
    let interest = 0, months = 0;
    const order: { name: string; month: number }[] = [];
    while (state.some((d) => d.left > 0.005) && months < 1200) {
      months++;
      for (const d of state) if (d.left > 0) { const i = (d.left * d.apr!) / 100 / 12; interest += i; d.left += i; }
      let pay = budget;
      for (const d of state) {
        if (d.left > 0 && pay > 0) {
          const p = Math.min(d.min!, d.left, pay); d.left -= p; pay -= p;
          if (d.left <= 0.005 && !d.doneMonth) { d.doneMonth = months; order.push({ name: d.name, month: months }); }
        }
      }
      while (pay > 0.005 && state.some((d) => d.left > 0.005)) {
        const alive = state.filter((d) => d.left > 0.005);
        const target = mode === 'snowball'
          ? alive.reduce((a, b) => (b.left < a.left ? b : a))
          : alive.reduce((a, b) => (b.apr! > a.apr! ? b : a));
        const p = Math.min(pay, target.left); target.left -= p; pay -= p;
        if (target.left <= 0.005 && !target.doneMonth) { target.doneMonth = months; order.push({ name: target.name, month: months }); }
      }
    }
    if (months >= 1200) return { error: 'These payments do not clear the debts within 100 years — increase the extra payment.' };
    const totalDebt = debts.reduce((s, d) => s + d.balance!, 0);
    const date = new Date(); date.setMonth(date.getMonth() + months);
    return { error: null, months, interest, budget, order, totalDebt, dateStr: date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) };
  }, [rows, extra, mode]);

  const set = (i: number, patch: Partial<DebtRow>) => setRows(rows.map((d, j) => (j === i ? { ...d, ...patch } : d)));

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        {rows.map((d, i) => (
          <div key={i} className="grid gap-3 sm:grid-cols-[1.4fr_1fr_1fr_1fr_auto] sm:items-end">
            <label className="block"><span className="label">Debt name</span>
              <input aria-label={`Debt ${i + 1} name`} value={d.name} onChange={(e) => set(i, { name: e.target.value })} className="input w-full" /></label>
            <NumField label="Balance" value={d.balance} onChange={(v) => set(i, { balance: v })} min="0" />
            <NumField label="APR" value={d.apr} onChange={(v) => set(i, { apr: v })} suffix="%" min="0" />
            <NumField label="Minimum / month" value={d.min} onChange={(v) => set(i, { min: v })} min="0" />
            <button type="button" className="btn-secondary" aria-label={`Remove debt ${i + 1}`}
              onClick={() => setRows(rows.filter((_, j) => j !== i))}>Remove</button>
          </div>
        ))}
        <div className="flex flex-wrap items-end gap-4">
          <button type="button" className="btn-secondary" onClick={() => setRows([...rows, { name: `Debt ${rows.length + 1}`, balance: '1000', apr: '15', min: '35' }])}>Add debt</button>
          <div className="w-56"><NumField label="Extra payment / month" value={extra} onChange={setExtra} min="0" /></div>
        </div>
        <CalcError message={r.error} />
      </div>
      {!r.error && r.months !== undefined && (
        <ResultPanel copyText={`${mode === 'snowball' ? 'Debt snowball' : 'Debt avalanche'}: debt-free in ${r.months} months (${r.dateStr}), total interest ${fmt(r.interest!)}, payoff order ${r.order!.map((o) => o.name).join(' → ')}`}>
          <div className={grid3}>
            <Stat hero label="Debt-free in" value={`${r.months} months`} sub={r.dateStr} />
            <Stat label="Total interest" value={fmt(r.interest!)} sub={`on ${fmt(r.totalDebt!)} of debt`} />
            <Stat label="Monthly budget" value={fmt(r.budget!)} sub="minimums + extra, kept fixed" />
          </div>
          <ol className="space-y-1 text-sm">
            {r.order!.map((o, i) => (
              <li key={i} className="flex justify-between border-t border-neutral-200 py-1 dark:border-neutral-800">
                <span>{i + 1}. {o.name}</span><span className="tabular-nums opacity-70">paid off in month {o.month}</span>
              </li>
            ))}
          </ol>
          <Note>{mode === 'snowball'
            ? 'Snowball targets the smallest balance first for quick wins. Minimums are paid on every debt; freed payments roll into the next target.'
            : 'Avalanche targets the highest APR first, which minimises total interest. Minimums are paid on every debt; freed payments roll into the next target.'}</Note>
        </ResultPanel>
      )}
    </div>
  );
}
