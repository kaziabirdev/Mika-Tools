import { useState } from 'react';
import { AreaField, CanvasTool, ColorField, FONT_STACKS, TextField } from '../../components/socialtool';

export default function MenuMaker(){
 const [name,setName]=useState('Mika Café');const [tagline,setTagline]=useState('Fresh · Local · Since 2020');
 const [items,setItems]=useState('Espresso | Double shot, rich crema | $3.50\nCappuccino | Steamed milk foam | $4.50\nAvocado Toast | Sourdough, chilli flakes | $8.00\nGrilled Sandwich | Cheese & tomato | $7.50\nFresh Orange Juice | Squeezed to order | $5.00\nChocolate Cake | Dark Belgian chocolate | $6.00');
 const [accent,setAccent]=useState('#92400e');
 const draw=(ctx:CanvasRenderingContext2D,w:number,h:number)=>{
  ctx.fillStyle='#fffbeb';ctx.fillRect(0,0,w,h);
  ctx.strokeStyle=accent;ctx.lineWidth=6;ctx.strokeRect(48,48,w-96,h-96);
  ctx.lineWidth=2;ctx.strokeRect(68,68,w-136,h-136);
  ctx.fillStyle=accent;ctx.textAlign='center';
  ctx.font=`800 110px ${FONT_STACKS.serif}`;ctx.fillText(name,w/2,230,1040);
  ctx.font=`italic 500 46px ${FONT_STACKS.serif}`;ctx.fillText(tagline,w/2,308,1040);
  ctx.fillRect(w/2-160,348,320,5);
  const rows=items.split('\n').map(l=>l.split('|').map(c=>c.trim())).filter(r=>r.length>=2).slice(0,12);
  const y0=470,rowH=Math.min(170,(h-y0-160)/Math.max(1,rows.length));
  rows.forEach((row,i)=>{
   const y=y0+i*rowH;
   ctx.textAlign='left';ctx.fillStyle='#292524';
   ctx.font=`700 56px ${FONT_STACKS.serif}`;ctx.fillText(row[0],130,y,760);
   if(row[1]){ctx.fillStyle='#78716c';ctx.font=`italic 400 40px ${FONT_STACKS.serif}`;
    ctx.fillText(row[1],130,y+58,820);}
   const price=row[2]||'';
   ctx.textAlign='right';ctx.fillStyle=accent;ctx.font=`800 56px ${FONT_STACKS.serif}`;
   ctx.fillText(price,w-130,y);
   ctx.strokeStyle='#d6d3d1';ctx.lineWidth=3;ctx.setLineDash([2,10]);
   const nameW=ctx.measureText(row[0]).width;
   ctx.beginPath();ctx.moveTo(150+nameW,y-14);ctx.lineTo(w-320,y-14);ctx.stroke();ctx.setLineDash([]);
  });
  ctx.textAlign='center';ctx.fillStyle='#78716c';ctx.font=`400 38px ${FONT_STACKS.sans}`;
  ctx.fillText('Prices include tax · Please tell us about allergies',w/2,h-110);
 };
 return <CanvasTool width={1240} height={1754} filename="menu.png" draw={draw}
  deps={[name,tagline,items,accent]}
  note="A4-ratio printable menu. One item per line: Name | description | price."
  controls={<>
   <TextField label="Restaurant name" value={name} onChange={setName}/>
   <TextField label="Tagline" value={tagline} onChange={setTagline}/>
   <AreaField label="Items (Name | description | price)" value={items} onChange={setItems} rows={9}/>
   <ColorField label="Accent colour" value={accent} onChange={setAccent}/>
  </>}/>;
}
