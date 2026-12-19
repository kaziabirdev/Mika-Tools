import { useState } from 'react';
import { CanvasTool, ColorField, drawCover, fillGradient, FONT_STACKS, GradientPicker, GRADIENTS, ImageField, RangeField, roundRect, TextField, useBgImage, wrapLines, type Gradient } from '../../components/socialtool';


export default function TwitchBannerMaker(){
 const [name,setName]=useState('MikaPlays');
 const [tagline,setTagline]=useState('Live every evening · Browser tools & chill');
 const [gradient,setGradient]=useState<Gradient>(GRADIENTS[4]);
 const [textColor,setTextColor]=useState('#ffffff');const [size,setSize]=useState(80);const [overlay,setOverlay]=useState(35);
 const [badge,setBadge]=useState('LIVE');
 const bg=useBgImage();
 const draw=(ctx:CanvasRenderingContext2D,w:number,h:number)=>{
  if(bg.img)drawCover(ctx,bg.img,w,h,overlay/100);else fillGradient(ctx,w,h,gradient);
  ctx.fillStyle=textColor;ctx.shadowColor='rgba(0,0,0,.45)';ctx.shadowBlur=16;ctx.shadowOffsetY=4;
  ctx.textAlign='center';ctx.font=`800 ${size}px ${FONT_STACKS.sans}`;
  const lines=wrapLines(ctx,name,w-160).slice(0,2);
  lines.forEach((l,i)=>ctx.fillText(l,w/2,h/2-(lines.length-1)*size*0.6+i*size*1.15));
  ctx.font=`500 ${Math.round(size*0.42)}px ${FONT_STACKS.sans}`;
  ctx.fillText(tagline,w/2,h/2+(lines.length-1)*size*0.6+size*0.95);
  ctx.shadowBlur=0;ctx.shadowOffsetY=0;
  if(badge){ctx.font=`800 34px ${FONT_STACKS.sans}`;const tw=ctx.measureText(badge).width;
  roundRect(ctx,w/2-tw/2-28,36,tw+56,58,29);ctx.fillStyle='#e91916';ctx.fill();
  ctx.fillStyle='#ffffff';ctx.fillText(badge,w/2,76);}
 };
 return <CanvasTool width={1200} height={480} filename="twitch-banner.png" draw={draw}
  deps={[name,tagline,gradient,textColor,size,overlay,bg.img,badge]} note="Twitch profile banner size 1200×480. Keep key text centred — edges crop on some screens."
  controls={<>
   <TextField label="Name" value={name} onChange={setName}/>
   <TextField label="Tagline" value={tagline} onChange={setTagline}/>
   <TextField label="Badge text (blank to hide)" value={badge} onChange={setBadge}/>
   <GradientPicker value={gradient} onChange={setGradient}/>
   <ImageField label="Background photo (optional)" name={bg.name} onFile={bg.load} onClear={bg.clear}/>
   {bg.img&&<RangeField label="Dark overlay" value={overlay} onChange={setOverlay} min={0} max={85} suffix="%"/>}
   <RangeField label="Name size" value={size} onChange={setSize} min={40} max={170} suffix="px"/>
   <ColorField label="Text color" value={textColor} onChange={setTextColor}/>
  </>}/>;
}
