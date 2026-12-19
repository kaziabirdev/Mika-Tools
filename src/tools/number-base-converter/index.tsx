import { useMemo, useState } from 'react';
import { CalcError, ModeTabs, ResultPanel, Stat, grid2 } from '../../components/calc';

const BASES = [
  { value: '2', label: 'Binary (2)' },
  { value: '8', label: 'Octal (8)' },
  { value: '10', label: 'Decimal (10)' },
  { value: '16', label: 'Hexadecimal (16)' },
] as const;

function parseBigInt(text: string, base: number): bigint | null {
  const t = text.trim().replace(/_/g, '').replace(/^0[xX]/, base === 16 ? '' : '0x');
  if (!t) return null;
  const neg = t.startsWith('-');
  const digits = neg ? t.slice(1) : t.replace(/^\+/, '');
  if (!digits) return null;
  const valid = '0123456789abcdef'.slice(0, base);
  let n = 0n;
  for (const ch of digits.toLowerCase()) {
    const d = valid.indexOf(ch);
    if (d === -1) return null;
    n = n * BigInt(base) + BigInt(d);
  }
  return neg ? -n : n;
}

export default function NumberBaseConverter() {
  const [base, setBase] = useState<'2' | '8' | '10' | '16'>('10');
  const [value, setValue] = useState('255');

  const r = useMemo(() => {
    const n = parseBigInt(value, Number(base));
    if (n === null) {
      return { error: `Enter a valid base-${base} integer (digits ${base === '16' ? '0–9, A–F' : `0–${Number(base) - 1}`}).` as string | null };
    }
    return {
      error: null as string | null,
      bin: n.toString(2),
      oct: n.toString(8),
      dec: n.toString(10),
      hex: n.toString(16).toUpperCase(),
    };
  }, [value, base]);

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <ModeTabs value={base} onChange={setBase} options={[...BASES]} />
        <label className="block">
          <span className="label">Number (base {base})</span>
          <input
            aria-label="Number" value={value} onChange={(e) => setValue(e.target.value)}
            className="input w-full font-mono" spellCheck={false} autoComplete="off"
          />
        </label>
        <p className="text-sm opacity-70">
          Arbitrary precision via BigInt — integers of any length convert exactly, no floating-point rounding.
        </p>
      </div>
      <CalcError message={r.error} />
      {!r.error && r.dec !== undefined && (
        <ResultPanel copyText={`Binary: ${r.bin}\nOctal: ${r.oct}\nDecimal: ${r.dec}\nHexadecimal: ${r.hex}`}>
          <div className={grid2}>
            <Stat label="Binary (base 2)" value={r.bin!} />
            <Stat label="Octal (base 8)" value={r.oct!} />
            <Stat label="Decimal (base 10)" value={r.dec!} />
            <Stat label="Hexadecimal (base 16)" value={r.hex!} />
          </div>
        </ResultPanel>
      )}
    </div>
  );
}
