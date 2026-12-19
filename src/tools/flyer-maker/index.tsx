import { useState } from 'react';
import { AreaField, CanvasTool, ColorField, drawCover, fillGradient, FONT_STACKS, GradientPicker, GRADIENTS, ImageField, RangeField, roundRect, TextField, useBgImage, wrapLines, type Gradient } from '../../components/socialtool';


export default function FlyerMaker(){
 const [headline,setHeadline]=useState('Grand Opening Sale');
 const [sub,setSub]=useState('Up to 50% off everything — this weekend only!');
 const [details,setDetails]=useState('Free entry · Live demos · Gifts for the first 100 visitors');
 const [when,setWhen]=useState('27–28 December · 10 AM – 8 PM');
 const [venue,setVenue]=useState('Mika Tools Store, Dhaka');
 const [gradient,setGradient]=useState<Gradient>(GRADIENTS[3]);
 const [textColor,setTextColor]=useState('#ffffff');const [size,setSize]=useState(150);const [overlay,setOverlay]=useState(35);
 const bg=useBgImage();
 const draw=(ctx:CanvasRenderingContext2D,w:number,h:number)=>{
  if(bg.img)drawCover(ctx,bg.img,w,h,overlay/100);else fillGradient(ctx,w,h,gradient);
  ctx.fillStyle=textColor;ctx.textAlign='center';ctx.shadowColor='rgba(0,0,0,.4)';ctx.shadowBlur=18;ctx.shadowOffsetY=4;
  ctx.font=`800 ${size}px ${FONT_STACKS.sans}`;
  const lines=wrapLines(ctx,headline,w-160).slice(0,4);
  lines.forEach((l,i)=>ctx.fillText(l,w/2,260+size+i*size*1.12));
  const y=260+lines.length*size*1.12+90;
  ctx.font=`600 58px ${FONT_STACKS.sans}`;
  wrapLines(ctx,sub,w-200).slice(0,3).forEach((l,i)=>ctx.fillText(l,w/2,y+i*72));
  ctx.shadowBlur=0;ctx.shadowOffsetY=0;
  ctx.fillStyle='rgba(0,0,0,.5)';roundRect(ctx,90,h-560,w-180,400,36);ctx.fill();
  ctx.fillStyle='#ffffff';ctx.font=`500 48px ${FONT_STACKS.sans}`;
  wrapLines(ctx,details,w-300).slice(0,3).forEach((l,i)=>ctx.fillText(l,w/2,h-440+i*62));
  ctx.font=`800 56px ${FONT_STACKS.sans}`;ctx.fillText(when,w/2,h-250);
  ctx.font=`600 50px ${FONT_STACKS.sans}`;ctx.fillText(venue,w/2,h-170);
 };
 return <CanvasTool width={1240} height={1748} filename="flyer.png" draw={draw}
  deps={[headline,sub,details,when,venue,gradient,textColor,size,overlay,bg.img]} note="A5 portrait ratio at 150 dpi (1240×1748)."
  controls={<>
   <AreaField label="Flyer headline" value={headline} onChange={setHeadline} rows={2}/>
   <AreaField label="Sub-headline" value={sub} onChange={setSub} rows={2}/>
   <AreaField label="Details" value={details} onChange={setDetails} rows={2}/>
   <TextField label="Date & time" value={when} onChange={setWhen}/>
   <TextField label="Venue" value={venue} onChange={setVenue}/>
   <GradientPicker value={gradient} onChange={setGradient}/>
   <ImageField label="Background photo (optional)" name={bg.name} onFile={bg.load} onClear={bg.clear}/>
   {bg.img&&<RangeField label="Dark overlay" value={overlay} onChange={setOverlay} min={0} max={85} suffix="%"/>}
   <RangeField label="Headline size" value={size} onChange={setSize} min={80} max={230} suffix="px"/>
   <ColorField label="Text color" value={textColor} onChange={setTextColor}/>
  </>}/>;
}
