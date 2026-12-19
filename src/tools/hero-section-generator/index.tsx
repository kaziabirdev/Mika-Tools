import { useState } from 'react';
import { Note, OutputPanel, SnippetPreview, TextField, esc } from '../../components/batch29';

export default function HeroSectionGenerator() {
  const [headline, setHeadline] = useState('600 free tools. Zero uploads.');
  const [sub, setSub] = useState('Every tool runs 100% in your browser — your files never leave your device.');
  const [primary, setPrimary] = useState('Start using tools');
  const [secondary, setSecondary] = useState('See how it works');
  const [accent, setAccent] = useState('#7c3aed');
  const html = `<section class="hero">
  <h1>${esc(headline)}</h1>
  <p>${esc(sub)}</p>
  <div class="hero-actions">
    <a class="hero-primary" href="/tools">${esc(primary)}</a>
    <a class="hero-secondary" href="/about">${esc(secondary)}</a>
  </div>
</section>

<style>
.hero {
  text-align: center; padding: 88px 24px;
  font-family: system-ui, sans-serif;
  background: linear-gradient(180deg, ${accent}14, transparent);
}
.hero h1 { font-size: clamp(34px, 6vw, 58px); margin: 0 auto 16px; max-width: 820px; line-height: 1.1; }
.hero p { font-size: 19px; color: #4b5563; max-width: 640px; margin: 0 auto 30px; line-height: 1.6; }
.hero-actions { display: flex; gap: 14px; justify-content: center; flex-wrap: wrap; }
.hero-primary {
  background: ${accent}; color: #fff; padding: 14px 26px;
  border-radius: 12px; text-decoration: none; font-weight: 700;
}
.hero-secondary {
  border: 1.5px solid #d1d5db; color: inherit; padding: 14px 26px;
  border-radius: 12px; text-decoration: none; font-weight: 600;
}
</style>
`;
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Headline" value={headline} onChange={setHeadline} />
          <TextField label="Subheadline" value={sub} onChange={setSub} />
          <TextField label="Primary button" value={primary} onChange={setPrimary} />
          <TextField label="Secondary button" value={secondary} onChange={setSecondary} />
          <label className="block"><span className="label">Accent color</span>
            <input aria-label="Accent color" type="color" className="input h-11" value={accent} onChange={(e) => setAccent(e.target.value)} /></label>
        </div>
      </div>
      <SnippetPreview html={html} height={380} />
      <OutputPanel label="HTML + CSS code" value={html} downloadName="hero.html" />
      <Note>Fluid type with clamp() so the headline scales on mobile. Point the buttons at your real pages.</Note>
    </div>
  );
}
