import { useState } from 'react';
import { CodeOutput, ColorField, Segmented, SliderField, Stage } from '../../components/csstool';

type Kind = 'spinner' | 'dots' | 'bars' | 'pulse' | 'ring';

function build(kind: Kind, color: string, size: number, speed: number): { html: string; css: string } {
  const dur = `${(1.2 / speed).toFixed(2)}s`;
  switch (kind) {
    case 'spinner': return {
      html: '<div class="mika-loader"></div>',
      css: `.mika-loader {\n  width: ${size}px;\n  height: ${size}px;\n  border: ${Math.max(3, Math.round(size / 9))}px solid ${color}33;\n  border-top-color: ${color};\n  border-radius: 50%;\n  animation: mika-spin ${dur} linear infinite;\n}\n@keyframes mika-spin { to { transform: rotate(360deg); } }`,
    };
    case 'ring': return {
      html: '<div class="mika-loader"></div>',
      css: `.mika-loader {\n  width: ${size}px;\n  height: ${size}px;\n  border-radius: 50%;\n  background: conic-gradient(from 0deg, transparent 10%, ${color});\n  -webkit-mask: radial-gradient(farthest-side, transparent calc(100% - ${Math.max(4, Math.round(size / 7))}px), #000 0);\n  mask: radial-gradient(farthest-side, transparent calc(100% - ${Math.max(4, Math.round(size / 7))}px), #000 0);\n  animation: mika-spin ${dur} linear infinite;\n}\n@keyframes mika-spin { to { transform: rotate(360deg); } }`,
    };
    case 'dots': return {
      html: '<div class="mika-loader"><span></span><span></span><span></span></div>',
      css: `.mika-loader { display: flex; gap: ${Math.round(size / 5)}px; }\n.mika-loader span {\n  width: ${Math.round(size / 3)}px;\n  height: ${Math.round(size / 3)}px;\n  border-radius: 50%;\n  background: ${color};\n  animation: mika-bounce ${dur} ease-in-out infinite;\n}\n.mika-loader span:nth-child(2) { animation-delay: 0.15s; }\n.mika-loader span:nth-child(3) { animation-delay: 0.3s; }\n@keyframes mika-bounce {\n  0%, 100% { transform: translateY(0); opacity: 0.4; }\n  50% { transform: translateY(-${Math.round(size / 3)}px); opacity: 1; }\n}`,
    };
    case 'bars': return {
      html: '<div class="mika-loader"><span></span><span></span><span></span><span></span><span></span></div>',
      css: `.mika-loader { display: flex; align-items: center; gap: ${Math.max(3, Math.round(size / 10))}px; height: ${size}px; }\n.mika-loader span {\n  width: ${Math.max(4, Math.round(size / 8))}px;\n  height: 100%;\n  border-radius: 999px;\n  background: ${color};\n  animation: mika-bars ${dur} ease-in-out infinite;\n}\n${[2, 3, 4, 5].map((n) => `.mika-loader span:nth-child(${n}) { animation-delay: ${((n - 1) * 0.12).toFixed(2)}s; }`).join('\n')}\n@keyframes mika-bars {\n  0%, 100% { transform: scaleY(0.3); }\n  50% { transform: scaleY(1); }\n}`,
    };
    case 'pulse': return {
      html: '<div class="mika-loader"></div>',
      css: `.mika-loader {\n  width: ${size}px;\n  height: ${size}px;\n  border-radius: 50%;\n  background: ${color};\n  animation: mika-pulse ${dur} ease-in-out infinite;\n}\n@keyframes mika-pulse {\n  0%, 100% { transform: scale(0.6); opacity: 0.4; }\n  50% { transform: scale(1); opacity: 1; }\n}`,
    };
  }
}

export default function CssLoaderGenerator() {
  const [kind, setKind] = useState<Kind>('spinner');
  const [color, setColor] = useState('#7c3aed');
  const [size, setSize] = useState(48);
  const [speed, setSpeed] = useState(1);
  const { html, css } = build(kind, color, size, speed);
  const previewCss = css.replaceAll('.mika-loader', '.mika-loader-preview');
  const previewHtml = html.replace('mika-loader', 'mika-loader-preview');

  return (
    <div className="space-y-5">
      <Stage>
        <style>{previewCss}</style>
        <div dangerouslySetInnerHTML={{ __html: previewHtml }} />
      </Stage>
      <div className="panel space-y-4">
        <Segmented label="Loader style" value={kind} onChange={setKind}
          options={[{ value: 'spinner', label: 'Spinner' }, { value: 'ring', label: 'Gradient ring' },
            { value: 'dots', label: 'Bouncing dots' }, { value: 'bars', label: 'Bars' }, { value: 'pulse', label: 'Pulse' }]} />
        <div className="grid gap-4 sm:grid-cols-3">
          <ColorField label="Colour" value={color} onChange={setColor} />
          <SliderField label="Size" value={size} min={16} max={120} unit="px" onChange={setSize} />
          <SliderField label="Speed" value={speed} min={0.4} max={3} step={0.1} unit="×" onChange={setSpeed} />
        </div>
        <p className="text-sm opacity-60">Pure CSS — no JavaScript or images. Add role="status" and an aria-label in your app for screen readers.</p>
      </div>
      <CodeOutput css={`${html}\n\n<style>\n${css}\n</style>`} label="Copy HTML + CSS" />
    </div>
  );
}
