import { useState } from 'react';
import { AreaField, CanvasTool, ColorField, drawCover, fillGradient, FONT_STACKS, GradientPicker, GRADIENTS, ImageField, RangeField, TextField, useBgImage, wrapLines, type Gradient } from '../../components/socialtool';
import { ModeTabs } from '../../components/calc';

export default function StoryMaker(){
 const [headline,setHeadline]=useState('New tools are live');
 const [caption,setCaption]=useState('Tap the link to try them — free and private');
 const [handle,setHandle]=useState('@mika.tools');
 const [align,setAlign]=useState<'center'|'left'>('center');
 const [gradient,setGradient]=useState<Gradient>(GRADIENTS[1]);
 const [textColor,setTextColor]=useState('#ffffff');const [size,setSize]=useState(110);const [overlay,setOverlay]=useState(30);
 const bg=useBgImage();
 const draw=(ctx:CanvasRenderingContext2D,w:number,h:number)=>{
  if(bg.img)drawCover(ctx,bg.img,w,h,overlay/100);else fillGradient(ctx,w,h,gradient);
  // safe-zone guides are NOT drawn into export; text kept away from top/bottom UI areas
  ctx.fillStyle=textColor;ctx.shadowColor='rgba(0,0,0,.4)';ctx.shadowBlur=18;ctx.shadowOffsetY=4;
  ctx.textAlign=align;const x=align==='center'?w/2:90;
  ctx.font=`800 ${size}px ${FONT_STACKS.sans}`;
  const lines=wrapLines(ctx,headline,w-180).slice(0,6);const bh=lines.length*size*1.15;
  lines.forEach((l,i)=>ctx.fillText(l,x,h/2-bh/2+size+i*size*1.15));
  ctx.font=`500 46px ${FONT_STACKS.sans}`;
  wrapLines(ctx,caption,w-200).slice(0,3).forEach((l,i)=>ctx.fillText(l,x,h/2+bh/2+100+i*60));
  ctx.font=`700 44px ${FONT_STACKS.sans}`;ctx.textAlign='center';
  ctx.fillText(handle,w/2,h-300);
 };
 return <CanvasTool width={1080} height={1920} filename="story-9-16.png" draw={draw}
  deps={[headline,caption,handle,align,gradient,textColor,size,overlay,bg.img]} note="Full-screen 9:16 story size 1080×1920; text avoids top/bottom app UI zones."
  controls={<>
   <ModeTabs value={align} onChange={setAlign} options={[{value:'center',label:'Centered'},{value:'left',label:'Left aligned'}]}/>
   <AreaField label="Story headline" value={headline} onChange={setHeadline} rows={3}/>
   <AreaField label="Caption" value={caption} onChange={setCaption} rows={2}/>
   <TextField label="Handle" value={handle} onChange={setHandle}/>
   <GradientPicker value={gradient} onChange={setGradient}/>
   <ImageField label="Background photo (optional)" name={bg.name} onFile={bg.load} onClear={bg.clear}/>
   {bg.img&&<RangeField label="Dark overlay" value={overlay} onChange={setOverlay} min={0} max={85} suffix="%"/>}
   <RangeField label="Headline size" value={size} onChange={setSize} min={60} max={180} suffix="px"/>
   <ColorField label="Text color" value={textColor} onChange={setTextColor}/>
  </>}/>;
}
