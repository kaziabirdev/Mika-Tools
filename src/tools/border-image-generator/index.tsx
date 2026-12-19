import { useState } from 'react';
import { Note, OutputPanel, PreviewBox, SelectField, TextField, num } from '../../components/batch29';

export default function BorderImageGenerator() {
  const [style, setStyle] = useState('gradient');
  const [color1, setColor1] = useState('#7c3aed');
  const [color2, setColor2] = useState('#ec4899');
  const [width, setWidth] = useState('6');
  const [radius, setRadius] = useState('16');
  const w = Math.max(1, num(width, 6)), r = Math.max(0, num(radius, 16));
  const source = style === 'gradient'
    ? `linear-gradient(45deg, ${color1}, ${color2})`
    : style === 'stripes'
      ? `repeating-linear-gradient(45deg, ${color1} 0 10px, ${color2} 10px 20px)`
      : `radial-gradient(circle, ${color1} 30%, ${color2} 70%)`;
  const css = `.bordered {\n  border: ${w}px solid transparent;\n  border-radius: ${r}px;\n  background:\n    linear-gradient(#ffffff, #ffffff) padding-box,\n    ${source} border-box;\n}\n`;
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField label="Border style" value={style} onChange={setStyle} options={[
            { value: 'gradient', label: 'Linear gradient' }, { value: 'stripes', label: 'Diagonal stripes' },
            { value: 'radial', label: 'Radial glow' },
          ]} />
          <div className="grid grid-cols-2 gap-3">
            <label className="block"><span className="label">Color 1</span>
              <input aria-label="Color 1" type="color" className="input h-11" value={color1} onChange={(e) => setColor1(e.target.value)} /></label>
            <label className="block"><span className="label">Color 2</span>
              <input aria-label="Color 2" type="color" className="input h-11" value={color2} onChange={(e) => setColor2(e.target.value)} /></label>
          </div>
          <TextField label="Border width (px)" value={width} onChange={setWidth} />
          <TextField label="Corner radius (px)" value={radius} onChange={setRadius} />
        </div>
      </div>
      <PreviewBox>
        <div style={{ border: `${w}px solid transparent`, borderRadius: r, background: `linear-gradient(#ffffff,#ffffff) padding-box, ${source} border-box`, padding: 24, color: '#111' }}>
          <strong>Gradient border card</strong>
          <p style={{ margin: '6px 0 0' }}>Rounded corners included — the padding-box / border-box technique.</p>
        </div>
      </PreviewBox>
      <OutputPanel label="CSS code" value={css} downloadName="border-image.css" />
      <Note>Uses the background-clip technique instead of border-image so border-radius keeps working. Swap #ffffff for your card background (or transparent with a solid page behind it).</Note>
    </div>
  );
}
