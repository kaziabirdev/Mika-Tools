import { useState } from 'react';
import { CodeOutput, ColorField, Segmented, SliderField, Stage } from '../../components/csstool';

export default function Text3d(){
 const [text,setText]=useState('3D TEXT');
 const [color,setColor]=useState('#ffffff');const [shadow,setShadow]=useState('#7c3aed');
 const [depth,setDepth]=useState(8);const [size,setSize]=useState(72);
 const [dir,setDir]=useState<'se'|'sw'|'ne'|'nw'>('se');
 const sx=dir.includes('e')?1:-1;const sy=dir.includes('s')?1:-1;
 const layers=Array.from({length:depth},(_,i)=>`${sx*(i+1)}px ${sy*(i+1)}px 0 ${shadow}`).join(', ');
 const css=`.text-3d {\n  color: ${color};\n  font-size: ${size}px;\n  font-weight: 800;\n  text-shadow: ${layers}, ${sx*(depth+6)}px ${sy*(depth+10)}px 18px rgba(0,0,0,0.35);\n}`;
 return <div className="space-y-5">
  <Stage className="!bg-neutral-900" ><style>{css.replaceAll('.text-3d','.t3d-preview')}</style>
   <span className="t3d-preview text-center leading-tight">{text||'3D TEXT'}</span></Stage>
  <div className="panel space-y-4">
   <div><label className="label" htmlFor="t3d-text">Text</label>
    <input id="t3d-text" className="input" value={text} onChange={(e)=>setText(e.target.value)}/></div>
   <Segmented label="Depth direction" value={dir} onChange={setDir} options={[
    {value:'se',label:'Down-right'},{value:'sw',label:'Down-left'},{value:'ne',label:'Up-right'},{value:'nw',label:'Up-left'}]}/>
   <div className="grid gap-4 sm:grid-cols-2">
    <ColorField label="Face color" value={color} onChange={setColor}/>
    <ColorField label="Depth color" value={shadow} onChange={setShadow}/>
    <SliderField label="Depth layers" value={depth} min={2} max={24} unit="px" onChange={setDepth}/>
    <SliderField label="Font size" value={size} min={28} max={120} unit="px" onChange={setSize}/>
   </div>
  </div>
  <CodeOutput css={css}/>
 </div>;
}
