import { useState } from 'react';
import { CanvasTool, ColorField, FONT_STACKS, RangeField, TextField, roundRect } from '../../components/socialtool';
import { ModeTabs } from '../../components/calc';
import { DownloadButton } from '../../components/ui/primitives';
import { downloadText } from '../../lib/utils';

type Shape='circle'|'rounded'|'hexagon'|'shield'|'diamond';
type SymbolKind='letter'|'star'|'bolt'|'heart'|'check';

function shapePath(ctx:CanvasRenderingContext2D,shape:Shape,cx:number,cy:number,r:number){
 ctx.beginPath();
 if(shape==='circle')ctx.arc(cx,cy,r,0,Math.PI*2);
 else if(shape==='rounded')roundRect(ctx,cx-r,cy-r,r*2,r*2,r*0.42);
 else if(shape==='diamond'){ctx.moveTo(cx,cy-r);ctx.lineTo(cx+r,cy);ctx.lineTo(cx,cy+r);ctx.lineTo(cx-r,cy);ctx.closePath();}
 else if(shape==='hexagon'){for(let i=0;i<6;i++){const a=Math.PI/3*i-Math.PI/6;const x=cx+r*Math.cos(a),y=cy+r*Math.sin(a);i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.closePath();}
 else{ctx.moveTo(cx,cy-r);ctx.lineTo(cx+r*0.85,cy-r*0.62);ctx.lineTo(cx+r*0.85,cy+r*0.15);
  ctx.quadraticCurveTo(cx+r*0.85,cy+r*0.78,cx,cy+r);ctx.quadraticCurveTo(cx-r*0.85,cy+r*0.78,cx-r*0.85,cy+r*0.15);
  ctx.lineTo(cx-r*0.85,cy-r*0.62);ctx.closePath();}
}
function symbolPath(ctx:CanvasRenderingContext2D,kind:SymbolKind,cx:number,cy:number,r:number){
 ctx.beginPath();
 if(kind==='star'){for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5;const rad=i%2?r*0.45:r;const x=cx+rad*Math.cos(a),y=cy+rad*Math.sin(a);i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.closePath();}
 else if(kind==='bolt'){ctx.moveTo(cx+r*0.25,cy-r);ctx.lineTo(cx-r*0.55,cy+r*0.15);ctx.lineTo(cx-r*0.02,cy+r*0.15);ctx.lineTo(cx-r*0.25,cy+r);ctx.lineTo(cx+r*0.55,cy-r*0.15);ctx.lineTo(cx+r*0.02,cy-r*0.15);ctx.closePath();}
 else if(kind==='heart'){ctx.moveTo(cx,cy+r*0.85);ctx.bezierCurveTo(cx-r*1.25,cy+r*0.05,cx-r*0.72,cy-r,cx,cy-r*0.38);ctx.bezierCurveTo(cx+r*0.72,cy-r,cx+r*1.25,cy+r*0.05,cx,cy+r*0.85);ctx.closePath();}
 else if(kind==='check'){ctx.moveTo(cx-r*0.8,cy+r*0.05);ctx.lineTo(cx-r*0.25,cy+r*0.65);ctx.lineTo(cx+r*0.85,cy-r*0.7);ctx.lineTo(cx+r*0.55,cy-r*0.95);ctx.lineTo(cx-r*0.25,cy+r*0.1);ctx.lineTo(cx-r*0.55,cy-r*0.25);ctx.closePath();}
}

export default function LogoMakerBasic(){
 const [brand,setBrand]=useState('Mika');
 const [letter,setLetter]=useState('M');
 const [shape,setShape]=useState<Shape>('rounded');
 const [symbol,setSymbol]=useState<SymbolKind>('letter');
 const [bg,setBg]=useState('#7c3aed');const [fg,setFg]=useState('#ffffff');
 const [transparent,setTransparent]=useState(true);const [showName,setShowName]=useState(true);
 const [radius,setRadius]=useState(300);
 const draw=(ctx:CanvasRenderingContext2D,w:number,h:number)=>{
  ctx.clearRect(0,0,w,h);
  if(!transparent){ctx.fillStyle='#ffffff';ctx.fillRect(0,0,w,h);}
  const cy=showName?h/2-90:h/2;
  shapePath(ctx,shape,w/2,cy,radius);ctx.fillStyle=bg;ctx.fill();
  ctx.fillStyle=fg;
  if(symbol==='letter'){ctx.textAlign='center';ctx.font=`800 ${radius*1.15}px ${FONT_STACKS.sans}`;ctx.fillText((letter||'M').slice(0,2),w/2,cy+radius*0.42);}
  else{symbolPath(ctx,symbol,w/2,cy,radius*0.55);ctx.fill();}
  if(showName){ctx.fillStyle=transparent?'#111827':'#111827';ctx.textAlign='center';ctx.font=`800 120px ${FONT_STACKS.sans}`;ctx.fillText(brand,w/2,cy+radius+190);}
 };
 const svg=()=>{
  const shapeSvg=shape==='circle'?`<circle cx="512" cy="422" r="${radius}" fill="${bg}"/>`
   :shape==='rounded'?`<rect x="${512-radius}" y="${422-radius}" width="${radius*2}" height="${radius*2}" rx="${Math.round(radius*0.42)}" fill="${bg}"/>`
   :shape==='diamond'?`<polygon points="512,${422-radius} ${512+radius},422 512,${422+radius} ${512-radius},422" fill="${bg}"/>`
   :shape==='hexagon'?`<polygon points="${Array.from({length:6},(_,i)=>{const a=Math.PI/3*i-Math.PI/6;return `${Math.round(512+radius*Math.cos(a))},${Math.round(422+radius*Math.sin(a))}`;}).join(' ')}" fill="${bg}"/>`
   :`<path d="M512 ${422-radius} L${512+radius*0.85} ${422-radius*0.62} L${512+radius*0.85} ${422+radius*0.15} Q${512+radius*0.85} ${422+radius*0.78} 512 ${422+radius} Q${512-radius*0.85} ${422+radius*0.78} ${512-radius*0.85} ${422+radius*0.15} L${512-radius*0.85} ${422-radius*0.62} Z" fill="${bg}"/>`;
  const sym=symbol==='letter'
   ?`<text x="512" y="${422+radius*0.42}" font-family="Arial, sans-serif" font-size="${Math.round(radius*1.15)}" font-weight="800" fill="${fg}" text-anchor="middle">${(letter||'M').slice(0,2).replace(/&/g,'&amp;').replace(/</g,'&lt;')}</text>`
   :`<text x="512" y="500" font-size="220" fill="${fg}" text-anchor="middle">${symbol==='star'?'★':symbol==='heart'?'♥':symbol==='check'?'✓':'⚡'}</text>`;
  const name=showName?`<text x="512" y="${422+radius+190}" font-family="Arial, sans-serif" font-size="120" font-weight="800" fill="#111827" text-anchor="middle">${brand.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</text>`:'';
  downloadText(`<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">${transparent?'':'<rect width="1024" height="1024" fill="#ffffff"/>'}${shapeSvg}${sym}${name}</svg>`,'logo-basic.svg','image/svg+xml');
 };
 return <div className="space-y-4">
  <CanvasTool width={1024} height={1024} filename="logo-basic.png" draw={draw}
   deps={[brand,letter,shape,symbol,bg,fg,transparent,showName,radius]}
   note="Basic logo maker: simple shape + symbol/letter. PNG keeps transparency when enabled."
   controls={<>
    <TextField label="Brand name" value={brand} onChange={setBrand}/>
    <ModeTabs value={shape} onChange={setShape} options={[{value:'rounded',label:'Rounded square'},{value:'circle',label:'Circle'},{value:'hexagon',label:'Hexagon'},{value:'shield',label:'Shield'},{value:'diamond',label:'Diamond'}]}/>
    <ModeTabs value={symbol} onChange={setSymbol} options={[{value:'letter',label:'Letter'},{value:'star',label:'Star'},{value:'bolt',label:'Bolt'},{value:'heart',label:'Heart'},{value:'check',label:'Check'}]}/>
    {symbol==='letter'&&<TextField label="Letter(s)" value={letter} onChange={setLetter}/>}
    <ColorField label="Shape color" value={bg} onChange={setBg}/>
    <ColorField label="Symbol color" value={fg} onChange={setFg}/>
    <RangeField label="Shape size" value={radius} onChange={setRadius} min={180} max={380} suffix="px"/>
    <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={transparent} onChange={(e)=>setTransparent(e.target.checked)}/> Transparent background</label>
    <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={showName} onChange={(e)=>setShowName(e.target.checked)}/> Show brand name</label>
   </>}/>
  <DownloadButton onClick={svg} label="Download SVG (basic shapes)"/>
  <p className="text-sm opacity-70">This is a basic maker for quick marks and favicons — for a full brand identity, a designer-made vector logo is still best. SVG export uses the same basic shapes; symbol glyphs use standard characters.</p>
 </div>;
}
