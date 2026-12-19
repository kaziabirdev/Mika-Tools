import { useState } from 'react';
import { Note, OutputPanel, SelectField, SnippetPreview, TextField, num } from '../../components/batch29';

export default function BackToTopButtonGenerator() {
  const [threshold, setThreshold] = useState('400');
  const [color, setColor] = useState('#7c3aed');
  const [shape, setShape] = useState('circle');
  const radius = shape === 'circle' ? '50%' : shape === 'rounded' ? '14px' : '4px';
  const html = `<button id="back-to-top" aria-label="Back to top">↑</button>

<style>
#back-to-top {
  position: fixed; right: 20px; bottom: 20px; z-index: 999;
  width: 48px; height: 48px; border: 0; border-radius: ${radius};
  background: ${color}; color: #fff; font-size: 22px; cursor: pointer;
  box-shadow: 0 12px 28px rgba(0,0,0,.22);
  opacity: 0; pointer-events: none; transition: opacity .25s ease;
}
#back-to-top.visible { opacity: 1; pointer-events: auto; }
</style>

<script>
  const btn = document.getElementById('back-to-top');
  addEventListener('scroll', () => {
    btn.classList.toggle('visible', scrollY > ${Math.max(0, num(threshold, 400))});
  }, { passive: true });
  btn.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));
</script>
`;
  const preview = `<div style="height:600px">Scroll inside this preview…</div>${html}`;
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Show after scrolling (px)" value={threshold} onChange={setThreshold} />
          <SelectField label="Shape" value={shape} onChange={setShape} options={[
            { value: 'circle', label: 'Circle' }, { value: 'rounded', label: 'Rounded square' }, { value: 'square', label: 'Square' },
          ]} />
          <label className="block"><span className="label">Button color</span>
            <input aria-label="Button color" type="color" className="input h-11" value={color} onChange={(e) => setColor(e.target.value)} /></label>
        </div>
      </div>
      <SnippetPreview html={preview} height={240} />
      <OutputPanel label="HTML + CSS + JS snippet" value={html} downloadName="back-to-top.html" />
      <Note>Smooth-scrolls to the top and stays hidden until the scroll threshold. Respect prefers-reduced-motion in production if your audience needs it.</Note>
    </div>
  );
}
