import { useState } from 'react';
import { CodeOutput, ColorField, SliderField } from '../../components/csstool';

export default function NeonText(){
 const [text,setText]=useState('NEON');
 const [color,setColor]=useState('#00f5ff');const [bg,setBg]=useState('#050510');
 const [glow,setGlow]=useState(18);const [size,setSize]=useState(72);const [flicker,setFlicker]=useState(false);
 const shadow=[0.4,0.8,1.4,2.2].map(f=>`0 0 ${Math.round(glow*f)}px ${color}`).join(', ');
 const css=`.neon-text {\n  color: #ffffff;\n  font-size: ${size}px;\n  font-weight: 700;\n  letter-spacing: 0.08em;\n  text-shadow: ${shadow};${flicker?'\n  animation: neon-flicker 2.4s infinite;\n}\n@keyframes neon-flicker {\n  0%, 100% { opacity: 1; }\n  92% { opacity: 1; }\n  93% { opacity: 0.4; }\n  94% { opacity: 1; }\n  96% { opacity: 0.6; }\n  97% { opacity: 1; }':''}\n}`;
 return <div className="space-y-5">
  <div className="flex items-center justify-center overflow-hidden rounded-2xl p-10" style={{background:bg}}>
   <style>{css.replaceAll('.neon-text','.neon-preview')}</style>
   <span className="neon-preview text-center leading-tight">{text||'NEON'}</span></div>
  <div className="panel space-y-4">
   <div><label className="label" htmlFor="neon-text">Text</label>
    <input id="neon-text" className="input" value={text} onChange={(e)=>setText(e.target.value)}/></div>
   <div className="grid gap-4 sm:grid-cols-2">
    <ColorField label="Glow color" value={color} onChange={setColor}/>
    <ColorField label="Background" value={bg} onChange={setBg}/>
    <SliderField label="Glow intensity" value={glow} min={4} max={40} unit="px" onChange={setGlow}/>
    <SliderField label="Font size" value={size} min={28} max={120} unit="px" onChange={setSize}/>
   </div>
   <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={flicker} onChange={(e)=>setFlicker(e.target.checked)}/> Flicker animation</label>
  </div>
  <CodeOutput css={css}/>
 </div>;
}
