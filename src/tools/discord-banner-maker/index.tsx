import { useState } from 'react';
import { CanvasTool, ColorField, drawCover, fillGradient, FONT_STACKS, GradientPicker, GRADIENTS, ImageField, RangeField, TextField, useBgImage, wrapLines, type Gradient } from '../../components/socialtool';


export default function DiscordBannerMaker(){
 const [name,setName]=useState('Mika Tools Community');
 const [tagline,setTagline]=useState('Build, share and learn together');
 const [gradient,setGradient]=useState<Gradient>(GRADIENTS[4]);
 const [textColor,setTextColor]=useState('#ffffff');const [size,setSize]=useState(90);const [overlay,setOverlay]=useState(35);
 const [members,setMembers]=useState('12,400 members');
 const bg=useBgImage();
 const draw=(ctx:CanvasRenderingContext2D,w:number,h:number)=>{
  if(bg.img)drawCover(ctx,bg.img,w,h,overlay/100);else fillGradient(ctx,w,h,gradient);
  ctx.fillStyle=textColor;ctx.shadowColor='rgba(0,0,0,.45)';ctx.shadowBlur=16;ctx.shadowOffsetY=4;
  ctx.textAlign='center';ctx.font=`800 ${size}px ${FONT_STACKS.sans}`;
  const lines=wrapLines(ctx,name,w-160).slice(0,2);
  lines.forEach((l,i)=>ctx.fillText(l,w/2,h/2-(lines.length-1)*size*0.6+i*size*1.15));
  ctx.font=`500 ${Math.round(size*0.42)}px ${FONT_STACKS.sans}`;
  ctx.fillText(tagline,w/2,h/2+(lines.length-1)*size*0.6+size*0.95);
  ctx.font=`600 32px ${FONT_STACKS.sans}`;ctx.fillText(members,w/2,h-44);
 };
 return <CanvasTool width={960} height={540} filename="discord-banner.png" draw={draw}
  deps={[name,tagline,gradient,textColor,size,overlay,bg.img,members]} note="Discord server banner size 960×540 (16:9)."
  controls={<>
   <TextField label="Name" value={name} onChange={setName}/>
   <TextField label="Tagline" value={tagline} onChange={setTagline}/>
   <TextField label="Member line" value={members} onChange={setMembers}/>
   <GradientPicker value={gradient} onChange={setGradient}/>
   <ImageField label="Background photo (optional)" name={bg.name} onFile={bg.load} onClear={bg.clear}/>
   {bg.img&&<RangeField label="Dark overlay" value={overlay} onChange={setOverlay} min={0} max={85} suffix="%"/>}
   <RangeField label="Name size" value={size} onChange={setSize} min={40} max={170} suffix="px"/>
   <ColorField label="Text color" value={textColor} onChange={setTextColor}/>
  </>}/>;
}
