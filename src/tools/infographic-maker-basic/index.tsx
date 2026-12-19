import { useState } from 'react';
import { AreaField, CanvasTool, FONT_STACKS, GradientPicker, GRADIENTS, TextField, fillGradient, roundRect, wrapLines, type Gradient } from '../../components/socialtool';

export default function InfographicMakerBasic(){
 const [title,setTitle]=useState('Tools by category');
 const [subtitle,setSubtitle]=useState('Mika Tools — 475 free browser tools');
 const [stats,setStats]=useState('Calculators: 82\nImage tools: 64\nDeveloper: 71\nText tools: 58\nConverters: 49');
 const [gradient,setGradient]=useState<Gradient>(GRADIENTS[0]);
 const draw=(ctx:CanvasRenderingContext2D,w:number,h:number)=>{
  ctx.fillStyle='#ffffff';ctx.fillRect(0,0,w,h);
  fillGradient(ctx,w,300,gradient);
  ctx.fillStyle='#ffffff';ctx.textAlign='left';
  ctx.font=`800 76px ${FONT_STACKS.sans}`;
  wrapLines(ctx,title,w-160).slice(0,2).forEach((l,i)=>ctx.fillText(l,80,130+i*88));
  ctx.font=`500 42px ${FONT_STACKS.sans}`;ctx.fillText(subtitle,80,272,920);
  const items=stats.split('\n').map(l=>{const i=l.lastIndexOf(':');
   return i>0?{label:l.slice(0,i).trim(),value:parseFloat(l.slice(i+1))||0}:null;})
   .filter((x):x is {label:string;value:number}=>!!x).slice(0,8);
  const max=Math.max(1,...items.map(i=>i.value));
  const y0=400,rowH=Math.min(150,(h-y0-90)/Math.max(1,items.length));
  items.forEach((item,i)=>{
   const y=y0+i*rowH;
   ctx.fillStyle='#1c1917';ctx.font=`600 44px ${FONT_STACKS.sans}`;
   ctx.fillText(item.label,80,y+46,640);
   ctx.textAlign='right';ctx.font=`800 52px ${FONT_STACKS.sans}`;
   ctx.fillText(String(item.value),w-80,y+48);ctx.textAlign='left';
   ctx.fillStyle='#f5f5f4';roundRect(ctx,80,y+66,w-160,34,17);ctx.fill();
   const g=ctx.createLinearGradient(80,0,w-80,0);
   g.addColorStop(0,gradient.from);g.addColorStop(1,gradient.to);
   ctx.fillStyle=g;roundRect(ctx,80,y+66,Math.max(34,(w-160)*item.value/max),34,17);ctx.fill();
  });
  ctx.fillStyle='#78716c';ctx.font=`400 36px ${FONT_STACKS.sans}`;
  ctx.fillText('Made with Mika Tools',80,h-44);
 };
 return <CanvasTool width={1080} height={1350} filename="infographic.png" draw={draw}
  deps={[title,subtitle,stats,gradient]}
  note="Basic bar infographic: one stat per line as Label: value. Bars scale to the largest value."
  controls={<>
   <TextField label="Title" value={title} onChange={setTitle}/>
   <TextField label="Subtitle" value={subtitle} onChange={setSubtitle}/>
   <AreaField label="Stats (Label: value)" value={stats} onChange={setStats} rows={7}/>
   <GradientPicker value={gradient} onChange={setGradient}/>
  </>}/>;
}
