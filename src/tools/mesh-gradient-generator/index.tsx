import { useRef, useState } from 'react';
import { CodeOutput, ColorField, SliderField } from '../../components/csstool';
import { DownloadButton, useToast } from '../../components/ui/primitives';
import { downloadBlob } from '../../lib/utils';

interface BlobC{color:string;x:number;y:number;size:number}
const rand=(a:number,b:number)=>Math.round(a+Math.random()*(b-a));
const PALETTES=[['#ff0080','#7928ca','#007cf0','#00dfd8'],['#f83600','#f9d423','#ff9a9e','#a18cd1'],['#11998e','#38ef7d','#007cf0','#7928ca']];
export default function MeshGradient(){
 const [base,setBase]=useState('#0f2027');
 const [blobs,setBlobs]=useState<BlobC[]>([
  {color:'#ff0080',x:20,y:25,size:55},{color:'#7928ca',x:80,y:20,size:50},
  {color:'#007cf0',x:75,y:80,size:55},{color:'#00dfd8',x:25,y:85,size:45}]);
 const toast=useToast();const ref=useRef<HTMLCanvasElement>(null);
 const cssBg=[...blobs.map(b=>`radial-gradient(at ${b.x}% ${b.y}%, ${b.color} 0px, transparent ${b.size}%)`),base].join(',\n    ');
 const css=`.mesh-gradient {\n  background:\n    ${cssBg};\n}`;
 const shuffle=()=>{const p=PALETTES[rand(0,PALETTES.length-1)];
  setBlobs(p.map(color=>({color,x:rand(5,95),y:rand(5,95),size:rand(40,70)})));};
 const download=()=>{const c=ref.current;if(!c)return;const ctx=c.getContext('2d');if(!ctx)return;
  ctx.fillStyle=base;ctx.fillRect(0,0,1920,1080);
  for(const b of blobs){const x=b.x/100*1920,y=b.y/100*1080,r=b.size/100*1200;
   const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,b.color);g.addColorStop(1,'transparent');
   ctx.fillStyle=g;ctx.fillRect(0,0,1920,1080);}
  c.toBlob((blob)=>{if(blob){downloadBlob(blob,'mesh-gradient.png');toast('PNG downloaded (1920×1080)');}},'image/png');};
 return <div className="space-y-5">
  <div className="h-64 rounded-2xl border border-neutral-200 dark:border-neutral-800" role="img" aria-label="Mesh gradient preview"
   style={{background:[...blobs.map(b=>`radial-gradient(at ${b.x}% ${b.y}%, ${b.color} 0px, transparent ${b.size}%)`),base].join(',')}}/>
  <canvas ref={ref} width={1920} height={1080} className="hidden"/>
  <div className="panel space-y-4">
   <div className="flex flex-wrap gap-2"><button type="button" className="btn-secondary" onClick={shuffle}>Randomize blobs</button>
   <DownloadButton onClick={download} label="Download PNG (1920×1080)"/></div>
   <ColorField label="Base color" value={base} onChange={setBase}/>
   <div className="grid gap-4 sm:grid-cols-2">
    {blobs.map((b,i)=><div key={i} className="space-y-2 rounded-xl border border-neutral-200 p-3 dark:border-neutral-800">
      <ColorField label={`Blob ${i+1} color`} value={b.color} onChange={(v)=>setBlobs(blobs.map((s,j)=>j===i?{...s,color:v}:s))}/>
      <SliderField label={`Blob ${i+1} X`} value={b.x} min={0} max={100} unit="%" onChange={(v)=>setBlobs(blobs.map((s,j)=>j===i?{...s,x:v}:s))}/>
      <SliderField label={`Blob ${i+1} Y`} value={b.y} min={0} max={100} unit="%" onChange={(v)=>setBlobs(blobs.map((s,j)=>j===i?{...s,y:v}:s))}/>
      <SliderField label={`Blob ${i+1} spread`} value={b.size} min={25} max={90} unit="%" onChange={(v)=>setBlobs(blobs.map((s,j)=>j===i?{...s,size:v}:s))}/>
    </div>)}
   </div>
  </div>
  <CodeOutput css={css}/>
 </div>;
}
