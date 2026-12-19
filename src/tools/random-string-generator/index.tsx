import { useMemo, useState } from 'react';
import { CalcError, NumField, Stat } from '../../components/calc';
import { GenerateButton, randInt, ResultList } from '../../components/gen';
import { TextField } from '../../components/socialtool';

const SETS = [
  { id: 'lower', label: 'Lowercase a–z', chars: 'abcdefghijklmnopqrstuvwxyz' },
  { id: 'upper', label: 'Uppercase A–Z', chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' },
  { id: 'digits', label: 'Digits 0–9', chars: '0123456789' },
  { id: 'symbols', label: 'Symbols !@#$…', chars: '!@#$%^&*()-_=+[]{};:,.<>?' },
  { id: 'hex', label: 'Hex 0–9a–f', chars: '0123456789abcdef' },
] as const;

export default function RandomStringGenerator() {
  const [length, setLength] = useState('24');
  const [count, setCount] = useState('10');
  const [enabled, setEnabled] = useState<Record<string, boolean>>({ lower: true, upper: true, digits: true, symbols: false, hex: false });
  const [custom, setCustom] = useState('');
  const [excludeAmbiguous, setExcludeAmbiguous] = useState(true);
  const [results, setResults] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const charset = useMemo(() => {
    let chars = SETS.filter((s) => enabled[s.id]).map((s) => s.chars).join('') + custom;
    chars = [...new Set(chars)].join('');
    if (excludeAmbiguous) chars = chars.replace(/[Il1O0]/g, '');
    return chars;
  }, [enabled, custom, excludeAmbiguous]);

  const generate = () => {
    const len = Math.floor(Number(length));
    const n = Math.floor(Number(count));
    if (!charset) { setError('Select at least one character set (or add custom characters).'); return; }
    if (!Number.isFinite(len) || len < 1 || len > 512) { setError('Length must be between 1 and 512.'); return; }
    if (!Number.isFinite(n) || n < 1 || n > 200) { setError('Count must be between 1 and 200.'); return; }
    setError(null);
    // randInt uses crypto.getRandomValues with rejection sampling — no modulo bias.
    setResults(Array.from({ length: n }, () =>
      Array.from({ length: len }, () => charset[randInt(0, charset.length - 1)]).join('')));
  };

  const len = Math.floor(Number(length)) || 0;
  const bits = charset.length > 1 && len > 0 ? Math.round(len * Math.log2(charset.length)) : 0;

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className="flex flex-wrap gap-2">
          {SETS.map((s) => (
            <button key={s.id} type="button" aria-pressed={!!enabled[s.id]}
              className={`chip ${enabled[s.id] ? 'chip-active' : ''}`}
              onClick={() => setEnabled({ ...enabled, [s.id]: !enabled[s.id] })}>
              {s.label}
            </button>
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <NumField label="Length" value={length} onChange={setLength} min="1" />
          <NumField label="How many" value={count} onChange={setCount} min="1" />
          <TextField label="Extra custom characters" value={custom} onChange={setCustom} placeholder="e.g. ★♥" />
        </div>
        <label className="flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" checked={excludeAmbiguous} onChange={(e) => setExcludeAmbiguous(e.target.checked)}
            className="h-4 w-4 accent-pink-600" />
          Exclude ambiguous characters (I, l, 1, O, 0)
        </label>
        <CalcError message={error} />
        <div className="flex flex-wrap items-center gap-3">
          <GenerateButton onClick={generate} label="Generate strings" />
          <span className="text-sm opacity-70">Cryptographically secure (WebCrypto), unbiased sampling.</span>
        </div>
      </div>
      {charset && (
        <div className="grid gap-4 sm:grid-cols-3">
          <Stat label="Character pool" value={String(charset.length)} sub="unique characters" />
          <Stat label="Entropy per string" value={`${bits} bits`} sub={`${len} chars × log₂(${charset.length})`} />
          <Stat label="Possible combinations" value={bits > 0 ? `2^${bits}` : '—'} sub="at current settings" />
        </div>
      )}
      <ResultList items={results} downloadName="random-strings.txt" mono />
    </div>
  );
}
