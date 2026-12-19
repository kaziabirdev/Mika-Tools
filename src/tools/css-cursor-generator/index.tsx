import { useState } from 'react';
import { CodeOutput, ColorField, Segmented, SliderField } from '../../components/csstool';
import CustomSelect from '../../components/CustomSelect';

const KEYWORDS = ['pointer', 'grab', 'grabbing', 'crosshair', 'move', 'text', 'wait', 'progress',
  'not-allowed', 'help', 'zoom-in', 'zoom-out', 'cell', 'copy', 'alias', 'context-menu',
  'col-resize', 'row-resize', 'nwse-resize', 'nesw-resize', 'none', 'default', 'auto'];

const SHAPES: Record<string, (color: string) => string> = {
  circle: (c) => `<circle cx='16' cy='16' r='10' fill='${c}' stroke='white' stroke-width='2'/>`,
  star: (c) => `<path d='M16 2l4 9 10 1-7.5 6.5L25 28l-9-5.5L7 28l2.5-9.5L2 12l10-1z' fill='${c}' stroke='white' stroke-width='1.5'/>`,
  arrow: (c) => `<path d='M6 2l20 14-11 2-4 10z' fill='${c}' stroke='white' stroke-width='1.5'/>`,
  heart: (c) => `<path d='M16 28C6 20 3 14 3 9.5 3 5.5 6 3 9.5 3c3 0 5.5 1.7 6.5 4C17 4.7 19.5 3 22.5 3 26 3 29 5.5 29 9.5c0 4.5-3 10.5-13 18.5z' fill='${c}' stroke='white' stroke-width='1.5'/>`,
  cross: (c) => `<path d='M16 2v28M2 16h28' stroke='${c}' stroke-width='3'/><circle cx='16' cy='16' r='4' fill='none' stroke='${c}' stroke-width='2'/>`,
};

export default function CssCursorGenerator() {
  const [mode, setMode] = useState<'keyword' | 'custom'>('keyword');
  const [keyword, setKeyword] = useState('pointer');
  const [shape, setShape] = useState<keyof typeof SHAPES>('star');
  const [color, setColor] = useState('#ec4899');
  const [size, setSize] = useState(32);
  const [fallback, setFallback] = useState('pointer');

  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${size}' height='${size}' viewBox='0 0 32 32'>${SHAPES[shape](color)}</svg>`;
  const dataUri = `data:image/svg+xml,${encodeURIComponent(svg)}`;
  const hotspot = shape === 'arrow' ? '6 2' : `${Math.round(size / 2)} ${Math.round(size / 2)}`;
  const cursorValue = mode === 'keyword' ? keyword : `url("${dataUri}") ${hotspot}, ${fallback}`;
  const css = `.my-element {\n  cursor: ${cursorValue};\n}`;

  return (
    <div className="space-y-5">
      <div className="flex h-44 items-center justify-center rounded-2xl border-2 border-dashed border-neutral-300 text-center dark:border-neutral-700"
        style={{ cursor: cursorValue }}>
        <p className="px-6 text-sm opacity-70">Move your mouse over this box to preview the cursor.</p>
      </div>
      <div className="panel space-y-4">
        <Segmented label="Cursor type" value={mode} onChange={setMode}
          options={[{ value: 'keyword', label: 'Built-in keyword' }, { value: 'custom', label: 'Custom SVG cursor' }]} />
        {mode === 'keyword' ? (
          <div>
            <span className="label">Keyword</span>
            <div className="flex flex-wrap gap-1.5">
              {KEYWORDS.map((k) => (
                <button key={k} type="button" aria-pressed={keyword === k} onClick={() => setKeyword(k)}
                  style={{ cursor: k }}
                  className={`rounded-full px-3 py-1.5 font-mono text-xs font-medium transition ${
                    keyword === k ? 'bg-violet-600 text-white' : 'bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700'}`}>
                  {k}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            <Segmented label="Shape" value={shape} onChange={setShape}
              options={(Object.keys(SHAPES) as (keyof typeof SHAPES)[]).map((s) => ({ value: s, label: s[0].toUpperCase() + s.slice(1) }))} />
            <div className="grid gap-4 sm:grid-cols-3">
              <ColorField label="Shape colour" value={color} onChange={setColor} />
              <SliderField label="Size" value={size} min={16} max={64} unit="px" onChange={setSize} />
              <div>
                <label className="label" htmlFor="cursor-fallback">Fallback keyword</label>
                <CustomSelect id="cursor-fallback" ariaLabel="Fallback keyword" value={fallback} onChange={setFallback}
                  options={KEYWORDS.map((k) => ({ value: k, label: k }))} />
              </div>
            </div>
            <p className="text-sm opacity-60">
              The SVG is embedded as a data URI — no image file needed. The numbers after the URL are the
              hotspot (the exact click point). Browsers cap cursor size around 128px; 32px is safest.
            </p>
          </>
        )}
      </div>
      <CodeOutput css={css} />
    </div>
  );
}
