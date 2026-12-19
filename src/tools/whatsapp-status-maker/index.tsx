import { useState } from 'react';
import { AreaField, CanvasTool, ColorField, FONT_STACKS, GradientPicker, GRADIENTS, ImageField, RangeField, TextField, drawCover, fillGradient, useBgImage, wrapLines, type Gradient } from '../../components/socialtool';

export default function WhatsappStatusMaker(){
 const [text,setText]=useState('Good morning!\nNew tools are live');
 const [caption,setCaption]=useState('Free, private, no uploads');
 const [gradient,setGradient]=useState<Gradient>(GRADIENTS[2]);
 const [textColor,setTextColor]=useState('#ffffff');const [size,setSize]=useState(120);
 const bg=useBgImage();
 const draw=(ctx:CanvasRenderingContext2D,w:number,h:number)=>{
  if(bg.img)drawCover(ctx,bg.img,w,h,0.35);else fillGradient(ctx,w,h,gradient);
  ctx.fillStyle=textColor;ctx.textAlign='center';
  ctx.shadowColor='rgba(0,0,0,.45)';ctx.shadowBlur=20;ctx.shadowOffsetY=5;
  ctx.font=`800 ${size}px ${FONT_STACKS.sans}`;
  const lines=wrapLines(ctx,text,w-200).slice(0,8);
  const bh=lines.length*size*1.18;
  lines.forEach((l,i)=>ctx.fillText(l,w/2,h/2-bh/2+size+i*size*1.18));
  ctx.font=`500 54px ${FONT_STACKS.sans}`;
  wrapLines(ctx,caption,w-220).slice(0,3).forEach((l,i)=>ctx.fillText(l,w/2,h/2+bh/2+130+i*72));
 };
 return <CanvasTool width={1080} height={1920} filename="whatsapp-status.png" draw={draw}
  deps={[text,caption,gradient,textColor,size,bg.img]}
  note="1080×1920 (9:16), the WhatsApp Status size. Text is centred clear of the top/bottom app bars."
  controls={<>
   <AreaField label="Status text" value={text} onChange={setText} rows={4}/>
   <TextField label="Caption" value={caption} onChange={setCaption}/>
   <GradientPicker value={gradient} onChange={setGradient}/>
   <ImageField label="Background photo (optional)" name={bg.name} onFile={bg.load} onClear={bg.clear}/>
   <RangeField label="Text size" value={size} onChange={setSize} min={60} max={200} suffix="px"/>
   <ColorField label="Text colour" value={textColor} onChange={setTextColor}/>
  </>}/>;
}
