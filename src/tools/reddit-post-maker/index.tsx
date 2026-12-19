import { useState } from 'react';
import { AreaField, CanvasTool, FONT_STACKS, TextField, roundRect, wrapLines } from '../../components/socialtool';

export default function RedditPostMaker(){
 const [sub,setSub]=useState('r/webdev');const [user,setUser]=useState('u/kaziabirdev');
 const [title,setTitle]=useState('I built 475 free browser tools — everything runs locally, no uploads');
 const [body,setBody]=useState('Calculators, image tools, PDF tools and more. Feedback welcome!');
 const [votes,setVotes]=useState('2.4k');const [comments,setComments]=useState('318');
 const draw=(ctx:CanvasRenderingContext2D,w:number,h:number)=>{
  ctx.fillStyle='#dae0e6';ctx.fillRect(0,0,w,h);
  ctx.fillStyle='#ffffff';roundRect(ctx,60,60,w-120,h-120,28);ctx.fill();
  ctx.fillStyle='#ff4500';ctx.beginPath();ctx.arc(150,150,42,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#ffffff';ctx.font=`800 44px ${FONT_STACKS.sans}`;ctx.textAlign='center';
  ctx.fillText('r/',150,166);ctx.textAlign='left';
  ctx.fillStyle='#1a1a1b';ctx.font=`700 44px ${FONT_STACKS.sans}`;ctx.fillText(sub,220,142);
  ctx.fillStyle='#7c7c7c';ctx.font=`400 36px ${FONT_STACKS.sans}`;
  ctx.fillText(`Posted by ${user} · 3h ago`,220,192);
  ctx.fillStyle='#1a1a1b';ctx.font=`700 56px ${FONT_STACKS.sans}`;
  const tl=wrapLines(ctx,title,w-260).slice(0,4);
  tl.forEach((l,i)=>ctx.fillText(l,110,300+i*72));
  ctx.font=`400 44px ${FONT_STACKS.sans}`;ctx.fillStyle='#333333';
  const bl=wrapLines(ctx,body,w-260).slice(0,4);
  bl.forEach((l,i)=>ctx.fillText(l,110,320+tl.length*72+i*62));
  ctx.fillStyle='#7c7c7c';ctx.font=`600 40px ${FONT_STACKS.sans}`;
  ctx.fillText(`⬆ ${votes}  ⬇     💬 ${comments} Comments     ↗ Share     🔖 Save`,110,h-110);
 };
 return <CanvasTool width={1200} height={800} filename="reddit-post.png" draw={draw}
  deps={[sub,user,title,body,votes,comments]}
  note="A Reddit-style post card (mockup for sharing, not affiliated with Reddit)."
  controls={<>
   <div className="grid grid-cols-2 gap-4">
    <TextField label="Subreddit" value={sub} onChange={setSub}/>
    <TextField label="Username" value={user} onChange={setUser}/>
   </div>
   <AreaField label="Post title" value={title} onChange={setTitle} rows={2}/>
   <AreaField label="Post body" value={body} onChange={setBody} rows={3}/>
   <div className="grid grid-cols-2 gap-4">
    <TextField label="Upvotes" value={votes} onChange={setVotes}/>
    <TextField label="Comments" value={comments} onChange={setComments}/>
   </div>
  </>}/>;
}
