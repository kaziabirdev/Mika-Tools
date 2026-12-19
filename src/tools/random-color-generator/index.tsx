import { useState } from 'react';
import { CodeOutput, Segmented } from '../../components/csstool';
import { CopyButton } from '../../components/ui/primitives';

function hslHex(h:number,s:number,l:number){
 const c=(1-Math.abs(2*l/100-1))*s/100;const x=c*(1-Math.abs(((h/60)%2)-1));const m=l/100-c/2;
 const [r,g,b]=h<60?[c,x,0]:h<120?[x,c,0]:h<180?[0,c,x]:h<240?[0,x,c]:h<300?[x,0,c]:[c,0,x];
 const to=(v:number)=>Math.round((v+m)*255).toString(16).padStart(2,'0');
 return `#${to(r)}${to(g)}${to(b)}`;
}
type Mode='random'|'analogous'|'complementary'|'triadic'|'monochrome';
function gen(mode:Mode,locked:(string|null)[]){
 const base=Math.floor(Math.random()*360);
 const hues=mode==='analogous'?[0,30,60,90,120].map(o=>(base+o)%360)
  :mode==='complementary'?[base,base,base+180,base+180,base+30].map(h=>h%360)
  :mode==='triadic'?[0,120,240,60,180].map(o=>(base+o)%360)
  :mode==='monochrome'?[base,base,base,base,base]
  :Array.from({length:5},()=>Math.floor(Math.random()*360));
 const lights=mode==='monochrome'?[22,38,52,66,80]:hues.map(()=>35+Math.floor(Math.random()*35));
 return hues.map((h,i)=>locked[i]??hslHex(h,55+Math.floor(Math.random()*35),lights[i]));
}
export default function RandomColor(){
 const [mode,setMode]=useState<Mode>('analogous');
 const [colors,setColors]=useState<string[]>(()=>gen('analogous',[null,null,null,null,null]));
 const [locks,setLocks]=useState<boolean[]>([false,false,false,false,false]);
 const regenerate=(m:Mode=mode)=>setColors(gen(m,colors.map((c,i)=>locks[i]?c:null)));
 const css=`:root {\n${colors.map((c,i)=>`  --color-${i+1}: ${c};`).join('\n')}\n}`;
 return <div className="space-y-5">
  <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
   {colors.map((c,i)=><div key={i} className="overflow-hidden rounded-2xl border border-neutral-200 dark:border-neutral-800">
     <div className="h-28" style={{background:c}} role="img" aria-label={`Color ${i+1} ${c}`}/>
     <div className="space-y-2 p-3">
      <p className="font-mono font-semibold uppercase">{c}</p>
      <div className="flex flex-wrap gap-1.5">
       <CopyButton text={c} label="Copy"/>
       <button type="button" className="chip" aria-pressed={locks[i]}
        onClick={()=>setLocks(locks.map((l,j)=>j===i?!l:l))}>{locks[i]?'Locked':'Lock'}</button>
      </div>
     </div>
   </div>)}
  </div>
  <div className="panel space-y-4">
   <Segmented label="Harmony mode" value={mode} onChange={(m)=>{setMode(m);regenerate(m);}} options={[
    {value:'random',label:'Random'},{value:'analogous',label:'Analogous'},{value:'complementary',label:'Complementary'},
    {value:'triadic',label:'Triadic'},{value:'monochrome',label:'Monochrome'}]}/>
   <button type="button" className="btn-primary" onClick={()=>regenerate()}>Generate new palette</button>
   <p className="text-sm opacity-70">Locked colors stay put when you regenerate. Click Copy on any swatch to copy its HEX.</p>
  </div>
  <CodeOutput css={css} label="Copy CSS variables"/>
 </div>;
}
