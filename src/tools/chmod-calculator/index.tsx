import { useState } from 'react';
import { ErrorBox, Field, Stat } from '../../components/devtool';
import { CopyButton } from '../../components/ui/primitives';

const WHO = ['Owner', 'Group', 'Others'] as const;
const PERMS = [['Read', 4, 'r'], ['Write', 2, 'w'], ['Execute', 1, 'x']] as const;

export default function ChmodCalculator() {
  const [bits, setBits] = useState<number[][]>([[1, 1, 1], [1, 0, 1], [1, 0, 1]]);
  const [octalInput, setOctalInput] = useState('');
  const [error, setError] = useState('');
  const digits = bits.map((row) => row.reduce((s, b, i) => s + b * PERMS[i][1], 0));
  const octal = digits.join('');
  const symbolic = bits.map((row) => row.map((b, i) => (b ? PERMS[i][2] : '-')).join('')).join('');
  const applyOctal = (v: string) => {
    setOctalInput(v);
    if (!v) { setError(''); return; }
    if (!/^[0-7]{3}$/.test(v)) { setError('Enter exactly 3 octal digits (0–7), e.g. 755.'); return; }
    setError('');
    setBits(v.split('').map((d) => { const n = Number(d); return [n & 4 ? 1 : 0, n & 2 ? 1 : 0, n & 1 ? 1 : 0]; }));
  };
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead><tr><th className="py-2 pr-4">Who</th>{PERMS.map(([n]) => <th key={n} className="py-2 pr-4">{n}</th>)}<th className="py-2">Digit</th></tr></thead>
            <tbody>
              {WHO.map((who, r) => (
                <tr key={who} className="border-t border-neutral-200 dark:border-neutral-800">
                  <td className="py-3 pr-4 font-medium">{who}</td>
                  {PERMS.map(([name], c) => (
                    <td key={name} className="py-3 pr-4">
                      <input type="checkbox" aria-label={`${who} ${name}`} className="h-5 w-5 accent-violet-600"
                        checked={!!bits[r][c]}
                        onChange={(e) => { const next = bits.map((row) => [...row]); next[r][c] = e.target.checked ? 1 : 0; setBits(next); }} />
                    </td>
                  ))}
                  <td className="py-3 font-mono font-bold">{digits[r]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Field label="Or type octal (e.g. 644)">
          <input aria-label="Octal value" className="input w-40 font-mono" value={octalInput} placeholder="755"
            onChange={(e) => applyOctal(e.target.value.trim())} />
        </Field>
        <ErrorBox message={error} />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Octal" value={octal} />
        <Stat label="Symbolic" value={symbolic} />
        <Stat label="Command" value={`chmod ${octal} file`} />
      </div>
      <CopyButton text={`chmod ${octal} file`} label="Copy command" />
    </div>
  );
}
