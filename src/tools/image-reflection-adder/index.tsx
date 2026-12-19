import { useState } from 'react';
import { PixelTool, Slider, makeCanvas } from '../../components/imagetool';
import { ColorField } from '../../components/socialtool';
export default function ImageReflectionAdder(){
 const [heightPct,setHeightPct]=useState(45);const [opacity,setOpacity]=useState(55);
 const [gap,setGap]=useState(6);const [bg,setBg]=useState('#ffffff');
 return <PixelTool suffix="reflection" note="Adds a flipped, fading mirror reflection below the image, like a glossy floor. The export is taller than the original."
  draw={(canvas,img)=>{
   const w=img.naturalWidth,h=img.naturalHeight,rh=Math.round(h*heightPct/100);
   canvas.width=w;canvas.height=h+gap+rh;
   const ctx=canvas.getContext('2d')!;
   ctx.fillStyle=bg;ctx.fillRect(0,0,w,canvas.height);
   ctx.drawImage(img,0,0);
   const [flip,fctx]=makeCanvas(w,rh);
   fctx.translate(0,rh);fctx.scale(1,-1);
   fctx.drawImage(img,0,h-rh,w,rh,0,0,w,rh);
   const grad=fctx.createLinearGradient(0,0,0,rh);
   grad.addColorStop(0,'rgba(0,0,0,0)');grad.addColorStop(1,'rgba(0,0,0,1)');
   fctx.globalCompositeOperation='destination-out';fctx.fillStyle=grad;fctx.fillRect(0,0,w,rh);
   ctx.globalAlpha=opacity/100;ctx.drawImage(flip,0,h+gap);ctx.globalAlpha=1;
  }}>
  <div className="flex flex-wrap gap-6">
   <Slider id="ref-h" label="Reflection height" value={heightPct} min={10} max={100} unit="%" onChange={setHeightPct}/>
   <Slider id="ref-o" label="Reflection opacity" value={opacity} min={5} max={100} unit="%" onChange={setOpacity}/>
   <Slider id="ref-gap" label="Gap" value={gap} min={0} max={60} unit="px" onChange={setGap}/>
  </div>
  <ColorField label="Background colour" value={bg} onChange={setBg}/>
 </PixelTool>;
}
