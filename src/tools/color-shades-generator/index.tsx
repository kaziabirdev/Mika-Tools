import { useState } from 'react';
import { CopyButton, useToast } from '../../components/ui/primitives';
import { ColorField, Segmented, SliderField, hexToRgb, rgbToHex } from '../../components/csstool';
import { copyText } from '../../lib/utils';

type Mode = 'shades' | 'tints' | 'tones';

function scale(base: string, mode: Mode, steps: number): string[] {
  const { r, g, b } = hexToRgb(base);
  const out: string[] = [];
  for (let i = 0; i < steps; i++) {
    // t goes 0 (base) -> 0.92 (near black/white/gray); base itself is first.
    const t = steps === 1 ? 0 : (i / (steps - 1)) * 0.92;
    if (mode === 'shades') out.push(rgbToHex(r * (1 - t), g * (1 - t), b * (1 - t)));
    else if (mode === 'tints') out.push(rgbToHex(r + (255 - r) * t, g + (255 - g) * t, b + (255 - b) * t));
    else {
      const gray = 0.299 * r + 0.587 * g + 0.114 * b;
      out.push(rgbToHex(r + (gray - r) * t, g + (gray - g) * t, b + (gray - b) * t));
    }
  }
  return out;
}

export default function ColorShadesGenerator() {
  const toast = useToast();
  const [base, setBase] = useState('#8b5cf6');
  const [mode, setMode] = useState<Mode>('shades');
  const [steps, setSteps] = useState(9);
  const colors = scale(base, mode, steps);
  const list = colors.join('\n');
  const cssVars = colors.map((c, i) => `  --${mode.slice(0, -1)}-${(i + 1) * 100}: ${c};`).join('\n');

  return (
    <div className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-3">
        <ColorField label="Base color" value={base} onChange={setBase} />
        <Segmented label="Scale" value={mode} onChange={setMode}
          options={[{ value: 'shades', label: 'Shades (+black)' }, { value: 'tints', label: 'Tints (+white)' }, { value: 'tones', label: 'Tones (+gray)' }]} />
        <SliderField label="Steps" value={steps} min={3} max={15} onChange={setSteps} />
      </div>
      <div className="overflow-hidden rounded-2xl border border-neutral-200 dark:border-neutral-800" role="list" aria-label={`${mode} scale`}>
        {colors.map((c, i) => {
          const { r, g, b } = hexToRgb(c);
          const dark = 0.299 * r + 0.587 * g + 0.114 * b < 140;
          return (
            <button key={`${c}-${i}`} type="button" role="listitem"
              className="flex w-full items-center justify-between px-4 py-3 text-left font-mono text-sm transition hover:brightness-110"
              style={{ backgroundColor: c, color: dark ? '#fff' : '#111' }}
              onClick={async () => { if (await copyText(c)) toast(`Copied ${c}`); }}
              aria-label={`Copy ${c}`}>
              <span>{(i + 1) * 100}</span>
              <span className="uppercase">{c}</span>
            </button>
          );
        })}
      </div>
      <p className="text-sm opacity-60">Click any swatch to copy its hex. First swatch is your base color.</p>
      <div className="flex flex-wrap gap-2">
        <CopyButton text={list} label="Copy hex list" />
        <CopyButton text={`:root {\n${cssVars}\n}`} label="Copy CSS variables" />
      </div>
      <pre className="overflow-x-auto rounded-2xl bg-neutral-900 p-4 font-mono text-sm text-emerald-200 dark:bg-neutral-950">{`:root {\n${cssVars}\n}`}</pre>
    </div>
  );
}
