import { useState } from 'react';
import { CodeOutput, ColorField, SliderField, Stage } from '../../components/csstool';
import { CopyButton } from '../../components/ui/primitives';

export default function TypewriterText(){
 const [text,setText]=useState('Hello, I build browser tools.');
 const [speed,setSpeed]=useState(90);const [size,setSize]=useState(32);
 const [color,setColor]=useState('#111827');const [caret,setCaret]=useState('#7c3aed');
 const [loop,setLoop]=useState(true);const [key,setKey]=useState(0);
 const chars=Math.max(1,[...text].length);const dur=(chars*speed/1000).toFixed(2);
 const css=`.typewriter {\n  display: inline-block;\n  overflow: hidden;\n  white-space: nowrap;\n  border-right: 3px solid ${caret};\n  color: ${color};\n  font-family: ui-monospace, Menlo, Consolas, monospace;\n  font-size: ${size}px;\n  width: 0;\n  animation: typing ${dur}s steps(${chars}) ${loop?'infinite alternate':'forwards'}, caret-blink 0.8s step-end infinite;\n}\n@keyframes typing {\n  from { width: 0; }\n  to { width: ${chars}ch; }\n}\n@keyframes caret-blink {\n  50% { border-color: transparent; }\n}`;
 const js=`const el = document.querySelector('.typewriter-js');\nconst text = ${JSON.stringify(text)};\nlet i = 0;\nfunction tick() {\n  el.textContent = text.slice(0, i++);\n  if (i <= text.length) setTimeout(tick, ${speed});\n  ${loop?'else { i = 0; setTimeout(tick, 1600); }':' '}\n}\ntick();`;
 return <div className="space-y-5">
  <Stage><style>{css.replaceAll('.typewriter','.tw-preview')}</style>
   <span key={key} className="tw-preview max-w-full">{text||'Type something…'}</span></Stage>
  <div className="panel space-y-4">
   <div><label className="label" htmlFor="tw-text">Text</label>
    <input id="tw-text" className="input" value={text} onChange={(e)=>setText(e.target.value)}/></div>
   <div className="grid gap-4 sm:grid-cols-2">
    <SliderField label="Speed per character" value={speed} min={30} max={300} unit="ms" onChange={setSpeed}/>
    <SliderField label="Font size" value={size} min={16} max={64} unit="px" onChange={setSize}/>
    <ColorField label="Text color" value={color} onChange={setColor}/>
    <ColorField label="Caret color" value={caret} onChange={setCaret}/>
   </div>
   <div className="flex flex-wrap items-center gap-4">
    <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={loop} onChange={(e)=>setLoop(e.target.checked)}/> Loop (type & delete)</label>
    <button type="button" className="btn-secondary" onClick={()=>setKey(k=>k+1)}>Replay preview</button>
   </div>
   <p className="text-sm opacity-70">CSS version uses steps({chars}) for {chars} characters at {speed} ms each ({dur}s). Monospace font keeps the caret aligned.</p>
  </div>
  <CodeOutput css={`<span class="typewriter">${text.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</span>\n\n<style>\n${css}\n</style>`} label="Copy HTML + CSS"/>
  <CopyButton text={js} label="Copy JavaScript version"/>
 </div>;
}
