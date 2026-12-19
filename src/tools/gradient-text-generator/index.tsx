import { useState } from 'react';
import { CodeOutput, ColorField, SliderField, Stage } from '../../components/csstool';

export default function GradientText(){
 const [text,setText]=useState('Gradient Text');
 const [c1,setC1]=useState('#ff0080');const [c2,setC2]=useState('#7928ca');const [c3,setC3]=useState('#007cf0');
 const [angle,setAngle]=useState(90);const [size,setSize]=useState(64);const [weight,setWeight]=useState(800);
 const [animate,setAnimate]=useState(false);
 const grad=`linear-gradient(${angle}deg, ${c1}, ${c2}, ${c3})`;
 const css=`.gradient-text {\n  background: ${grad};${animate?'\n  background-size: 200% auto;':''}\n  -webkit-background-clip: text;\n  background-clip: text;\n  -webkit-text-fill-color: transparent;\n  color: transparent;\n  font-size: ${size}px;\n  font-weight: ${weight};${animate?'\n  animation: gradient-move 3s linear infinite;\n}\n@keyframes gradient-move {\n  to { background-position: 200% center; }':''}\n}`;
 return <div className="space-y-5">
  <Stage><style>{css.replaceAll('.gradient-text','.gt-preview')}</style>
   <span className="gt-preview text-center leading-tight">{text||'Gradient Text'}</span></Stage>
  <div className="panel space-y-4">
   <div><label className="label" htmlFor="gt-text">Text</label>
    <input id="gt-text" className="input" value={text} onChange={(e)=>setText(e.target.value)}/></div>
   <div className="grid gap-4 sm:grid-cols-3">
    <ColorField label="Color 1" value={c1} onChange={setC1}/>
    <ColorField label="Color 2" value={c2} onChange={setC2}/>
    <ColorField label="Color 3" value={c3} onChange={setC3}/>
    <SliderField label="Angle" value={angle} min={0} max={360} unit="°" onChange={setAngle}/>
    <SliderField label="Font size" value={size} min={24} max={120} unit="px" onChange={setSize}/>
    <SliderField label="Font weight" value={weight} min={300} max={900} step={100} onChange={setWeight}/>
   </div>
   <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={animate} onChange={(e)=>setAnimate(e.target.checked)}/> Animate gradient</label>
  </div>
  <CodeOutput css={css}/>
 </div>;
}
