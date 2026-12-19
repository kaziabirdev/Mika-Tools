import { useMemo, useState } from 'react';
import { Stat } from '../../components/calc';

export function luhnValid(digits: string): boolean {
  let sum = 0; let alt = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = digits.charCodeAt(i) - 48;
    if (alt) { d *= 2; if (d > 9) d -= 9; }
    sum += d; alt = !alt;
  }
  return digits.length >= 12 && sum % 10 === 0;
}
function brand(d: string): string {
  if (/^4/.test(d)) return 'Visa';
  if (/^(5[1-5]|2[2-7])/.test(d)) return 'Mastercard';
  if (/^3[47]/.test(d)) return 'American Express';
  if (/^(6011|65|64[4-9])/.test(d)) return 'Discover';
  if (/^35/.test(d)) return 'JCB';
  if (/^3(0[0-5]|[68])/.test(d)) return 'Diners Club';
  return 'Unknown';
}
const TEST_NUMBERS = [
  { n: '4242 4242 4242 4242', label: 'Visa test' },
  { n: '5555 5555 5555 4444', label: 'Mastercard test' },
  { n: '3782 822463 10005', label: 'Amex test' },
  { n: '6011 1111 1111 1117', label: 'Discover test' },
];

export default function CreditCardValidator() {
  const [value, setValue] = useState('');
  const digits = value.replace(/[\s-]/g, '');
  const r = useMemo(() => {
    if (!digits) return null;
    if (!/^\d+$/.test(digits)) return { error: 'Card numbers contain digits only (spaces and dashes are fine).' };
    if (digits.length < 12 || digits.length > 19) return { error: `Card numbers are 12–19 digits; you entered ${digits.length}.` };
    return { valid: luhnValid(digits), brand: brand(digits), length: digits.length };
  }, [digits]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div>
          <label className="label" htmlFor="cc-num">Card number</label>
          <input id="cc-num" aria-label="Card number" inputMode="numeric" autoComplete="off" className="input w-full font-mono text-lg tracking-wider"
            placeholder="4242 4242 4242 4242" value={value} onChange={(e) => setValue(e.target.value)} />
          <p className="mt-1 text-xs opacity-60">Checked locally with the Luhn algorithm — the number never leaves your browser. A Luhn pass only means the digits are well-formed, not that the card exists or has funds.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="label !mb-0 self-center">Well-known test numbers:</span>
          {TEST_NUMBERS.map((t) => (
            <button key={t.n} type="button" className="chip" onClick={() => setValue(t.n)}>{t.label}</button>
          ))}
        </div>
      </div>
      {r && 'error' in r && <p role="alert" className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300">{r.error}</p>}
      {r && 'valid' in r && (
        <div className="panel">
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat hero label="Luhn check" value={r.valid ? '✓ Valid' : '✗ Invalid'} sub={r.valid ? 'Checksum passes' : 'Checksum fails — likely a typo'} />
            <Stat label="Brand (by prefix)" value={r.brand!} />
            <Stat label="Digits" value={String(r.length)} />
          </div>
        </div>
      )}
    </div>
  );
}
