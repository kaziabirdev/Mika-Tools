import { useState } from 'react';
import { AreaField, CanvasTool, ColorField, drawCover, fillGradient, FONT_STACKS, GradientPicker, GRADIENTS, ImageField, RangeField, roundRect, TextField, useBgImage, wrapLines, type Gradient } from '../../components/socialtool';
import { ModeTabs } from '../../components/calc';

export default function PinterestPinMaker(){
 const [headline,setHeadline]=useState('10 Browser Tools You Will Use Every Day');
 const [sub,setSub]=useState('Free, private and no sign-up — save this pin for later');
 const [site,setSite]=useState('mika.tools');
 const [template,setTemplate]=useState<'top'|'center'|'bottom'>('bottom');
 const [gradient,setGradient]=useState<Gradient>(GRADIENTS[0]);
 const [textColor,setTextColor]=useState('#ffffff'); const [size,setSize]=useState(92); const [overlay,setOverlay]=useState(35);
 const bg=useBgImage();
 const draw=(ctx:CanvasRenderingContext2D,w:number,h:number)=>{
  if(bg.img)drawCover(ctx,bg.img,w,h,overlay/100);else fillGradient(ctx,w,h,gradient);
  ctx.fillStyle=textColor;ctx.textAlign='center';ctx.shadowColor='rgba(0,0,0,.4)';ctx.shadowBlur=18;ctx.shadowOffsetY=4;
  ctx.font=`800 ${size}px ${FONT_STACKS.sans}`;
  const lines=wrapLines(ctx,headline,w-140).slice(0,6);const bh=lines.length*size*1.15;
  const top=template==='top'?150:template==='center'?h/2-bh/2:h-bh-430;
  lines.forEach((l,i)=>ctx.fillText(l,w/2,top+size+i*size*1.15));
  ctx.font=`500 42px ${FONT_STACKS.sans}`;
  wrapLines(ctx,sub,w-180).slice(0,3).forEach((l,i)=>ctx.fillText(l,w/2,top+bh+80+i*54));
  ctx.shadowBlur=0;ctx.shadowOffsetY=0;
  ctx.font=`700 40px ${FONT_STACKS.sans}`;const tw=ctx.measureText(site).width;
  roundRect(ctx,w/2-tw/2-36,h-150,tw+72,76,38);ctx.fillStyle='rgba(255,255,255,.94)';ctx.fill();
  ctx.fillStyle='#111827';ctx.fillText(site,w/2,h-100);
 };
 return <CanvasTool width={1000} height={1500} filename="pinterest-pin.png" draw={draw}
  deps={[headline,sub,site,template,gradient,textColor,size,overlay,bg.img]} note="Pinterest recommended 2:3 size, 1000×1500."
  controls={<>
   <ModeTabs value={template} onChange={setTemplate} options={[{value:'top',label:'Top text'},{value:'center',label:'Centered'},{value:'bottom',label:'Bottom text'}]}/>
   <AreaField label="Pin headline" value={headline} onChange={setHeadline} rows={3}/>
   <AreaField label="Supporting line" value={sub} onChange={setSub} rows={2}/>
   <TextField label="Website / brand" value={site} onChange={setSite}/>
   <GradientPicker value={gradient} onChange={setGradient}/>
   <ImageField label="Background photo (optional)" name={bg.name} onFile={bg.load} onClear={bg.clear}/>
   {bg.img&&<RangeField label="Dark overlay" value={overlay} onChange={setOverlay} min={0} max={85} suffix="%"/>}
   <RangeField label="Headline size" value={size} onChange={setSize} min={52} max={150} suffix="px"/>
   <ColorField label="Text color" value={textColor} onChange={setTextColor}/>
  </>}/>;
}
