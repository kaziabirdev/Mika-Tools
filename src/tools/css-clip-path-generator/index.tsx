import { useState } from 'react';
import { CodeOutput, ColorField, Segmented, SliderField, Stage } from '../../components/csstool';

type Shape = 'triangle' | 'diamond' | 'pentagon' | 'hexagon' | 'star' | 'arrow' | 'circle' | 'custom';

const PRESETS: Record<Exclude<Shape, 'custom' | 'circle'>, [number, number][]> = {
  triangle: [[50, 0], [100, 100], [0, 100]],
  diamond: [[50, 0], [100, 50], [50, 100], [0, 50]],
  pentagon: [[50, 0], [100, 38], [81, 100], [19, 100], [0, 38]],
  hexagon: [[25, 0], [75, 0], [100, 50], [75, 100], [25, 100], [0, 50]],
  star: [[50, 0], [61, 35], [98, 35], [68, 57], [79, 91], [50, 70], [21, 91], [32, 57], [2, 35], [39, 35]],
  arrow: [[0, 20], [60, 20], [60, 0], [100, 50], [60, 100], [60, 80], [0, 80]],
};

export default function CssClipPathGenerator() {
  const [shape, setShape] = useState<Shape>('hexagon');
  const [color, setColor] = useState('#0ea5e9');
  const [circleR, setCircleR] = useState(50);
  const [points, setPoints] = useState<[number, number][]>([[50, 0], [100, 100], [0, 100]]);

  const active: [number, number][] = shape === 'custom' ? points
    : shape === 'circle' ? [] : PRESETS[shape];
  const value = shape === 'circle'
    ? `circle(${circleR}% at 50% 50%)`
    : `polygon(${active.map(([x, y]) => `${x}% ${y}%`).join(', ')})`;
  const css = `clip-path: ${value};`;

  const setPoint = (i: number, axis: 0 | 1, v: number) =>
    setPoints((prev) => prev.map((p, j) => (j === i ? (axis === 0 ? [v, p[1]] : [p[0], v]) as [number, number] : p)));

  return (
    <div className="space-y-5">
      <Stage>
        <div className="h-52 w-52 transition-all" style={{ backgroundColor: color, clipPath: value }} aria-label="Clip-path preview" />
      </Stage>
      <div className="grid gap-5 sm:grid-cols-2">
        <Segmented label="Shape" value={shape} onChange={setShape}
          options={(['triangle', 'diamond', 'pentagon', 'hexagon', 'star', 'arrow', 'circle', 'custom'] as Shape[])
            .map((v) => ({ value: v, label: v }))} />
        <ColorField label="Preview color" value={color} onChange={setColor} />
      </div>
      {shape === 'circle' && (
        <SliderField label="Circle radius" value={circleR} min={5} max={70} unit="%" onChange={setCircleR} />
      )}
      {shape === 'custom' && (
        <div className="space-y-4">
          {points.map(([x, y], i) => (
            <div key={i} className="grid gap-4 sm:grid-cols-2">
              <SliderField label={`Point ${i + 1} X`} value={x} min={0} max={100} unit="%" onChange={(v) => setPoint(i, 0, v)} />
              <SliderField label={`Point ${i + 1} Y`} value={y} min={0} max={100} unit="%" onChange={(v) => setPoint(i, 1, v)} />
            </div>
          ))}
          <div className="flex gap-2">
            {points.length < 8 && (
              <button type="button" className="btn-secondary" onClick={() => setPoints((p) => [...p, [50, 50]])}>Add point</button>
            )}
            {points.length > 3 && (
              <button type="button" className="btn-secondary" onClick={() => setPoints((p) => p.slice(0, -1))}>Remove point</button>
            )}
          </div>
        </div>
      )}
      <CodeOutput css={css} />
    </div>
  );
}
