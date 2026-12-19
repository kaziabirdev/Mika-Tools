import { useState } from 'react';
import { CodeOutput, SliderField, Stage } from '../../components/csstool';

const PROPERTIES = ['all', 'transform', 'opacity', 'background-color', 'width', 'box-shadow'] as const;
const EASINGS = ['ease', 'ease-in', 'ease-out', 'ease-in-out', 'linear'] as const;

export default function CssTransitionGenerator() {
  const [property, setProperty] = useState<(typeof PROPERTIES)[number]>('all');
  const [duration, setDuration] = useState(0.4);
  const [delay, setDelay] = useState(0);
  const [easing, setEasing] = useState<(typeof EASINGS)[number]>('ease');
  const [hover, setHover] = useState(false);
  const [bezier, setBezier] = useState<[number, number, number, number]>([0.34, 1.56, 0.64, 1]);
  const [useBezier, setUseBezier] = useState(false);

  const timing = useBezier ? `cubic-bezier(${bezier.join(', ')})` : easing;
  const value = `${property} ${duration}s ${timing}${delay > 0 ? ` ${delay}s` : ''}`;
  const css = [
    '.element {',
    `  transition: ${value};`,
    '}',
    '.element:hover {',
    '  transform: translateY(-8px) scale(1.05);',
    '  background-color: #ec4899;',
    '  box-shadow: 0 18px 36px rgba(236, 72, 153, 0.4);',
    '}',
  ].join('\n');

  const setB = (i: number) => (v: number) =>
    setBezier((prev) => prev.map((x, j) => (j === i ? v : x)) as [number, number, number, number]);

  return (
    <div className="space-y-5">
      <Stage className="min-h-52">
        <button type="button"
          onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
          onFocus={() => setHover(true)} onBlur={() => setHover(false)}
          onClick={() => setHover((h) => !h)}
          className="flex h-24 w-44 items-center justify-center rounded-2xl font-bold text-white"
          style={{
            transition: value,
            transform: hover ? 'translateY(-8px) scale(1.05)' : 'none',
            backgroundColor: hover ? '#ec4899' : '#8b5cf6',
            boxShadow: hover ? '0 18px 36px rgba(236,72,153,.4)' : '0 4px 12px rgba(139,92,246,.35)',
          }}>
          Hover / tap me
        </button>
      </Stage>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <span className="label">Property</span>
          <select className="input" value={property} onChange={(e) => setProperty(e.target.value as typeof property)} aria-label="Property">
            {PROPERTIES.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
        <div>
          <span className="label">Easing</span>
          <select className="input" value={easing} disabled={useBezier}
            onChange={(e) => setEasing(e.target.value as typeof easing)} aria-label="Easing">
            {EASINGS.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
        <SliderField label="Duration" value={duration} min={0.05} max={3} step={0.05} unit="s" onChange={setDuration} />
        <SliderField label="Delay" value={delay} min={0} max={2} step={0.05} unit="s" onChange={setDelay} />
      </div>
      <label className="flex items-center gap-2 text-sm font-medium">
        <input type="checkbox" checked={useBezier} onChange={(e) => setUseBezier(e.target.checked)} className="h-4 w-4 accent-violet-600" />
        Custom cubic-bezier
      </label>
      {useBezier && (
        <div className="grid gap-4 sm:grid-cols-2">
          <SliderField label="x1" value={bezier[0]} min={0} max={1} step={0.01} onChange={setB(0)} />
          <SliderField label="y1" value={bezier[1]} min={-1} max={2} step={0.01} onChange={setB(1)} />
          <SliderField label="x2" value={bezier[2]} min={0} max={1} step={0.01} onChange={setB(2)} />
          <SliderField label="y2" value={bezier[3]} min={-1} max={2} step={0.01} onChange={setB(3)} />
        </div>
      )}
      <CodeOutput css={css} />
    </div>
  );
}
