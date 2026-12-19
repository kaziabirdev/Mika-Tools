import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { CodeOutput, ColorField, SliderField, Stage, colorCss } from '../../components/csstool';

interface Layer { id: number; x: number; y: number; blur: number; color: string; opacity: number }
let uid = 1;
const newLayer = (patch: Partial<Layer> = {}): Layer =>
  ({ id: uid++, x: 3, y: 3, blur: 6, color: '#000000', opacity: 35, ...patch });

const PRESETS: { name: string; layers: Partial<Layer>[] }[] = [
  { name: 'Soft', layers: [{ x: 0, y: 2, blur: 8, opacity: 30 }] },
  { name: 'Hard offset', layers: [{ x: 4, y: 4, blur: 0, opacity: 100, color: '#ec4899' }] },
  { name: 'Neon glow', layers: [
    { x: 0, y: 0, blur: 6, opacity: 90, color: '#22d3ee' },
    { x: 0, y: 0, blur: 18, opacity: 70, color: '#22d3ee' },
    { x: 0, y: 0, blur: 36, opacity: 50, color: '#0891b2' },
  ] },
  { name: 'Retro 3D', layers: [
    { x: 1, y: 1, blur: 0, opacity: 100, color: '#f59e0b' },
    { x: 2, y: 2, blur: 0, opacity: 100, color: '#f59e0b' },
    { x: 3, y: 3, blur: 0, opacity: 100, color: '#d97706' },
    { x: 4, y: 4, blur: 0, opacity: 100, color: '#b45309' },
  ] },
];

export default function CssTextShadowGenerator() {
  const [text, setText] = useState('Mika Tools');
  const [textColor, setTextColor] = useState('#1f2937');
  const [layers, setLayers] = useState<Layer[]>([newLayer()]);
  const value = layers.map((l) => `${l.x}px ${l.y}px ${l.blur}px ${colorCss(l.color, l.opacity)}`).join(', ');
  const css = `text-shadow: ${value};`;
  const update = (id: number, patch: Partial<Layer>) =>
    setLayers((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)));

  return (
    <div className="space-y-5">
      <Stage>
        <p className="text-center text-5xl font-extrabold break-words" style={{ color: textColor, textShadow: value }}>
          {text || 'Preview'}
        </p>
      </Stage>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <span className="label">Preview text</span>
          <input className="input" value={text} onChange={(e) => setText(e.target.value)} aria-label="Preview text" maxLength={40} />
        </div>
        <ColorField label="Text color" value={textColor} onChange={setTextColor} />
      </div>
      <div>
        <span className="label">Presets</span>
        <div className="flex flex-wrap gap-1.5">
          {PRESETS.map((p) => (
            <button key={p.name} type="button" className="btn-secondary !py-1.5"
              onClick={() => setLayers(p.layers.map((l) => newLayer(l)))}>
              {p.name}
            </button>
          ))}
        </div>
      </div>
      {layers.map((l, i) => (
        <fieldset key={l.id} className="space-y-4 rounded-2xl border border-neutral-200 p-4 dark:border-neutral-800">
          <legend className="px-1 text-sm font-semibold">Shadow layer {i + 1}</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <SliderField label="Offset X" value={l.x} min={-30} max={30} unit="px" onChange={(v) => update(l.id, { x: v })} />
            <SliderField label="Offset Y" value={l.y} min={-30} max={30} unit="px" onChange={(v) => update(l.id, { y: v })} />
            <SliderField label="Blur" value={l.blur} min={0} max={60} unit="px" onChange={(v) => update(l.id, { blur: v })} />
            <SliderField label="Opacity" value={l.opacity} min={0} max={100} unit="%" onChange={(v) => update(l.id, { opacity: v })} />
            <ColorField label="Shadow color" value={l.color} onChange={(c) => update(l.id, { color: c })} />
          </div>
          {layers.length > 1 && (
            <button type="button" className="btn-secondary !py-1.5" onClick={() => setLayers((p) => p.filter((x) => x.id !== l.id))}>
              <Trash2 className="h-4 w-4" /> Remove layer
            </button>
          )}
        </fieldset>
      ))}
      {layers.length < 6 && (
        <button type="button" className="btn-secondary" onClick={() => setLayers((p) => [...p, newLayer({ x: 0, y: 6, blur: 12 })])}>
          <Plus className="h-4 w-4" /> Add shadow layer
        </button>
      )}
      <CodeOutput css={css} />
    </div>
  );
}
