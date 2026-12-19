import { useState } from 'react';
import { CanvasTool, ColorField, FONT_STACKS, TextField } from '../../components/socialtool';
import { ModeTabs } from '../../components/calc';

export default function BusinessCardMaker(){
 const [name,setName]=useState('Kazi Abir');
 const [role,setRole]=useState('Founder & Developer');
 const [company,setCompany]=useState('Mika Tools');
 const [phone,setPhone]=useState('+880 1XXX-XXXXXX');
 const [email,setEmail]=useState('hello@example.com');
 const [website,setWebsite]=useState('kaziabirdev.github.io/Mika-Tools');
 const [layout,setLayout]=useState<'left'|'center'|'dark'>('left');
 const [accent,setAccent]=useState('#7c3aed');
 const draw=(ctx:CanvasRenderingContext2D,w:number,h:number)=>{
  const dark=layout==='dark';
  ctx.fillStyle=dark?'#111827':'#ffffff';ctx.fillRect(0,0,w,h);
  ctx.fillStyle=accent;
  if(layout==='center')ctx.fillRect(0,0,w,22);else ctx.fillRect(0,0,26,h);
  const fg=dark?'#f9fafb':'#111827';const muted=dark?'#d1d5db':'#4b5563';
  ctx.textAlign=layout==='center'?'center':'left';
  const x=layout==='center'?w/2:90;
  ctx.fillStyle=fg;ctx.font=`800 76px ${FONT_STACKS.sans}`;ctx.fillText(name,x,170);
  ctx.fillStyle=accent;ctx.font=`700 42px ${FONT_STACKS.sans}`;ctx.fillText(role,x,240);
  ctx.fillStyle=muted;ctx.font=`600 40px ${FONT_STACKS.sans}`;ctx.fillText(company,x,310);
  ctx.font=`400 38px ${FONT_STACKS.sans}`;
  ctx.fillText(phone,x,440);ctx.fillText(email,x,500);
  ctx.font=`400 34px ${FONT_STACKS.sans}`;ctx.fillText(website,x,555);
  // initial mark
  if(layout!=='center'){ctx.beginPath();ctx.arc(w-150,150,74,0,Math.PI*2);ctx.fillStyle=accent;ctx.fill();
   ctx.fillStyle='#ffffff';ctx.textAlign='center';ctx.font=`800 72px ${FONT_STACKS.sans}`;
   ctx.fillText((name.trim()[0]||'M').toUpperCase(),w-150,176);}
 };
 return <CanvasTool width={1050} height={600} filename="business-card.png" draw={draw}
  deps={[name,role,company,phone,email,website,layout,accent]} note="Standard 3.5×2 in card at 300 dpi (1050×600), front side. Add bleed with your printer if required."
  controls={<>
   <ModeTabs value={layout} onChange={setLayout} options={[{value:'left',label:'Left + mark'},{value:'center',label:'Centered'},{value:'dark',label:'Dark'}]}/>
   <TextField label="Your name" value={name} onChange={setName}/>
   <TextField label="Role / title" value={role} onChange={setRole}/>
   <TextField label="Company" value={company} onChange={setCompany}/>
   <TextField label="Phone" value={phone} onChange={setPhone}/>
   <TextField label="Email" value={email} onChange={setEmail}/>
   <TextField label="Website" value={website} onChange={setWebsite}/>
   <ColorField label="Accent color" value={accent} onChange={setAccent}/>
  </>}/>;
}
