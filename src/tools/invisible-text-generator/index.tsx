import { useMemo, useState } from 'react';
import { NumField, ResultPanel, Stat } from '../../components/calc';
import { CopyButton } from '../../components/ui/primitives';

// Zero-width characters: ZWSP, ZWNJ, ZWJ, word joiner, BOM/ZWNBSP
const CHARS = ['\u200B', '\u200C', '\u200D', '\u2060', '\uFEFF'];
export default function InvisibleTextGenerator() {
  const [countS, setCount] = useState('10');
  const [check, setCheck] = useState('');
  const count = Math.min(500, Math.max(1, Math.floor(Number(countS) || 10)));
  const invisible = useMemo(
    () => Array.from({ length: count }, (_, i) => CHARS[i % CHARS.length]).join(''), [count]);
  const found = useMemo(() => {
    const codes = [...check].filter((c) => CHARS.includes(c))
      .map((c) => 'U+' + c.codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0'));
    return { total: codes.length, codes: [...new Set(codes)] };
  }, [check]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <NumField label="How many invisible characters" value={countS} onChange={setCount} />
        <p className="text-sm opacity-70">
          Generates zero-width characters (U+200B, U+200C, U+200D, U+2060, U+FEFF) you can paste as a blank
          name, empty message or spacing trick. Some apps trim or reject them — that is the app&apos;s choice, not a copy error.
        </p>
        <div className="rounded-xl border border-dashed border-neutral-300 px-4 py-6 text-center dark:border-neutral-700">
          <span aria-label="Invisible preview">[{invisible}]</span>
          <p className="mt-2 text-xs opacity-60">The space between the brackets contains {count} invisible characters.</p>
        </div>
        <CopyButton text={invisible} label={`Copy ${count} invisible characters`} />
      </div>
      <div className="panel space-y-4">
        <label className="block">
          <span className="label">Check pasted text for invisible characters</span>
          <textarea aria-label="Check pasted text" value={check} onChange={(e) => setCheck(e.target.value)}
            className="input min-h-24 w-full" placeholder="Paste text here…" />
        </label>
        <Stat label="Invisible characters found" value={String(found.total)}
          sub={found.codes.length ? found.codes.join(', ') : 'None of the five zero-width types detected'} />
      </div>
      <ResultPanel copyText={invisible}>
        <p className="text-sm opacity-70">Tip: paste the copied characters between visible characters if an app refuses a fully blank field.</p>
      </ResultPanel>
    </div>
  );
}
