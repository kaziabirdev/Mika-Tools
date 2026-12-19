import { useState } from 'react';
import { Chips } from '../../components/texttool';
import { NumField, Stat, num } from '../../components/calc';
import { GenerateButton, randInt } from '../../components/gen';

export default function DiceRoller() {
  const [sides, setSides] = useState('6');
  const [count, setCount] = useState('2');
  const [rolls, setRolls] = useState<number[]>([]);
  const [history, setHistory] = useState<string[]>([]);
  const roll = () => {
    const s = parseInt(sides); const c = Math.min(20, Math.max(1, Math.floor(num(count) ?? 1)));
    const r = Array.from({ length: c }, () => randInt(1, s));
    setRolls(r);
    setHistory((h) => [`${c}d${s}: ${r.join(' + ')} = ${r.reduce((a, b) => a + b, 0)}`, ...h].slice(0, 10));
  };
  const total = rolls.reduce((a, b) => a + b, 0);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <Chips label="Dice type" value={sides} onChange={setSides} options={['4','6','8','10','12','20','100'].map((s) => ({ id: s, label: `d${s}` }))} />
        <div className="flex flex-wrap items-end gap-4">
          <div className="w-36"><NumField label="Number of dice" value={count} onChange={setCount} step="1" min="1" /></div>
          <GenerateButton onClick={roll} label="Roll dice" />
        </div>
      </div>
      {rolls.length > 0 && (
        <div className="panel space-y-4">
          <div className="flex flex-wrap gap-3" aria-label="Dice results">
            {rolls.map((r, i) => (
              <span key={i} className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-pink-600 to-violet-600 text-2xl font-bold text-white shadow">{r}</span>
            ))}
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat hero label="Total" value={String(total)} />
            <Stat label="Highest" value={String(Math.max(...rolls))} />
            <Stat label="Lowest" value={String(Math.min(...rolls))} />
          </div>
        </div>
      )}
      {history.length > 0 && (
        <div className="panel">
          <p className="label">Recent rolls</p>
          <ul className="space-y-1 font-mono text-sm">{history.map((h, i) => <li key={i} className={i ? 'opacity-60' : 'font-semibold'}>{h}</li>)}</ul>
        </div>
      )}
    </div>
  );
}
