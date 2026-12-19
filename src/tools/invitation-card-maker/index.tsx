import { useState } from 'react';
import { CanvasTool, ColorField, fillGradient, FONT_STACKS, GradientPicker, GRADIENTS, TextField, wrapLines, type Gradient } from '../../components/socialtool';
import { ModeTabs } from '../../components/calc';

export default function InvitationCardMaker(){
 const [title,setTitle]=useState("You're Invited!");
 const [host,setHost]=useState('Hosted by the Rahman Family');
 const [event,setEvent]=useState('Birthday Celebration');
 const [when,setWhen]=useState('Saturday, 27 December · 6:00 PM');
 const [venue,setVenue]=useState('Rose Garden Hall, Dhaka');
 const [rsvp,setRsvp]=useState('RSVP: +880 1XXX-XXXXXX');
 const [template,setTemplate]=useState<'party'|'wedding'|'minimal'>('party');
 const [gradient,setGradient]=useState<Gradient>(GRADIENTS[7]);
 const [textColor,setTextColor]=useState('#3b0764');
 const draw=(ctx:CanvasRenderingContext2D,w:number,h:number)=>{
  if(template==='minimal'){ctx.fillStyle='#ffffff';ctx.fillRect(0,0,w,h);ctx.strokeStyle=textColor;ctx.lineWidth=4;ctx.strokeRect(44,44,w-88,h-88);}
  else fillGradient(ctx,w,h,gradient);
  ctx.fillStyle=textColor;ctx.textAlign='center';
  ctx.font=`italic 600 64px ${FONT_STACKS.serif}`;
  wrapLines(ctx,title,w-200).slice(0,2).forEach((l,i)=>ctx.fillText(l,w/2,250+i*76));
  ctx.font=`700 84px ${FONT_STACKS.sans}`;
  wrapLines(ctx,event,w-180).slice(0,3).forEach((l,i)=>ctx.fillText(l,w/2,480+i*100));
  ctx.font=`500 46px ${FONT_STACKS.sans}`;
  ctx.fillText(host,w/2,830);
  ctx.font=`700 50px ${FONT_STACKS.sans}`;ctx.fillText(when,w/2,950);
  ctx.font=`500 46px ${FONT_STACKS.sans}`;ctx.fillText(venue,w/2,1030);
  ctx.font=`600 42px ${FONT_STACKS.sans}`;ctx.fillText(rsvp,w/2,1180);
  ctx.font=`400 64px ${FONT_STACKS.sans}`;
  ctx.fillText(template==='wedding'?'❦':template==='party'?'✦ ✦ ✦':'—',w/2,140);
 };
 return <CanvasTool width={1080} height={1350} filename="invitation-card.png" draw={draw}
  deps={[title,host,event,when,venue,rsvp,template,gradient,textColor]} note="Portrait 4:5 card (1080×1350) — good for sharing and printing."
  controls={<>
   <ModeTabs value={template} onChange={setTemplate} options={[{value:'party',label:'Party'},{value:'wedding',label:'Wedding'},{value:'minimal',label:'Minimal'}]}/>
   <TextField label="Title" value={title} onChange={setTitle}/>
   <TextField label="Event name" value={event} onChange={setEvent}/>
   <TextField label="Host line" value={host} onChange={setHost}/>
   <TextField label="Date & time" value={when} onChange={setWhen}/>
   <TextField label="Venue" value={venue} onChange={setVenue}/>
   <TextField label="RSVP line" value={rsvp} onChange={setRsvp}/>
   {template!=='minimal'&&<GradientPicker value={gradient} onChange={setGradient}/>}
   <ColorField label="Text color" value={textColor} onChange={setTextColor}/>
  </>}/>;
}
