import { useState } from 'react';
import { CodeOutput, Segmented, SliderField } from '../../components/csstool';

const COLORS = ['#8b5cf6', '#ec4899', '#0ea5e9', '#22c55e', '#f59e0b', '#ef4444', '#14b8a6', '#6366f1'];

export default function CssFlexboxPlayground() {
  const [direction, setDirection] = useState<'row' | 'row-reverse' | 'column' | 'column-reverse'>('row');
  const [justify, setJustify] = useState('flex-start');
  const [align, setAlign] = useState('stretch');
  const [wrap, setWrap] = useState<'nowrap' | 'wrap'>('wrap');
  const [gap, setGap] = useState(12);
  const [count, setCount] = useState(5);

  const css = [
    '.container {',
    '  display: flex;',
    `  flex-direction: ${direction};`,
    `  justify-content: ${justify};`,
    `  align-items: ${align};`,
    `  flex-wrap: ${wrap};`,
    `  gap: ${gap}px;`,
    '}',
  ].join('\n');

  return (
    <div className="space-y-5">
      <div className="min-h-56 rounded-2xl border-2 border-dashed border-violet-400/60 bg-violet-500/5 p-3"
        style={{
          display: 'flex', flexDirection: direction, justifyContent: justify,
          alignItems: align, flexWrap: wrap, gap,
        }}
        aria-label="Flexbox preview">
        {Array.from({ length: count }, (_, i) => (
          <div key={i} className="flex items-center justify-center rounded-xl font-bold text-white"
            style={{ backgroundColor: COLORS[i % COLORS.length], width: 72, minHeight: 56 + (i % 3) * 22, padding: 8 }}>
            {i + 1}
          </div>
        ))}
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Segmented label="flex-direction" value={direction} onChange={setDirection}
          options={['row', 'row-reverse', 'column', 'column-reverse'].map((v) => ({ value: v as typeof direction, label: v }))} />
        <Segmented label="flex-wrap" value={wrap} onChange={setWrap}
          options={[{ value: 'nowrap', label: 'nowrap' }, { value: 'wrap', label: 'wrap' }]} />
        <div>
          <span className="label">justify-content</span>
          <select className="input" value={justify} onChange={(e) => setJustify(e.target.value)} aria-label="justify-content">
            {['flex-start', 'center', 'flex-end', 'space-between', 'space-around', 'space-evenly'].map((v) =>
              <option key={v} value={v}>{v}</option>)}
          </select>
        </div>
        <div>
          <span className="label">align-items</span>
          <select className="input" value={align} onChange={(e) => setAlign(e.target.value)} aria-label="align-items">
            {['stretch', 'flex-start', 'center', 'flex-end', 'baseline'].map((v) =>
              <option key={v} value={v}>{v}</option>)}
          </select>
        </div>
        <SliderField label="gap" value={gap} min={0} max={48} unit="px" onChange={setGap} />
        <SliderField label="Items" value={count} min={2} max={8} onChange={setCount} />
      </div>
      <CodeOutput css={css} />
    </div>
  );
}
