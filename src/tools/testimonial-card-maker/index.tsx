import { useState } from 'react';
import { AreaField, CanvasTool, FONT_STACKS, GradientPicker, GRADIENTS, RangeField, TextField, fillGradient, roundRect, wrapLines, type Gradient } from '../../components/socialtool';

export default function TestimonialCardMaker(){
 const [quote,setQuote]=useState('The fastest way to compress images and merge PDFs — and my files never leave my laptop.');
 const [name,setName]=useState('Sarah Ahmed');const [role,setRole]=useState('Product Designer, Dhaka');
 const [stars,setStars]=useState(5);const [gradient,setGradient]=useState<Gradient>(GRADIENTS[5]);
 const draw=(ctx:CanvasRenderingContext2D,w:number,h:number)=>{
  fillGradient(ctx,w,h,gradient);
  ctx.fillStyle='rgba(255,255,255,0.96)';roundRect(ctx,90,90,w-180,h-180,36);ctx.fill();
  ctx.fillStyle='#f59e0b';ctx.font=`64px ${FONT_STACKS.sans}`;ctx.textAlign='center';
  ctx.fillText('★★★★★'.slice(0,stars)+'☆☆☆☆☆'.slice(0,5-stars),w/2,230);
  ctx.fillStyle='#1c1917';ctx.font=`italic 500 54px ${FONT_STACKS.serif}`;
  const lines=wrapLines(ctx,'“'+quote+'”',w-340).slice(0,5);
  lines.forEach((l,i)=>ctx.fillText(l,w/2,340+i*74));
  const y=340+lines.length*74+60;
  const g=ctx.createLinearGradient(w/2-52,y-52,w/2+52,y+52);
  g.addColorStop(0,gradient.from);g.addColorStop(1,gradient.to);
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(w/2,y,52,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#ffffff';ctx.font=`800 52px ${FONT_STACKS.sans}`;
  ctx.fillText((name[0]||'S').toUpperCase(),w/2,y+19);
  ctx.fillStyle='#1c1917';ctx.font=`700 48px ${FONT_STACKS.sans}`;ctx.fillText(name,w/2,y+118);
  ctx.fillStyle='#78716c';ctx.font=`400 40px ${FONT_STACKS.sans}`;ctx.fillText(role,w/2,y+172);
 };
 return <CanvasTool width={1200} height={800} filename="testimonial-card.png" draw={draw}
  deps={[quote,name,role,stars,gradient]}
  note="Customer testimonial card with star rating, ready for your site or socials."
  controls={<>
   <AreaField label="Testimonial quote" value={quote} onChange={setQuote} rows={4}/>
   <TextField label="Customer name" value={name} onChange={setName}/>
   <TextField label="Role / company" value={role} onChange={setRole}/>
   <RangeField label="Star rating" value={stars} onChange={setStars} min={1} max={5} suffix=" ★"/>
   <GradientPicker value={gradient} onChange={setGradient}/>
  </>}/>;
}
