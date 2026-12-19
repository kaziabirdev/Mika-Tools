import { useState } from 'react';
import { Note, OutputPanel, PreviewBox, SelectField, TextField, num } from '../../components/batch29';

export default function ListStyleGenerator() {
  const [marker, setMarker] = useState('disc');
  const [color, setColor] = useState('#7c3aed');
  const [size, setSize] = useState('16');
  const [gap, setGap] = useState('8');
  const [indent, setIndent] = useState('24');
  const px = Math.max(10, num(size, 16));
  const custom = marker.startsWith('custom:');
  const glyph = custom ? marker.slice(7) : '';
  const css = custom
    ? `.styled-list {\n  list-style: none;\n  padding-left: ${num(indent, 24)}px;\n  font-size: ${px}px;\n}\n.styled-list li {\n  margin-bottom: ${num(gap, 8)}px;\n  position: relative;\n}\n.styled-list li::before {\n  content: "${glyph}";\n  color: ${color};\n  position: absolute;\n  left: -${num(indent, 24)}px;\n}\n`
    : `.styled-list {\n  list-style-type: ${marker};\n  padding-left: ${num(indent, 24)}px;\n  font-size: ${px}px;\n}\n.styled-list li {\n  margin-bottom: ${num(gap, 8)}px;\n}\n.styled-list li::marker {\n  color: ${color};\n}\n`;
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField label="Marker style" value={marker} onChange={setMarker} options={[
            { value: 'disc', label: 'Disc •' }, { value: 'circle', label: 'Circle ◦' },
            { value: 'square', label: 'Square ▪' }, { value: 'decimal', label: 'Numbers 1.' },
            { value: 'lower-alpha', label: 'Letters a.' }, { value: 'upper-roman', label: 'Roman I.' },
            { value: 'custom:✓', label: 'Checkmark ✓' }, { value: 'custom:★', label: 'Star ★' },
            { value: 'custom:➜', label: 'Arrow ➜' }, { value: 'none', label: 'None' },
          ]} />
          <label className="block"><span className="label">Marker color</span>
            <input aria-label="Marker color" type="color" className="input h-11" value={color} onChange={(e) => setColor(e.target.value)} /></label>
          <TextField label="Font size (px)" value={size} onChange={setSize} />
          <TextField label="Item gap (px)" value={gap} onChange={setGap} />
          <TextField label="Indent (px)" value={indent} onChange={setIndent} />
        </div>
      </div>
      <PreviewBox>
        <ul style={{ listStyleType: custom ? 'none' : marker, paddingLeft: num(indent, 24), fontSize: px, margin: 0 }}>
          {['First item', 'Second item', 'Third item'].map((item) => (
            <li key={item} style={{ marginBottom: num(gap, 8), position: 'relative' }}>
              {custom && <span style={{ color, position: 'absolute', left: -num(indent, 24) }}>{glyph}</span>}
              <style>{`.styled-list-preview li::marker{color:${color}}`}</style>
              {item}
            </li>
          ))}
        </ul>
      </PreviewBox>
      <OutputPanel label="CSS code" value={css} downloadName="list-style.css" />
      <Note>Native markers are colored with ::marker; checkmark/star/arrow use a ::before glyph so they work in every browser.</Note>
    </div>
  );
}
