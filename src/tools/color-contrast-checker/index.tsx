import { useMemo, useState } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import { Field, Stat } from '../../components/devtool';

function parseHex(s: string): [number, number, number] | null {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(s.trim());
  if (!m) return null;
  let h = m[1];
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}
const lum = ([r, g, b]: [number, number, number]) => {
  const f = (c: number) => { const s = c / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};

export default function ColorContrastChecker() {
  const [fg, setFg] = useState('#1a1a2e');
  const [bg, setBg] = useState('#ffffff');
  const ratio = useMemo(() => {
    const a = parseHex(fg), b = parseHex(bg);
    if (!a || !b) return null;
    const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
    return (l1 + 0.05) / (l2 + 0.05);
  }, [fg, bg]);
  const badge = (pass: boolean) => pass
    ? <span className="font-semibold text-emerald-600 dark:text-emerald-400">Pass ✓</span>
    : <span className="font-semibold text-red-600 dark:text-red-400">Fail ✗</span>;
  const picker = (label: string, value: string, set: (v: string) => void) => (
    <Field label={label}>
      <div className="flex gap-2">
        <input aria-label={`${label} picker`} type="color" className="h-11 w-14 cursor-pointer rounded-lg border border-neutral-300 dark:border-neutral-700"
          value={parseHex(value) ? (value.startsWith('#') && value.length === 7 ? value : '#000000') : '#000000'}
          onChange={(e) => set(e.target.value)} />
        <input aria-label={label} className="input font-mono" value={value} onChange={(e) => set(e.target.value)} />
      </div>
    </Field>
  );
  return (
    <div className="space-y-5">
      <div className="panel flex flex-wrap items-end gap-4">
        <div className="min-w-56 flex-1">{picker('Text color', fg, setFg)}</div>
        <button type="button" className="btn-secondary" aria-label="Swap colors" onClick={() => { setFg(bg); setBg(fg); }}>
          <ArrowLeftRight className="h-4 w-4" /> Swap
        </button>
        <div className="min-w-56 flex-1">{picker('Background color', bg, setBg)}</div>
      </div>
      {ratio === null ? <p role="alert" className="text-sm text-red-600">Enter valid hex colors like #1a1a2e.</p> : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <Stat label="Contrast ratio" value={`${ratio.toFixed(2)} : 1`} />
            <Stat label="AA normal text (4.5)" value={badge(ratio >= 4.5)} />
            <Stat label="AA large text (3.0)" value={badge(ratio >= 3)} />
            <Stat label="AAA normal (7.0)" value={badge(ratio >= 7)} />
            <Stat label="AAA large (4.5)" value={badge(ratio >= 4.5)} />
          </div>
          <div className="panel" style={{ backgroundColor: bg, color: fg }}>
            <p className="text-3xl font-bold">Large heading text</p>
            <p className="mt-2">Normal body text — the quick brown fox jumps over the lazy dog. Mika Tools keeps your data on your device.</p>
            <p className="mt-2 text-sm">Small text at 14px for checking fine print readability.</p>
          </div>
        </>
      )}
    </div>
  );
}
