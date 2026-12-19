import { useState } from 'react';
import { CodeOutput, ColorField, SliderField } from '../../components/csstool';

export default function CssScrollbarGenerator() {
  const [width, setWidth] = useState(10);
  const [thumb, setThumb] = useState('#7c3aed');
  const [thumbHover, setThumbHover] = useState('#5b21b6');
  const [track, setTrack] = useState('#e5e7eb');
  const [radius, setRadius] = useState(999);
  const css = `/* Firefox */\n* {\n  scrollbar-width: ${width <= 8 ? 'thin' : 'auto'};\n  scrollbar-color: ${thumb} ${track};\n}\n/* Chrome, Edge, Safari */\n::-webkit-scrollbar {\n  width: ${width}px;\n  height: ${width}px;\n}\n::-webkit-scrollbar-track {\n  background: ${track};\n}\n::-webkit-scrollbar-thumb {\n  background: ${thumb};\n  border-radius: ${radius}px;\n}\n::-webkit-scrollbar-thumb:hover {\n  background: ${thumbHover};\n}`;
  const previewCss = css
    .replace('* {', '.mika-scroll-preview {')
    .replaceAll('::-webkit-scrollbar', '.mika-scroll-preview::-webkit-scrollbar');
  return (
    <div className="space-y-5">
      <div className="panel space-y-3">
        <span className="label">Preview — scroll this box</span>
        <style>{previewCss}</style>
        <div className="mika-scroll-preview h-44 overflow-y-scroll rounded-xl border border-neutral-200 p-4 text-sm leading-relaxed dark:border-neutral-800">
          {Array.from({ length: 14 }, (_, i) => (
            <p key={i} className="mb-2">Line {i + 1} — the custom scrollbar sits on the right edge of this box. Mika Tools runs entirely in your browser.</p>
          ))}
        </div>
        <p className="text-sm opacity-60">Note: some browsers (especially mobile Safari) ignore custom scrollbars — the page still scrolls normally there.</p>
      </div>
      <div className="panel space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <SliderField label="Scrollbar width" value={width} min={4} max={24} unit="px" onChange={setWidth} />
          <SliderField label="Thumb corner radius" value={radius} min={0} max={999} unit="px" onChange={setRadius} />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <ColorField label="Thumb colour" value={thumb} onChange={setThumb} />
          <ColorField label="Thumb hover" value={thumbHover} onChange={setThumbHover} />
          <ColorField label="Track colour" value={track} onChange={setTrack} />
        </div>
      </div>
      <CodeOutput css={css} />
    </div>
  );
}
