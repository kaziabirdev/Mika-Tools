import { useState } from 'react';
import { AreaField, CanvasTool, ColorField, FONT_STACKS, TextField } from '../../components/socialtool';

export default function ComparisonChartMaker(){
 const [title,setTitle]=useState('Mika Tools vs Others');
 const [rows,setRows]=useState('Feature | Mika Tools | Others\nPrice | Free | Paid plans\nUploads | Never | Required\nSign-up | No | Yes\nAds | None | Yes\nWorks offline | Yes | No');
 const [accent,setAccent]=useState('#7928ca');
 const draw=(ctx:CanvasRenderingContext2D,w:number,h:number)=>{
  ctx.fillStyle='#ffffff';ctx.fillRect(0,0,w,h);
  ctx.fillStyle='#111111';ctx.font=`800 68px ${FONT_STACKS.sans}`;ctx.textAlign='center';
  ctx.fillText(title,w/2,110);
  const data=rows.split('\n').map(r=>r.split('|').map(c=>c.trim())).filter(r=>r.length>1).slice(0,10);
  if(!data.length)return;
  const cols=Math.max(...data.map(r=>r.length));
  const x0=80,tw=w-160,colW=tw/cols,y0=170,rowH=Math.min(104,(h-y0-70)/data.length);
  data.forEach((row,ri)=>{
   const y=y0+ri*rowH;
   ctx.fillStyle=ri===0?accent:(ri%2?'#f5f5f4':'#ffffff');
   ctx.fillRect(x0,y,tw,rowH);
   row.forEach((cell,ci)=>{
    ctx.fillStyle=ri===0?'#ffffff':'#1c1917';
    ctx.font=`${ri===0||ci===0?'700':'400'} 40px ${FONT_STACKS.sans}`;
    ctx.textAlign=ci===0?'left':'center';
    ctx.fillText(cell,ci===0?x0+28:x0+colW*ci+colW/2,y+rowH/2+14,colW-36);
   });
  });
  ctx.strokeStyle='#e7e5e4';ctx.lineWidth=2;ctx.strokeRect(x0,y0,tw,rowH*data.length);
 };
 return <CanvasTool width={1400} height={900} filename="comparison-chart.png" draw={draw}
  deps={[title,rows,accent]}
  note="One row per line, cells separated by |. The first row is the header."
  controls={<>
   <TextField label="Chart title" value={title} onChange={setTitle}/>
   <AreaField label="Rows (cell | cell | cell)" value={rows} onChange={setRows} rows={8}/>
   <ColorField label="Header colour" value={accent} onChange={setAccent}/>
  </>}/>;
}
