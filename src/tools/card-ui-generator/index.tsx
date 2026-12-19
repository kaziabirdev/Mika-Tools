import { useState } from 'react';
import { Note, OutputPanel, PreviewBox, SelectField, TextField, num } from '../../components/batch29';

export default function CardUiGenerator() {
  const [title, setTitle] = useState('Mika Tools');
  const [text, setText] = useState('600 free browser tools. No uploads, no sign-up — everything runs on your device.');
  const [button, setButton] = useState('Explore tools');
  const [accent, setAccent] = useState('#7c3aed');
  const [radius, setRadius] = useState('16');
  const [shadow, setShadow] = useState('soft');
  const r = Math.max(0, num(radius, 16));
  const shadowCss = shadow === 'soft' ? '0 10px 30px rgba(0,0,0,0.10)'
    : shadow === 'strong' ? '0 24px 48px rgba(0,0,0,0.22)' : 'none';
  const html = `<article class="ui-card">
  <h3>${title}</h3>
  <p>${text}</p>
  <a class="ui-card-btn" href="#">${button}</a>
</article>

<style>
.ui-card {
  max-width: 360px;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: ${r}px;
  box-shadow: ${shadowCss};
  padding: 24px;
  font-family: system-ui, sans-serif;
  transition: transform .2s ease, box-shadow .2s ease;
}
.ui-card:hover { transform: translateY(-4px); }
.ui-card h3 { margin: 0 0 8px; }
.ui-card p { margin: 0 0 16px; color: #4b5563; line-height: 1.6; }
.ui-card-btn {
  display: inline-block;
  background: ${accent};
  color: #ffffff;
  padding: 10px 18px;
  border-radius: ${Math.max(4, r - 6)}px;
  text-decoration: none;
  font-weight: 700;
}
</style>
`;
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Card title" value={title} onChange={setTitle} />
          <TextField label="Button text" value={button} onChange={setButton} />
          <TextField label="Card text" value={text} onChange={setText} />
          <label className="block"><span className="label">Accent color</span>
            <input aria-label="Accent color" type="color" className="input h-11" value={accent} onChange={(e) => setAccent(e.target.value)} /></label>
          <TextField label="Corner radius (px)" value={radius} onChange={setRadius} />
          <SelectField label="Shadow" value={shadow} onChange={setShadow} options={[
            { value: 'soft', label: 'Soft' }, { value: 'strong', label: 'Strong' }, { value: 'none', label: 'None (flat)' },
          ]} />
        </div>
      </div>
      <PreviewBox>
        <article style={{ maxWidth: 360, background: '#fff', color: '#111', border: '1px solid #e5e7eb', borderRadius: r, boxShadow: shadowCss, padding: 24 }}>
          <h3 style={{ margin: '0 0 8px' }}>{title}</h3>
          <p style={{ margin: '0 0 16px', color: '#4b5563', lineHeight: 1.6 }}>{text}</p>
          <a href="#" onClick={(e) => e.preventDefault()} style={{ display: 'inline-block', background: accent, color: '#fff', padding: '10px 18px', borderRadius: Math.max(4, r - 6), textDecoration: 'none', fontWeight: 700 }}>{button}</a>
        </article>
      </PreviewBox>
      <OutputPanel label="HTML + CSS code" value={html} downloadName="card.html" />
      <Note>Self-contained snippet with a hover lift. Change the # link to your real URL.</Note>
    </div>
  );
}
