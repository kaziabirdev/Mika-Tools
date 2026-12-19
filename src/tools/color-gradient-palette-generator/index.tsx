import { useState } from 'react';
import { CodeOutput, ColorField, Segmented, SliderField } from '../../components/csstool';
import { CopyButton } from '../../components/ui/primitives';

const PRESETS=[['Sunset',['#ff0080','#7928ca','#007cf0']],['Ocean',['#007cf0','#00dfd8','#38ef7d']],['Candy',['#ff9a9e','#fecfef','#a18cd1']],['Fire',['#f83600','#f9d423','#ff0080']],['Forest',['#11998e','#38ef7d','#d4fc79']]] as const;
export default function GradientPalette(){
 const [stops,setStops]=useState<string[]>(['#ff0080','#7928ca','#007cf0']);
 const [angle,setAngle]=useState(90);const [kind,setKind]=useState<'linear'|'radial'|'conic'>('linear');
 const grad=kind==='linear'?`linear-gradient(${angle}deg, ${stops.join(', ')})`
  :kind==='radial'?`radial-gradient(circle, ${stops.join(', ')})`
  :`conic-gradient(from ${angle}deg, ${stops.join(', ')})`;
 const css=`.gradient-palette {\n  background: ${grad};\n}`;
 const vars=stops.map((c,i)=>`  --palette-${i+1}: ${c};`).join('\n');
 return <div className="space-y-5">
  <div className="h-44 rounded-2xl border border-neutral-200 dark:border-neutral-800" style={{background:grad}} role="img" aria-label="Gradient preview"/>
  <div className="flex flex-wrap gap-2">{PRESETS.map(([n,cols])=>(
   <button key={n} type="button" className="chip" onClick={()=>setStops([...cols])}>{n}</button>))}</div>
  <div className="panel space-y-4">
   <Segmented label="Gradient type" value={kind} onChange={setKind} options={[{value:'linear',label:'Linear'},{value:'radial',label:'Radial'},{value:'conic',label:'Conic'}]}/>
   {kind!=='radial'&&<SliderField label="Angle" value={angle} min={0} max={360} unit="°" onChange={setAngle}/>}
   <div className="grid gap-4 sm:grid-cols-3">
    {stops.map((c,i)=><div key={i} className="space-y-2">
      <ColorField label={`Stop ${i+1}`} value={c} onChange={(v)=>setStops(stops.map((s,j)=>j===i?v:s))}/>
      {stops.length>2&&<button type="button" className="chip" onClick={()=>setStops(stops.filter((_,j)=>j!==i))}>Remove stop {i+1}</button>}
    </div>)}
   </div>
   {stops.length<6&&<button type="button" className="btn-secondary" onClick={()=>setStops([...stops,'#00dfd8'])}>Add color stop</button>}
   <div className="flex flex-wrap gap-2">{stops.map((c,i)=><CopyButton key={i} text={c} label={`Copy ${c}`}/>)}</div>
  </div>
  <CodeOutput css={css}/>
  <CodeOutput css={`:root {\n${vars}\n}`} label="Copy CSS variables"/>
 </div>;
}
