import { useState } from 'react';
import { CodeOutput, Segmented, SliderField } from '../../components/csstool';

const COLORS = ['#8b5cf6', '#ec4899', '#0ea5e9', '#22c55e', '#f59e0b', '#ef4444', '#14b8a6', '#6366f1', '#f97316', '#06b6d4', '#a855f7', '#84cc16'];

export default function CssGridPlayground() {
  const [cols, setCols] = useState(3);
  const [rows, setRows] = useState(2);
  const [gap, setGap] = useState(12);
  const [colMode, setColMode] = useState<'fr' | 'auto'>('fr');
  const [justifyItems, setJustifyItems] = useState('stretch');
  const [alignItems, setAlignItems] = useState('stretch');
  const count = cols * rows;

  const templateCols = colMode === 'fr' ? `repeat(${cols}, 1fr)` : `repeat(${cols}, minmax(0, auto))`;
  const css = [
    '.container {',
    '  display: grid;',
    `  grid-template-columns: ${templateCols};`,
    `  grid-template-rows: repeat(${rows}, 1fr);`,
    `  gap: ${gap}px;`,
    `  justify-items: ${justifyItems};`,
    `  align-items: ${alignItems};`,
    '}',
  ].join('\n');

  return (
    <div className="space-y-5">
      <div className="min-h-56 rounded-2xl border-2 border-dashed border-violet-400/60 bg-violet-500/5 p-3"
        style={{
          display: 'grid', gridTemplateColumns: templateCols,
          gridTemplateRows: `repeat(${rows}, 1fr)`, gap, justifyItems, alignItems,
        }}
        aria-label="Grid preview">
        {Array.from({ length: count }, (_, i) => (
          <div key={i} className="flex items-center justify-center rounded-xl font-bold text-white"
            style={{ backgroundColor: COLORS[i % COLORS.length], minHeight: 56, minWidth: 56, padding: 8 }}>
            {i + 1}
          </div>
        ))}
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <SliderField label="Columns" value={cols} min={1} max={6} onChange={setCols} />
        <SliderField label="Rows" value={rows} min={1} max={5} onChange={setRows} />
        <SliderField label="gap" value={gap} min={0} max={48} unit="px" onChange={setGap} />
        <Segmented label="Column sizing" value={colMode} onChange={setColMode}
          options={[{ value: 'fr', label: 'Equal (1fr)' }, { value: 'auto', label: 'Auto' }]} />
        <div>
          <span className="label">justify-items</span>
          <select className="input" value={justifyItems} onChange={(e) => setJustifyItems(e.target.value)} aria-label="justify-items">
            {['stretch', 'start', 'center', 'end'].map((v) => <option key={v} value={v}>{v}</option>)}
          </select>
        </div>
        <div>
          <span className="label">align-items</span>
          <select className="input" value={alignItems} onChange={(e) => setAlignItems(e.target.value)} aria-label="align-items">
            {['stretch', 'start', 'center', 'end'].map((v) => <option key={v} value={v}>{v}</option>)}
          </select>
        </div>
      </div>
      <p className="text-sm opacity-60">Preview shows {count} items ({cols} × {rows}).</p>
      <CodeOutput css={css} />
    </div>
  );
}
