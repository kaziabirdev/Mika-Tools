import { useState } from 'react';
import { PixelTool, Slider, makeCanvas } from '../../components/imagetool';
export default function ImageTiltShiftEffect(){
 const [focus,setFocus]=useState(50);const [band,setBand]=useState(30);const [blur,setBlur]=useState(10);
 return <PixelTool suffix="tilt-shift" note="Miniature effect: a sharp horizontal focus band with blurred areas above and below. Works best on photos taken from above."
  draw={(canvas,img)=>{
   const w=img.naturalWidth,h=img.naturalHeight;
   canvas.width=w;canvas.height=h;const ctx=canvas.getContext('2d')!;
   ctx.filter=`blur(${blur}px)`;ctx.drawImage(img,-blur*2,-blur*2,w+blur*4,h+blur*4);ctx.filter='none';
   const [sharp,sctx]=makeCanvas(w,h);sctx.drawImage(img,0,0);
   const cy=h*focus/100,bh=h*band/100;
   const grad=sctx.createLinearGradient(0,cy-bh,0,cy+bh);
   grad.addColorStop(0,'rgba(0,0,0,0)');grad.addColorStop(0.35,'rgba(0,0,0,1)');
   grad.addColorStop(0.65,'rgba(0,0,0,1)');grad.addColorStop(1,'rgba(0,0,0,0)');
   sctx.globalCompositeOperation='destination-in';sctx.fillStyle=grad;sctx.fillRect(0,0,w,h);
   ctx.drawImage(sharp,0,0);
  }}>
  <div className="flex flex-wrap gap-6">
   <Slider id="ts-focus" label="Focus position" value={focus} min={5} max={95} unit="%" onChange={setFocus}/>
   <Slider id="ts-band" label="Focus band height" value={band} min={5} max={80} unit="%" onChange={setBand}/>
   <Slider id="ts-blur" label="Blur amount" value={blur} min={1} max={30} unit="px" onChange={setBlur}/>
  </div>
 </PixelTool>;
}
