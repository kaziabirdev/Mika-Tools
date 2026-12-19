import { useMemo, useState } from 'react';
import { CopyButton } from './ui/primitives';

export interface RefEntry { title: string; code?: string; desc: string; group: string; keywords?: string }

/** Searchable reference list with group filter chips and copy buttons. */
export function RefTool({ entries, placeholder }: { entries: RefEntry[]; placeholder: string }) {
  const [q, setQ] = useState('');
  const [group, setGroup] = useState('All');
  const groups = useMemo(() => ['All', ...Array.from(new Set(entries.map((e) => e.group)))], [entries]);
  const shown = entries.filter((e) =>
    (group === 'All' || e.group === group) &&
    (!q.trim() || `${e.title} ${e.code ?? ''} ${e.desc} ${e.keywords ?? ''}`.toLowerCase().includes(q.trim().toLowerCase())));
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <label className="block">
          <span className="label">Search</span>
          <input aria-label="Search reference" className="input w-full" placeholder={placeholder}
            value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by group">
          {groups.map((g) => (
            <button key={g} type="button" aria-pressed={group === g} onClick={() => setGroup(g)}
              className={`chip ${group === g ? 'chip-active' : ''}`}>{g}</button>
          ))}
        </div>
        <p className="text-sm opacity-70">{shown.length} of {entries.length} entries</p>
      </div>
      <div className="panel space-y-0 divide-y divide-neutral-200 dark:divide-neutral-800">
        {shown.map((e, i) => (
          <div key={i} className="flex flex-wrap items-start justify-between gap-3 py-3">
            <div className="min-w-0">
              <p className="font-semibold">{e.title} <span className="ml-1 text-xs font-normal opacity-50">{e.group}</span></p>
              {e.code && <code className="mt-1 block break-all rounded-lg bg-neutral-100 px-3 py-2 font-mono text-sm dark:bg-neutral-800/60">{e.code}</code>}
              <p className="mt-1 text-sm opacity-80">{e.desc}</p>
            </div>
            {e.code && <CopyButton text={e.code} />}
          </div>
        ))}
        {shown.length === 0 && <p className="py-6 text-center text-sm opacity-70">No entries match your search.</p>}
      </div>
    </div>
  );
}
