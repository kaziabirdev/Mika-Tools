import { useState } from 'react';
import { CanvasTool, ColorField, FONT_STACKS, TextField } from '../../components/socialtool';

export default function PriceTagMaker(){
 const [label,setLabel]=useState('SALE');const [price,setPrice]=useState('$49.99');
 const [was,setWas]=useState('$79.99');const [note,setNote]=useState('50% OFF today only');
 const [color,setColor]=useState('#e11d48');
 const draw=(ctx:CanvasRenderingContext2D,w:number,h:number)=>{
  ctx.fillStyle='#fafaf9';ctx.fillRect(0,0,w,h);
  ctx.save();ctx.translate(w/2,h/2);ctx.rotate(-0.06);
  ctx.fillStyle=color;
  ctx.beginPath();
  ctx.moveTo(-380,-190);ctx.lineTo(180,-190);ctx.lineTo(400,0);ctx.lineTo(180,190);ctx.lineTo(-380,190);
  ctx.closePath();ctx.fill();
  ctx.fillStyle='#fafaf9';ctx.beginPath();ctx.arc(300,0,34,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#a8a29e';ctx.lineWidth=8;
  ctx.beginPath();ctx.arc(300,0,34,0,Math.PI*2);ctx.stroke();
  ctx.beginPath();ctx.moveTo(300,-30);ctx.quadraticCurveTo(430,-220,330,-330);ctx.stroke();
  ctx.fillStyle='#ffffff';ctx.textAlign='center';
  ctx.font=`800 64px ${FONT_STACKS.sans}`;ctx.fillText(label,-90,-96);
  ctx.font=`900 150px ${FONT_STACKS.sans}`;ctx.fillText(price,-90,52);
  if(was){ctx.font=`500 54px ${FONT_STACKS.sans}`;ctx.fillStyle='rgba(255,255,255,0.85)';
   ctx.fillText(was,-90,132);
   const tw=ctx.measureText(was).width;
   ctx.strokeStyle='#ffffff';ctx.lineWidth=6;
   ctx.beginPath();ctx.moveTo(-90-tw/2,116);ctx.lineTo(-90+tw/2,116);ctx.stroke();}
  ctx.restore();
  ctx.fillStyle='#44403c';ctx.font=`600 48px ${FONT_STACKS.sans}`;ctx.textAlign='center';
  ctx.fillText(note,w/2,h-56);
 };
 return <CanvasTool width={1000} height={700} filename="price-tag.png" draw={draw}
  deps={[label,price,was,note,color]}
  note="Hang-tag style price label with optional crossed-out original price."
  controls={<>
   <TextField label="Tag label" value={label} onChange={setLabel}/>
   <div className="grid grid-cols-2 gap-4">
    <TextField label="Price" value={price} onChange={setPrice}/>
    <TextField label="Original price (optional)" value={was} onChange={setWas}/>
   </div>
   <TextField label="Note below tag" value={note} onChange={setNote}/>
   <ColorField label="Tag colour" value={color} onChange={setColor}/>
  </>}/>;
}
