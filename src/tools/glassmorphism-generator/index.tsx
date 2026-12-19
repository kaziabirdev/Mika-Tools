import { useState } from 'react';
import { CodeOutput, ColorField, SliderField, colorCss } from '../../components/csstool';

export default function GlassmorphismGenerator() {
  const [blur, setBlur] = useState(14);
  const [opacity, setOpacity] = useState(22);
  const [borderOpacity, setBorderOpacity] = useState(35);
  const [radius, setRadius] = useState(20);
  const [tint, setTint] = useState('#ffffff');
  const [bg1, setBg1] = useState('#7c3aed');
  const [bg2, setBg2] = useState('#ec4899');

  const bg = colorCss(tint, opacity);
  const border = colorCss(tint, borderOpacity);
  const css = [
    '.glass {',
    `  background: ${bg};`,
    `  backdrop-filter: blur(${blur}px);`,
    `  -webkit-backdrop-filter: blur(${blur}px);`,
    `  border: 1px solid ${border};`,
    `  border-radius: ${radius}px;`,
    '}',
  ].join('\n');

  return (
    <div className="space-y-5">
      <div className="relative flex min-h-64 items-center justify-center overflow-hidden rounded-2xl p-8"
        style={{ background: `linear-gradient(135deg, ${bg1}, ${bg2})` }}>
        <div className="absolute -left-8 top-6 h-36 w-36 rounded-full bg-white/30" />
        <div className="absolute -right-6 bottom-4 h-44 w-44 rounded-full bg-black/20" />
        <div className="relative max-w-sm p-6 text-white shadow-xl"
          style={{
            background: bg, backdropFilter: `blur(${blur}px)`,
            WebkitBackdropFilter: `blur(${blur}px)`,
            border: `1px solid ${border}`, borderRadius: radius,
          }}>
          <p className="text-xl font-bold">Glass card</p>
          <p className="mt-1 text-sm opacity-90">
            Frosted glass over a colorful backdrop — blur {blur}px, tint {opacity}%.
          </p>
        </div>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <SliderField label="Backdrop blur" value={blur} min={0} max={40} unit="px" onChange={setBlur} />
        <SliderField label="Tint opacity" value={opacity} min={0} max={80} unit="%" onChange={setOpacity} />
        <SliderField label="Border opacity" value={borderOpacity} min={0} max={100} unit="%" onChange={setBorderOpacity} />
        <SliderField label="Border radius" value={radius} min={0} max={48} unit="px" onChange={setRadius} />
        <ColorField label="Glass tint" value={tint} onChange={setTint} />
        <div className="grid grid-cols-2 gap-3">
          <ColorField label="Backdrop start" value={bg1} onChange={setBg1} />
          <ColorField label="Backdrop end" value={bg2} onChange={setBg2} />
        </div>
      </div>
      <p className="text-sm opacity-60">
        backdrop-filter needs something behind the element to blur; the -webkit- prefix covers Safari.
      </p>
      <CodeOutput css={css} />
    </div>
  );
}
