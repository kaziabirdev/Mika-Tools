import { useState } from 'react';
import { CanvasTool, FONT_STACKS, ImageField, RangeField, TextField, drawCover, roundRect, useBgImage } from '../../components/socialtool';

export default function BeforeAfterImageMaker(){
 const [beforeLabel,setBeforeLabel]=useState('BEFORE');const [afterLabel,setAfterLabel]=useState('AFTER');
 const [split,setSplit]=useState(50);
 const before=useBgImage(),after=useBgImage();
 const draw=(ctx:CanvasRenderingContext2D,w:number,h:number)=>{
  const x=w*split/100;
  ctx.save();ctx.beginPath();ctx.rect(0,0,x,h);ctx.clip();
  if(before.img)drawCover(ctx,before.img,w,h);else{ctx.fillStyle='#525252';ctx.fillRect(0,0,w,h);}
  ctx.restore();
  ctx.save();ctx.beginPath();ctx.rect(x,0,w-x,h);ctx.clip();
  if(after.img)drawCover(ctx,after.img,w,h);else{ctx.fillStyle='#0ea5e9';ctx.fillRect(0,0,w,h);}
  ctx.restore();
  ctx.fillStyle='#ffffff';ctx.fillRect(x-3,0,6,h);
  ctx.beginPath();ctx.arc(x,h/2,44,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#111111';ctx.font=`800 44px ${FONT_STACKS.sans}`;ctx.textAlign='center';
  ctx.fillText('⇔',x,h/2+16);
  const label=(text:string,cx:number)=>{ctx.font=`800 52px ${FONT_STACKS.sans}`;
   const tw=ctx.measureText(text).width+56;
   ctx.fillStyle='rgba(0,0,0,0.62)';roundRect(ctx,cx-tw/2,44,tw,84,42);ctx.fill();
   ctx.fillStyle='#ffffff';ctx.fillText(text,cx,102);};
  label(beforeLabel,Math.max(170,x/2));label(afterLabel,Math.min(w-170,x+(w-x)/2));
 };
 return <CanvasTool width={1600} height={1000} filename="before-after.png" draw={draw}
  deps={[beforeLabel,afterLabel,split,before.img,after.img]}
  note="Upload both images and move the divider — the export is a single comparison image with labels."
  controls={<>
   <ImageField label="Before image" name={before.name} onFile={before.load} onClear={before.clear}/>
   <ImageField label="After image" name={after.name} onFile={after.load} onClear={after.clear}/>
   <div className="grid grid-cols-2 gap-4">
    <TextField label="Before label" value={beforeLabel} onChange={setBeforeLabel}/>
    <TextField label="After label" value={afterLabel} onChange={setAfterLabel}/>
   </div>
   <RangeField label="Divider position" value={split} onChange={setSplit} min={10} max={90} suffix="%"/>
  </>}/>;
}
