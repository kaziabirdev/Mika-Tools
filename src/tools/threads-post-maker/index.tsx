import { useState } from 'react';
import { AreaField, CanvasTool, FONT_STACKS, TextField, wrapLines } from '../../components/socialtool';

export default function ThreadsPostMaker(){
 const [name,setName]=useState('Mika Tools');const [handle,setHandle]=useState('mika.tools');
 const [text,setText]=useState('We just shipped 20 new browser tools. No uploads, no sign-up — everything runs on your device.');
 const [likes,setLikes]=useState('1,248');const [replies,setReplies]=useState('86');
 const [dark,setDark]=useState(false);
 const draw=(ctx:CanvasRenderingContext2D,w:number,h:number)=>{
  ctx.fillStyle=dark?'#101010':'#ffffff';ctx.fillRect(0,0,w,h);
  const ink=dark?'#f5f5f5':'#111111',muted=dark?'#a3a3a3':'#737373';
  ctx.fillStyle=gradientFill(ctx);ctx.beginPath();ctx.arc(130,150,56,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#ffffff';ctx.font=`800 56px ${FONT_STACKS.sans}`;ctx.textAlign='center';
  ctx.fillText((name[0]||'M').toUpperCase(),130,170);
  ctx.textAlign='left';ctx.fillStyle=ink;ctx.font=`700 46px ${FONT_STACKS.sans}`;
  ctx.fillText(name,220,140);
  ctx.fillStyle=muted;ctx.font=`400 42px ${FONT_STACKS.sans}`;
  ctx.fillText('@'+handle.replace(/^@/,''),220,196);
  ctx.fillStyle=ink;ctx.font=`400 54px ${FONT_STACKS.sans}`;
  const lines=wrapLines(ctx,text,w-180).slice(0,9);
  lines.forEach((l,i)=>ctx.fillText(l,90,320+i*76));
  const y=320+lines.length*76+70;
  ctx.fillStyle=muted;ctx.font=`400 42px ${FONT_STACKS.sans}`;
  ctx.fillText(`♥ ${likes}    💬 ${replies}    ↻ Repost    ➤ Share`,90,y);
  ctx.font=`400 36px ${FONT_STACKS.sans}`;ctx.fillText('Made with Mika Tools',90,h-70);
 };
 const gradientFill=(ctx:CanvasRenderingContext2D)=>{const g=ctx.createLinearGradient(70,90,190,210);
  g.addColorStop(0,'#ff0080');g.addColorStop(1,'#7928ca');return g;};
 return <CanvasTool width={1080} height={1080} filename="threads-post.png" draw={draw}
  deps={[name,handle,text,likes,replies,dark]}
  note="A Threads-style post card (mockup for sharing, not affiliated with Meta)."
  controls={<>
   <TextField label="Display name" value={name} onChange={setName}/>
   <TextField label="Handle" value={handle} onChange={setHandle}/>
   <AreaField label="Post text" value={text} onChange={setText} rows={4}/>
   <div className="grid grid-cols-2 gap-4">
    <TextField label="Likes" value={likes} onChange={setLikes}/>
    <TextField label="Replies" value={replies} onChange={setReplies}/>
   </div>
   <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={dark}
    onChange={e=>setDark(e.target.checked)}/> Dark card</label>
  </>}/>;
}
