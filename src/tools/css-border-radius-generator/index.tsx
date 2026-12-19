import { useState } from 'react';
import { CodeOutput, ColorField, Segmented, SliderField, Stage } from '../../components/csstool';

export default function CssBorderRadiusGenerator() {
  const [tl, setTl] = useState(24);
  const [tr, setTr] = useState(24);
  const [br, setBr] = useState(24);
  const [bl, setBl] = useState(24);
  const [unit, setUnit] = useState<'px' | '%'>('px');
  const [color, setColor] = useState('#8b5cf6');
  const [link, setLink] = useState(true);

  const setAll = (v: number) => { setTl(v); setTr(v); setBr(v); setBl(v); };
  const corner = (setter: (v: number) => void) => (v: number) => (link ? setAll(v) : setter(v));
  const max = unit === '%' ? 50 : 150;
  const value = tl === tr && tr === br && br === bl
    ? `${tl}${unit}`
    : `${tl}${unit} ${tr}${unit} ${br}${unit} ${bl}${unit}`;
  const css = `border-radius: ${value};`;

  return (
    <div className="space-y-5">
      <Stage>
        <div className="flex h-44 w-64 items-center justify-center font-semibold text-white transition-all"
          style={{ backgroundColor: color, borderRadius: value }}>
          {value}
        </div>
      </Stage>
      <div className="grid gap-5 sm:grid-cols-2">
        <SliderField label="Top-left" value={tl} min={0} max={max} unit={unit} onChange={corner(setTl)} />
        <SliderField label="Top-right" value={tr} min={0} max={max} unit={unit} onChange={corner(setTr)} />
        <SliderField label="Bottom-right" value={br} min={0} max={max} unit={unit} onChange={corner(setBr)} />
        <SliderField label="Bottom-left" value={bl} min={0} max={max} unit={unit} onChange={corner(setBl)} />
        <Segmented label="Unit" value={unit} onChange={(u) => { setUnit(u); if (u === '%') { setTl(Math.min(tl, 50)); setTr(Math.min(tr, 50)); setBr(Math.min(br, 50)); setBl(Math.min(bl, 50)); } }}
          options={[{ value: 'px', label: 'px' }, { value: '%', label: '%' }]} />
        <ColorField label="Preview color" value={color} onChange={setColor} />
      </div>
      <label className="flex items-center gap-2 text-sm font-medium">
        <input type="checkbox" checked={link} onChange={(e) => setLink(e.target.checked)} className="h-4 w-4 accent-violet-600" />
        Link all corners
      </label>
      <CodeOutput css={css} />
    </div>
  );
}
