import { useState } from 'react';
import { PixelTool, Slider, hexRgb, pixelsOf } from '../../components/imagetool';
import { ColorField } from '../../components/socialtool';
export default function ImageColorSwapper(){
 const [from,setFrom]=useState('#ff0080');const [to,setTo]=useState('#0070f3');const [tol,setTol]=useState(80);
 return <PixelTool suffix="color-swapped" note="Pixels within the tolerance distance of the source colour are blended toward the target colour (closer match = stronger swap), which keeps anti-aliased edges smooth."
  draw={(canvas,img)=>{
   const {ctx,imageData}=pixelsOf(canvas,img);const d=imageData.data;
   const [fr,fg,fb]=hexRgb(from),[tr,tg,tb]=hexRgb(to);
   for(let i=0;i<d.length;i+=4){
    const dist=Math.sqrt((d[i]-fr)**2+(d[i+1]-fg)**2+(d[i+2]-fb)**2);
    if(dist<tol){const k=1-dist/tol;
     d[i]=d[i]+(tr-d[i])*k;d[i+1]=d[i+1]+(tg-d[i+1])*k;d[i+2]=d[i+2]+(tb-d[i+2])*k;}
   }
   ctx.putImageData(imageData,0,0);
  }}>
  <div className="grid gap-4 sm:grid-cols-2">
   <ColorField label="Replace this colour" value={from} onChange={setFrom}/>
   <ColorField label="With this colour" value={to} onChange={setTo}/>
  </div>
  <Slider id="swap-tol" label="Tolerance" value={tol} min={1} max={300} onChange={setTol}/>
 </PixelTool>;
}
