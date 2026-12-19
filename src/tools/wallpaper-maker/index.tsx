import { useState } from 'react';
import { AreaField, CanvasTool, ColorField, drawCover, fillGradient, FONT_STACKS, GradientPicker, GRADIENTS, ImageField, RangeField, useBgImage, wrapLines, type Gradient } from '../../components/socialtool';
import { ModeTabs } from '../../components/calc';

export default function WallpaperMaker(){
 const [text,setText]=useState('Stay focused.');
 const [sub,setSub]=useState('One task at a time, finished 100%.');
 const [pos,setPos]=useState<'top'|'center'|'bottom'>('center');
 const [gradient,setGradient]=useState<Gradient>(GRADIENTS[4]);
 const [textColor,setTextColor]=useState('#ffffff');const [size,setSize]=useState(120);const [overlay,setOverlay]=useState(25);
 const bg=useBgImage();
 const draw=(ctx:CanvasRenderingContext2D,w:number,h:number)=>{
  if(bg.img)drawCover(ctx,bg.img,w,h,overlay/100);else fillGradient(ctx,w,h,gradient);
  ctx.fillStyle=textColor;ctx.textAlign='center';ctx.shadowColor='rgba(0,0,0,.45)';ctx.shadowBlur=20;ctx.shadowOffsetY=4;
  ctx.font=`800 ${size}px ${FONT_STACKS.sans}`;
  const lines=wrapLines(ctx,text,w-180).slice(0,5);const bh=lines.length*size*1.15;
  const top=pos==='top'?520:pos==='center'?h/2-bh/2:h-bh-640;
  lines.forEach((l,i)=>ctx.fillText(l,w/2,top+size+i*size*1.15));
  ctx.font=`500 50px ${FONT_STACKS.sans}`;
  wrapLines(ctx,sub,w-220).slice(0,3).forEach((l,i)=>ctx.fillText(l,w/2,top+bh+110+i*66));
 };
 return <CanvasTool width={1170} height={2532} filename="phone-wallpaper.png" draw={draw}
  deps={[text,sub,pos,gradient,textColor,size,overlay,bg.img]} note="Phone wallpaper 1170×2532 (19.5:9). Text avoids the clock area in Top mode offset."
  controls={<>
   <ModeTabs value={pos} onChange={setPos} options={[{value:'top',label:'Upper'},{value:'center',label:'Centered'},{value:'bottom',label:'Lower'}]}/>
   <AreaField label="Wallpaper text" value={text} onChange={setText} rows={2}/>
   <AreaField label="Sub-text" value={sub} onChange={setSub} rows={2}/>
   <GradientPicker value={gradient} onChange={setGradient}/>
   <ImageField label="Background photo (optional)" name={bg.name} onFile={bg.load} onClear={bg.clear}/>
   {bg.img&&<RangeField label="Dark overlay" value={overlay} onChange={setOverlay} min={0} max={85} suffix="%"/>}
   <RangeField label="Text size" value={size} onChange={setSize} min={64} max={220} suffix="px"/>
   <ColorField label="Text color" value={textColor} onChange={setTextColor}/>
  </>}/>;
}
