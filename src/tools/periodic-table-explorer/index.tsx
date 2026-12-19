import { useMemo, useState } from 'react';
import { ELEMENTS, elementPos, groupOf, periodOf, type ElementInfo } from '../../components/elements';

const COLORS: Record<string, string> = {
  'Alkali metal': '#fca5a5', 'Alkaline earth metal': '#fdba74', 'Transition metal': '#fde68a',
  'Post-transition metal': '#a7f3d0', 'Metalloid': '#6ee7b7', 'Nonmetal': '#93c5fd',
  'Halogen': '#c4b5fd', 'Noble gas': '#f9a8d4', 'Lanthanide': '#fbcfe8', 'Actinide': '#fda4af',
};
export default function PeriodicTable() {
  const [query, setQuery] = useState(''); const [cat, setCat] = useState('All');
  const [sel, setSel] = useState<ElementInfo>(ELEMENTS[7]); // Oxygen
  const cats = ['All', ...Object.keys(COLORS)];
  const matches = (e: ElementInfo) => {
    const q = query.trim().toLowerCase();
    return (cat === 'All' || e.category === cat) &&
      (!q || e.name.toLowerCase().includes(q) || e.symbol.toLowerCase() === q || String(e.z) === q);
  };
  const count = useMemo(() => ELEMENTS.filter(matches).length, [query, cat]); // eslint-disable-line
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block"><span className="label">Search element</span>
            <input aria-label="Search element" value={query} onChange={(e) => setQuery(e.target.value)}
              className="input w-full" placeholder="Name, symbol or number — e.g. oxygen, O, 8" /></label>
          <label className="block"><span className="label">Category</span>
            <select aria-label="Category" value={cat} onChange={(e) => setCat(e.target.value)} className="input w-full">
              {cats.map((c) => <option key={c}>{c}</option>)}
            </select></label>
        </div>
        <p className="text-sm opacity-70">{count} of 118 elements shown. Tap any element for details.</p>
        <div className="overflow-x-auto pb-2">
          <div className="grid min-w-[720px] gap-1" style={{ gridTemplateColumns: 'repeat(18, minmax(0,1fr))' }}>
            {ELEMENTS.map((e) => {
              const p = elementPos(e.z); const dim = !matches(e);
              return (
                <button key={e.z} type="button" onClick={() => setSel(e)} title={`${e.name} (${e.symbol})`}
                  aria-label={`${e.name}, atomic number ${e.z}`}
                  className={`rounded-md border p-1 text-center leading-tight transition ${sel.z === e.z ? 'ring-2 ring-violet-600' : ''} ${dim ? 'opacity-20' : ''}`}
                  style={{ gridColumn: p.col, gridRow: p.row, background: COLORS[e.category], color: '#1f2937', borderColor: 'rgba(0,0,0,0.15)' }}>
                  <span className="block text-[9px]">{e.z}</span>
                  <span className="block text-sm font-bold">{e.symbol}</span>
                  <span className="block truncate text-[8px]">{e.name}</span>
                </button>
              );
            })}
          </div>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          {Object.entries(COLORS).map(([c, bg]) => (
            <span key={c} className="rounded-full px-2 py-1 font-medium text-neutral-800" style={{ background: bg }}>{c}</span>
          ))}
        </div>
      </div>
      <div className="panel" aria-live="polite">
        <h3 className="text-2xl font-extrabold">{sel.name} ({sel.symbol})</h3>
        <dl className="mt-3 grid gap-3 sm:grid-cols-3">
          <div><dt className="text-xs font-semibold uppercase opacity-60">Atomic number</dt><dd className="text-lg font-bold">{sel.z}</dd></div>
          <div><dt className="text-xs font-semibold uppercase opacity-60">Atomic mass</dt><dd className="text-lg font-bold">{sel.mass} u</dd></div>
          <div><dt className="text-xs font-semibold uppercase opacity-60">Category</dt><dd className="text-lg font-bold">{sel.category}</dd></div>
          <div><dt className="text-xs font-semibold uppercase opacity-60">Period</dt><dd className="text-lg font-bold">{periodOf(sel.z)}</dd></div>
          <div><dt className="text-xs font-semibold uppercase opacity-60">Group</dt><dd className="text-lg font-bold">{groupOf(sel.z) ?? 'f-block'}</dd></div>
          <div><dt className="text-xs font-semibold uppercase opacity-60">Protons / electrons</dt><dd className="text-lg font-bold">{sel.z} / {sel.z}</dd></div>
        </dl>
        <p className="mt-3 text-xs opacity-60">Atomic masses are conventional standard atomic weights; whole numbers are the mass number of the most stable isotope (no stable isotope exists).</p>
      </div>
    </div>
  );
}
