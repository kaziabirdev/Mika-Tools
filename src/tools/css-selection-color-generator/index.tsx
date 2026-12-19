import { useState } from 'react';
import { CodeOutput, ColorField, Stage } from '../../components/csstool';
import { hexToRgb } from '../../components/csstool';

function luminance(hex: string) {
  const { r, g, b } = hexToRgb(hex);
  const f = (v: number) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
function contrastRatio(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

export default function CssSelectionColorGenerator() {
  const [bg, setBg] = useState('#7c3aed');
  const [fg, setFg] = useState('#ffffff');
  const css = `::selection {\n  background: ${bg};\n  color: ${fg};\n}\n::-moz-selection {\n  background: ${bg};\n  color: ${fg};\n}`;
  const ratio = contrastRatio(bg, fg);
  return (
    <div className="space-y-5">
      <Stage className="!items-start text-left">
        <style>{`.mika-sel-preview::selection { background: ${bg}; color: ${fg}; }`}</style>
        <p className="mika-sel-preview max-w-prose leading-relaxed">
          Select this text with your mouse or finger to preview your highlight colours.
          Mika Tools is a free, private, browser-based toolbox — your files never leave your device,
          and every tool works without an account, ads or uploads.
        </p>
      </Stage>
      <div className="panel space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <ColorField label="Highlight background" value={bg} onChange={setBg} />
          <ColorField label="Selected text colour" value={fg} onChange={setFg} />
        </div>
        <p className="text-sm">
          Contrast {ratio.toFixed(2)} : 1 — {ratio >= 4.5 ? 'passes WCAG AA for normal text.' : ratio >= 3 ? 'passes WCAG AA for large text only; consider more contrast.' : 'low contrast; selected text may be hard to read.'}
        </p>
      </div>
      <CodeOutput css={css} />
    </div>
  );
}
