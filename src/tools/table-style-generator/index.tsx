import { useState } from 'react';
import { CheckField, Note, OutputPanel, PreviewBox, SelectField, TextField, num } from '../../components/batch29';

export default function TableStyleGenerator() {
  const [headerBg, setHeaderBg] = useState('#7c3aed');
  const [stripe, setStripe] = useState(true);
  const [hover, setHover] = useState(true);
  const [padding, setPadding] = useState('10');
  const [radius, setRadius] = useState('12');
  const [align, setAlign] = useState('left');
  const pad = Math.max(2, num(padding, 10)), r = Math.max(0, num(radius, 12));
  const css = `.styled-table {\n  width: 100%;\n  border-collapse: separate;\n  border-spacing: 0;\n  border-radius: ${r}px;\n  overflow: hidden;\n  font-family: system-ui, sans-serif;\n}\n.styled-table th {\n  background: ${headerBg};\n  color: #ffffff;\n  text-align: ${align};\n  padding: ${pad}px ${pad + 4}px;\n}\n.styled-table td {\n  padding: ${pad}px ${pad + 4}px;\n  text-align: ${align};\n  border-bottom: 1px solid #e5e7eb;\n}\n${stripe ? '.styled-table tbody tr:nth-child(even) { background: #f8fafc; }\n' : ''}${hover ? '.styled-table tbody tr:hover { background: #eef2ff; }\n' : ''}`;
  const rows = [['Mika Tools', '600', 'Free'], ['Image Compressor', '1', 'Free'], ['PDF Merger', '1', 'Free']];
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block"><span className="label">Header color</span>
            <input aria-label="Header color" type="color" className="input h-11" value={headerBg} onChange={(e) => setHeaderBg(e.target.value)} /></label>
          <SelectField label="Text alignment" value={align} onChange={setAlign} options={[
            { value: 'left', label: 'Left' }, { value: 'center', label: 'Center' }, { value: 'right', label: 'Right' },
          ]} />
          <TextField label="Cell padding (px)" value={padding} onChange={setPadding} />
          <TextField label="Corner radius (px)" value={radius} onChange={setRadius} />
        </div>
        <div className="flex flex-wrap gap-5">
          <CheckField label="Striped rows" checked={stripe} onChange={setStripe} />
          <CheckField label="Hover highlight" checked={hover} onChange={setHover} />
        </div>
      </div>
      <PreviewBox>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0, borderRadius: r, overflow: 'hidden', background: '#fff', color: '#111' }}>
            <thead><tr>{['Name', 'Tools', 'Price'].map((h) => (
              <th key={h} style={{ background: headerBg, color: '#fff', textAlign: align as 'left', padding: `${pad}px ${pad + 4}px` }}>{h}</th>))}</tr></thead>
            <tbody>{rows.map((row, i) => (
              <tr key={i} style={{ background: stripe && i % 2 ? '#f8fafc' : '#fff' }}>
                {row.map((c, j) => <td key={j} style={{ padding: `${pad}px ${pad + 4}px`, textAlign: align as 'left', borderBottom: '1px solid #e5e7eb' }}>{c}</td>)}
              </tr>))}</tbody>
          </table>
        </div>
      </PreviewBox>
      <OutputPanel label="CSS code" value={css} downloadName="table-style.css" />
      <Note>Add class="styled-table" to any HTML table. Rounded corners need border-collapse: separate plus overflow: hidden, which the generated CSS includes.</Note>
    </div>
  );
}
