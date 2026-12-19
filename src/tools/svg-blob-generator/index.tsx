import { useMemo, useRef, useState } from 'react';
import { CodeOutput, ColorField, SliderField } from '../../components/csstool';
import { CopyButton, DownloadButton, useToast } from '../../components/ui/primitives';
import { downloadBlob, downloadText } from '../../lib/utils';

function blobPath(seed:number,points:number,rough:number){
 let s=seed;const rnd=()=>{s=(s*1103515245+12345)%2147483648;return s/2147483648;};
 const pts=Array.from({length:points},(_,i)=>{const a=(i/points)*Math.PI*2;
  const r=150+(rnd()-0.5)*2*rough;return [200+r*Math.cos(a),200+r*Math.sin(a)] as const;});
 let d=`M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
 for(let i=0;i<points;i++){const p0=pts[(i-1+points)%points],p1=pts[i],p2=pts[(i+1)%points],p3=pts[(i+2)%points];
  const c1=[p1[0]+(p2[0]-p0[0])/6,p1[1]+(p2[1]-p0[1])/6];
  const c2=[p2[0]-(p3[0]-p1[0])/6,p2[1]-(p3[1]-p1[1])/6];
  d+=` C ${c1[0].toFixed(1)} ${c1[1].toFixed(1)}, ${c2[0].toFixed(1)} ${c2[1].toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;}
 return d+' Z';
}
export default function SvgBlob(){
 const [seed,setSeed]=useState(42);const [points,setPoints]=useState(7);const [rough,setRough]=useState(55);
 const [c1,setC1]=useState('#ff0080');const [c2,setC2]=useState('#7928ca');const [gradient,setGradient]=useState(true);
 const toast=useToast();const ref=useRef<HTMLCanvasElement>(null);
 const d=useMemo(()=>blobPath(seed,points,rough),[seed,points,rough]);
 const fill=gradient?'url(#blobGrad)':c1;
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">${gradient?`<defs><linearGradient id="blobGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>`:''}<path d="${d}" fill="${fill}"/></svg>`;
 const png=()=>{const c=ref.current;if(!c)return;const ctx=c.getContext('2d');if(!ctx)return;
  ctx.clearRect(0,0,1024,1024);ctx.save();ctx.scale(1024/400,1024/400);
  if(gradient){const g=ctx.createLinearGradient(0,0,400,400);g.addColorStop(0,c1);g.addColorStop(1,c2);ctx.fillStyle=g;}
  else ctx.fillStyle=c1;
  ctx.fill(new Path2D(d));ctx.restore();
  c.toBlob((b)=>{if(b){downloadBlob(b,'blob.png');toast('PNG downloaded (1024×1024)');}},'image/png');};
 return <div className="space-y-5">
  <div className="flex justify-center rounded-2xl border border-neutral-200 p-6 dark:border-neutral-800"
   dangerouslySetInnerHTML={{__html:svg.replace('<svg ','<svg width="320" height="320" role="img" aria-label="Blob preview" ')}}/>
  <canvas ref={ref} width={1024} height={1024} className="hidden"/>
  <div className="panel space-y-4">
   <div className="flex flex-wrap gap-2">
    <button type="button" className="btn-secondary" onClick={()=>setSeed(Math.floor(Math.random()*100000))}>Random blob</button>
    <DownloadButton onClick={()=>downloadText(svg,'blob.svg','image/svg+xml')} label="Download SVG"/>
    <DownloadButton onClick={png} label="Download PNG (1024×1024)"/>
    <CopyButton text={svg} label="Copy SVG code"/>
   </div>
   <div className="grid gap-4 sm:grid-cols-2">
    <SliderField label="Complexity (points)" value={points} min={4} max={14} onChange={setPoints}/>
    <SliderField label="Randomness" value={rough} min={10} max={110} onChange={setRough}/>
    <ColorField label="Color 1" value={c1} onChange={setC1}/>
    {gradient&&<ColorField label="Color 2" value={c2} onChange={setC2}/>}
   </div>
   <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={gradient} onChange={(e)=>setGradient(e.target.checked)}/> Gradient fill</label>
  </div>
  <CodeOutput css={svg} label="Copy SVG"/>
 </div>;
}
