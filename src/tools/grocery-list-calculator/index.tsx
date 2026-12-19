import { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { NumField, Stat, ResultPanel, num, fmt, grid3 } from '../../components/calc';

interface Item { id: number; name: string; qty: string; price: string; checked: boolean }
let nextId = 4;

export default function GroceryListCalculator() {
  const [items, setItems] = useState<Item[]>([
    { id: 1, name: 'Rice 5kg', qty: '1', price: '450', checked: false },
    { id: 2, name: 'Eggs (dozen)', qty: '2', price: '140', checked: false },
    { id: 3, name: 'Milk 1L', qty: '3', price: '90', checked: true },
  ]);
  const [tax, setTax] = useState('0');
  const [budget, setBudget] = useState('');

  const calc = useMemo(() => {
    let subtotal = 0, checkedTotal = 0, count = 0;
    for (const it of items) {
      const q = num(it.qty) ?? 0, p = num(it.price) ?? 0;
      if (q > 0 && p >= 0) { subtotal += q * p; count += q; if (it.checked) checkedTotal += q * p; }
    }
    const taxRate = Math.max(0, num(tax) ?? 0);
    const taxAmt = subtotal * taxRate / 100;
    const total = subtotal + taxAmt;
    const bud = num(budget);
    return { subtotal, taxAmt, total, checkedTotal, remaining: subtotal - checkedTotal, count, bud, over: bud !== null && total > bud };
  }, [items, tax, budget]);

  const update = (id: number, patch: Partial<Item>) => setItems((xs) => xs.map((x) => x.id === id ? { ...x, ...patch } : x));
  const copyText = [
    ...items.map((it) => `${it.checked ? '[x]' : '[ ]'} ${it.name || 'Item'} × ${it.qty || 0} @ ${it.price || 0} = ${fmt((num(it.qty) ?? 0) * (num(it.price) ?? 0))}`),
    `Subtotal: ${fmt(calc.subtotal)}`, `Tax: ${fmt(calc.taxAmt)}`, `Total: ${fmt(calc.total)}`,
  ].join('\n');

  return (
    <div className="space-y-5">
      <div className="panel space-y-3">
        {items.map((it) => (
          <div key={it.id} className="flex flex-wrap items-end gap-2">
            <label className="flex items-center gap-2 pb-2.5">
              <input type="checkbox" aria-label={`Bought ${it.name}`} checked={it.checked}
                onChange={(e) => update(it.id, { checked: e.target.checked })} className="h-4 w-4 accent-violet-600" />
            </label>
            <label className="min-w-36 flex-1">
              <span className="label">Item</span>
              <input aria-label="Item name" value={it.name} onChange={(e) => update(it.id, { name: e.target.value })}
                className={`input w-full ${it.checked ? 'line-through opacity-50' : ''}`} placeholder="e.g. Rice" />
            </label>
            <div className="w-20"><NumField label="Qty" value={it.qty} onChange={(v) => update(it.id, { qty: v })} min="0" /></div>
            <div className="w-28"><NumField label="Price each" value={it.price} onChange={(v) => update(it.id, { price: v })} min="0" /></div>
            <div className="w-24 pb-2 text-right font-semibold tabular-nums">{fmt((num(it.qty) ?? 0) * (num(it.price) ?? 0))}</div>
            <button type="button" aria-label={`Remove ${it.name}`} onClick={() => setItems((xs) => xs.filter((x) => x.id !== it.id))}
              className="pb-2 opacity-60 hover:opacity-100"><Trash2 className="h-5 w-5" /></button>
          </div>
        ))}
        <button type="button" onClick={() => setItems((xs) => [...xs, { id: nextId++, name: '', qty: '1', price: '', checked: false }])}
          className="chip inline-flex items-center gap-1"><Plus className="h-4 w-4" /> Add item</button>
        <div className={grid3}>
          <NumField label="Tax / VAT" value={tax} onChange={setTax} suffix="%" min="0" />
          <NumField label="Budget (optional)" value={budget} onChange={setBudget} min="0" placeholder="e.g. 2000" />
        </div>
      </div>
      <ResultPanel copyText={copyText}>
        <div className={grid3}>
          <Stat label="Total" value={fmt(calc.total)} sub={`Subtotal ${fmt(calc.subtotal)} + tax ${fmt(calc.taxAmt)}`} hero />
          <Stat label="Still to buy" value={fmt(calc.remaining)} sub={`${calc.count} items in list`} />
          <Stat label="Already bought" value={fmt(calc.checkedTotal)} />
        </div>
        {calc.bud !== null && (
          <p role="status" className={`rounded-xl px-4 py-3 text-sm font-medium ${calc.over
            ? 'bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300'
            : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'}`}>
            {calc.over ? `Over budget by ${fmt(calc.total - calc.bud)}.` : `Under budget by ${fmt(calc.bud - calc.total)}.`}
          </p>
        )}
      </ResultPanel>
    </div>
  );
}
