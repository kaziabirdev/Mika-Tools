import { useState } from 'react';
import { CodeOutput, ColorField, Segmented, SliderField, Stage, hexToRgb, rgbToHex } from '../../components/csstool';
import { CopyButton } from '../../components/ui/primitives';

function shade(hex: string, f: number) {
  const { r, g, b } = hexToRgb(hex);
  return rgbToHex(r * f, g * f, b * f);
}

export default function CssButtonGenerator() {
  const [text, setText] = useState('Get started');
  const [preset, setPreset] = useState<'solid' | 'outline' | 'gradient' | 'pill' | 'shadow'>('gradient');
  const [bg, setBg] = useState('#7c3aed');
  const [bg2, setBg2] = useState('#ec4899');
  const [fg, setFg] = useState('#ffffff');
  const [padX, setPadX] = useState(24);
  const [padY, setPadY] = useState(12);
  const [radius, setRadius] = useState(10);
  const [fontSize, setFontSize] = useState(16);
  const [hover, setHover] = useState<'darken' | 'lift' | 'none'>('lift');

  const r = preset === 'pill' ? 999 : radius;
  const background = preset === 'gradient'
    ? `linear-gradient(135deg, ${bg}, ${bg2})`
    : preset === 'outline' ? 'transparent' : bg;
  const base = [
    `  background: ${background};`,
    `  color: ${preset === 'outline' ? bg : fg};`,
    preset === 'outline' ? `  border: 2px solid ${bg};` : '  border: none;',
    `  padding: ${padY}px ${padX}px;`,
    `  border-radius: ${r}px;`,
    `  font-size: ${fontSize}px;`,
    '  font-weight: 600;',
    '  cursor: pointer;',
    preset === 'shadow' ? `  box-shadow: 0 8px 20px ${shade(bg, 0.7)}66;` : '',
    '  transition: all 0.2s ease;',
  ].filter(Boolean).join('\n');
  const hoverCss = hover === 'none' ? '' : `\n.mika-btn:hover {\n${
    hover === 'darken'
      ? `  background: ${preset === 'gradient' ? `linear-gradient(135deg, ${shade(bg, 0.85)}, ${shade(bg2, 0.85)})` : shade(bg, 0.85)};${preset === 'outline' ? `\n  color: ${fg};` : ''}`
      : '  transform: translateY(-2px);\n  box-shadow: 0 10px 24px rgba(0,0,0,0.25);'
  }\n}`;
  const css = `.mika-btn {\n${base}\n}${hoverCss}`;
  const html = `<button class="mika-btn">${text || 'Button'}</button>`;
  const previewCss = css.replaceAll('.mika-btn', '.mika-btn-preview');

  return (
    <div className="space-y-5">
      <Stage>
        <style>{previewCss}</style>
        <button type="button" className="mika-btn-preview">{text || 'Button'}</button>
      </Stage>
      <p className="text-sm opacity-60">Hover the preview button to see the hover effect.</p>
      <div className="panel space-y-4">
        <div>
          <label className="label" htmlFor="btn-text">Button text</label>
          <input id="btn-text" className="input" value={text} onChange={(e) => setText(e.target.value)} />
        </div>
        <Segmented label="Style preset" value={preset} onChange={setPreset}
          options={[{ value: 'solid', label: 'Solid' }, { value: 'outline', label: 'Outline' },
            { value: 'gradient', label: 'Gradient' }, { value: 'pill', label: 'Pill' }, { value: 'shadow', label: 'Shadow' }]} />
        <div className="grid gap-4 sm:grid-cols-3">
          <ColorField label="Background" value={bg} onChange={setBg} />
          {preset === 'gradient' && <ColorField label="Gradient end" value={bg2} onChange={setBg2} />}
          <ColorField label="Text colour" value={fg} onChange={setFg} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <SliderField label="Horizontal padding" value={padX} min={8} max={64} unit="px" onChange={setPadX} />
          <SliderField label="Vertical padding" value={padY} min={4} max={32} unit="px" onChange={setPadY} />
          <SliderField label="Corner radius" value={radius} min={0} max={40} unit="px" onChange={setRadius} />
          <SliderField label="Font size" value={fontSize} min={12} max={28} unit="px" onChange={setFontSize} />
        </div>
        <Segmented label="Hover effect" value={hover} onChange={setHover}
          options={[{ value: 'darken', label: 'Darken' }, { value: 'lift', label: 'Lift + shadow' }, { value: 'none', label: 'None' }]} />
      </div>
      <CodeOutput css={`${html}\n\n<style>\n${css}\n</style>`} label="Copy HTML + CSS" />
      <CopyButton text={css} label="Copy CSS only" />
    </div>
  );
}
