import { useState } from 'react';
import { CalcError, NumField, num } from '../../components/calc';
import { GenerateButton, shuffle } from '../../components/gen';
import { CopyButton } from '../../components/ui/primitives';

export default function TeamGenerator() {
  const [names, setNames] = useState('Aisha\nBen\nCarlos\nDina\nEmil\nFarah\nGeorge\nHana\nIvan\nJaya\nKofi\nLena');
  const [teams, setTeams] = useState('3');
  const [result, setResult] = useState<string[][]>([]);
  const [error, setError] = useState<string | null>(null);
  const gen = () => {
    const list = names.split(/[\n,]+/).map((s) => s.trim()).filter(Boolean);
    const t = Math.floor(num(teams) ?? 0);
    if (list.length < 2) { setError('Enter at least two names, one per line.'); return; }
    if (t < 2 || t > list.length) { setError(`Number of teams must be between 2 and ${list.length}.`); return; }
    setError(null);
    const shuffled = shuffle(list);
    const out: string[][] = Array.from({ length: t }, () => []);
    shuffled.forEach((name, i) => out[i % t].push(name));
    setResult(out);
  };
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div>
          <label className="label" htmlFor="team-names">Names (one per line)</label>
          <textarea id="team-names" aria-label="Names" className="input min-h-40 w-full resize-y" value={names} onChange={(e) => setNames(e.target.value)} />
        </div>
        <div className="flex flex-wrap items-end gap-4">
          <div className="w-36"><NumField label="Number of teams" value={teams} onChange={setTeams} step="1" min="2" /></div>
          <GenerateButton onClick={gen} label="Generate teams" />
        </div>
      </div>
      <CalcError message={error} />
      {result.length > 0 && (
        <div className="panel space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {result.map((team, i) => (
              <div key={i} className="rounded-2xl border border-neutral-200 p-4 dark:border-neutral-800">
                <p className="mb-2 font-bold">Team {i + 1} <span className="text-sm font-normal opacity-60">({team.length})</span></p>
                <ul className="space-y-1 text-sm">{team.map((n) => <li key={n}>{n}</li>)}</ul>
              </div>
            ))}
          </div>
          <CopyButton text={result.map((t, i) => `Team ${i + 1}: ${t.join(', ')}`).join('\n')} label="Copy teams" />
        </div>
      )}
    </div>
  );
}
