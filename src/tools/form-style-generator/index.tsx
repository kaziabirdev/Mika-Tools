import { useState } from 'react';
import { Note, OutputPanel, PreviewBox, SelectField, TextField, num } from '../../components/batch29';

export default function FormStyleGenerator() {
  const [accent, setAccent] = useState('#7c3aed');
  const [radius, setRadius] = useState('10');
  const [padding, setPadding] = useState('12');
  const [labelStyle, setLabelStyle] = useState('above');
  const r = Math.max(0, num(radius, 10)), pad = Math.max(4, num(padding, 12));
  const css = `.styled-form { display: grid; gap: 16px; font-family: system-ui, sans-serif; max-width: 420px; }
.styled-form label { display: grid; gap: 6px; font-weight: 600; font-size: 14px; }
.styled-form input, .styled-form select, .styled-form textarea {
  padding: ${pad}px ${pad + 2}px;
  border: 1.5px solid #d1d5db;
  border-radius: ${r}px;
  font: inherit;
  background: #ffffff;
}
.styled-form input:focus, .styled-form select:focus, .styled-form textarea:focus {
  outline: none;
  border-color: ${accent};
  box-shadow: 0 0 0 3px ${accent}33;
}
.styled-form button {
  background: ${accent};
  color: #ffffff;
  border: 0;
  border-radius: ${r}px;
  padding: ${pad}px;
  font-weight: 700;
  cursor: pointer;
}
.styled-form button:hover { filter: brightness(1.08); }
${labelStyle === 'floating' ? '/* Floating labels need the label after the input with :placeholder-shown — see note. */\n' : ''}`;
  const field = { padding: `${pad}px ${pad + 2}px`, border: '1.5px solid #d1d5db', borderRadius: r, width: '100%', boxSizing: 'border-box' as const, background: '#fff', color: '#111' };
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block"><span className="label">Accent color</span>
            <input aria-label="Accent color" type="color" className="input h-11" value={accent} onChange={(e) => setAccent(e.target.value)} /></label>
          <SelectField label="Label style" value={labelStyle} onChange={setLabelStyle} options={[
            { value: 'above', label: 'Labels above fields' }, { value: 'floating', label: 'Floating (note included)' },
          ]} />
          <TextField label="Corner radius (px)" value={radius} onChange={setRadius} />
          <TextField label="Field padding (px)" value={padding} onChange={setPadding} />
        </div>
      </div>
      <PreviewBox>
        <form onSubmit={(e) => e.preventDefault()} style={{ display: 'grid', gap: 16, maxWidth: 420, color: '#111' }}>
          <label style={{ display: 'grid', gap: 6, fontWeight: 600, fontSize: 14 }}>Your name
            <input placeholder="Kazi Abir" style={field} /></label>
          <label style={{ display: 'grid', gap: 6, fontWeight: 600, fontSize: 14 }}>Email
            <input placeholder="you@example.com" style={field} /></label>
          <button type="submit" style={{ background: accent, color: '#fff', border: 0, borderRadius: r, padding: pad, fontWeight: 700, cursor: 'pointer' }}>Send message</button>
        </form>
      </PreviewBox>
      <OutputPanel label="CSS code" value={css} downloadName="form-style.css" />
      <Note>Focus rings use your accent color at 20% opacity for accessible visibility. Keep real &lt;label&gt; elements — placeholder text alone is not a label.</Note>
    </div>
  );
}
