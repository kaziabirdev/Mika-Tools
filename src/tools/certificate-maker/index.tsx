import { useState } from 'react';
import { CanvasTool, ColorField, FONT_STACKS, TextField, wrapLines } from '../../components/socialtool';
import { ModeTabs } from '../../components/calc';

export default function CertificateMaker(){
 const [name,setName]=useState('Kazi Abir');
 const [course,setCourse]=useState('Advanced Browser Tools Mastery');
 const [date,setDate]=useState('19 December 2026');
 const [issuer,setIssuer]=useState('Mika Tools Academy');
 const [style,setStyle]=useState<'classic'|'modern'|'gold'>('classic');
 const [accent,setAccent]=useState('#7c3aed');const [paper,setPaper]=useState('#fffdf5');
 const draw=(ctx:CanvasRenderingContext2D,w:number,h:number)=>{
  ctx.fillStyle=paper;ctx.fillRect(0,0,w,h);
  const gold='#b8860b';
  if(style==='classic'){ctx.strokeStyle=accent;ctx.lineWidth=10;ctx.strokeRect(48,48,w-96,h-96);ctx.lineWidth=2;ctx.strokeRect(78,78,w-156,h-156);}
  else if(style==='gold'){ctx.strokeStyle=gold;ctx.lineWidth=16;ctx.strokeRect(40,40,w-80,h-80);ctx.strokeStyle=accent;ctx.lineWidth=3;ctx.strokeRect(84,84,w-168,h-168);}
  else{ctx.fillStyle=accent;ctx.fillRect(0,0,w,26);ctx.fillRect(0,h-26,w,26);}
  ctx.textAlign='center';ctx.fillStyle=accent;
  ctx.font=`700 54px ${FONT_STACKS.sans}`;ctx.fillText('CERTIFICATE OF ACHIEVEMENT',w/2,230);
  ctx.fillStyle='#44403c';ctx.font=`italic 40px ${FONT_STACKS.serif}`;
  ctx.fillText('This certificate is proudly presented to',w/2,340);
  ctx.fillStyle='#1c1917';ctx.font=`700 104px ${FONT_STACKS.serif}`;
  ctx.fillText(name||'Recipient Name',w/2,490);
  ctx.strokeStyle=accent;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(w/2-420,540);ctx.lineTo(w/2+420,540);ctx.stroke();
  ctx.fillStyle='#44403c';ctx.font=`400 42px ${FONT_STACKS.sans}`;
  ctx.fillText('for successfully completing',w/2,630);
  ctx.fillStyle='#1c1917';ctx.font=`700 58px ${FONT_STACKS.sans}`;
  wrapLines(ctx,course,w-360).slice(0,2).forEach((l,i)=>ctx.fillText(l,w/2,720+i*70));
  ctx.font=`400 38px ${FONT_STACKS.sans}`;ctx.fillStyle='#44403c';
  ctx.textAlign='left';ctx.fillText(date,200,h-190);
  ctx.textAlign='right';ctx.fillText(issuer,w-200,h-190);
  ctx.strokeStyle='#a8a29e';ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(200,h-230);ctx.lineTo(560,h-230);ctx.stroke();
  ctx.beginPath();ctx.moveTo(w-560,h-230);ctx.lineTo(w-200,h-230);ctx.stroke();
  ctx.font=`400 30px ${FONT_STACKS.sans}`;ctx.fillStyle='#78716c';
  ctx.textAlign='left';ctx.fillText('Date',200,h-140);
  ctx.textAlign='right';ctx.fillText('Issued by',w-200,h-140);
  // seal
  ctx.beginPath();ctx.arc(w/2,h-210,74,0,Math.PI*2);ctx.fillStyle=style==='gold'?gold:accent;ctx.fill();
  ctx.beginPath();ctx.arc(w/2,h-210,56,0,Math.PI*2);ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=3;ctx.stroke();
  ctx.fillStyle='#ffffff';ctx.textAlign='center';ctx.font=`800 44px ${FONT_STACKS.sans}`;ctx.fillText('★',w/2,h-194);
 };
 return <CanvasTool width={1754} height={1240} filename="certificate.png" draw={draw}
  deps={[name,course,date,issuer,style,accent,paper]} note="A4 landscape ratio (1754×1240 ≈ 150 dpi). Print at A4/Letter landscape, fit to page."
  controls={<>
   <ModeTabs value={style} onChange={setStyle} options={[{value:'classic',label:'Classic border'},{value:'gold',label:'Gold border'},{value:'modern',label:'Modern bars'}]}/>
   <TextField label="Recipient name" value={name} onChange={setName}/>
   <TextField label="Course / achievement" value={course} onChange={setCourse}/>
   <TextField label="Date" value={date} onChange={setDate}/>
   <TextField label="Issuer" value={issuer} onChange={setIssuer}/>
   <ColorField label="Accent color" value={accent} onChange={setAccent}/>
   <ColorField label="Paper color" value={paper} onChange={setPaper}/>
  </>}/>;
}
