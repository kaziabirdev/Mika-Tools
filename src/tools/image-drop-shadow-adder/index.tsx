import { useState } from 'react';
import { PixelTool, Slider } from '../../components/imagetool';
import { ColorField } from '../../components/socialtool';
export default function ImageDropShadowAdder(){
 const [blur,setBlur]=useState(30);const [offsetY,setOffsetY]=useState(18);
 const [offsetX,setOffsetX]=useState(0);const [opacity,setOpacity]=useState(45);
 const [color,setColor]=useState('#000000');
 return <PixelTool suffix="drop-shadow" transparent note="Best with a transparent PNG (logo/product cut-out): the shadow follows the image's alpha shape. The canvas grows to fit the shadow; download PNG/WebP to keep transparency."
  draw={(canvas,img)=>{
   const pad=blur*2+Math.max(Math.abs(offsetX),Math.abs(offsetY))+4;
   canvas.width=img.naturalWidth+pad*2;canvas.height=img.naturalHeight+pad*2;
   const ctx=canvas.getContext('2d')!;
   const [r,g,b]=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16));
   ctx.shadowColor=`rgba(${r},${g},${b},${opacity/100})`;
   ctx.shadowBlur=blur;ctx.shadowOffsetX=offsetX;ctx.shadowOffsetY=offsetY;
   ctx.drawImage(img,pad,pad);
   ctx.shadowColor='transparent';ctx.shadowBlur=0;ctx.shadowOffsetX=0;ctx.shadowOffsetY=0;
   ctx.drawImage(img,pad,pad);
  }}>
  <div className="flex flex-wrap gap-6">
   <Slider id="ds-blur" label="Shadow blur" value={blur} min={0} max={100} unit="px" onChange={setBlur}/>
   <Slider id="ds-x" label="Offset X" value={offsetX} min={-60} max={60} unit="px" onChange={setOffsetX}/>
   <Slider id="ds-y" label="Offset Y" value={offsetY} min={-60} max={60} unit="px" onChange={setOffsetY}/>
   <Slider id="ds-opacity" label="Shadow opacity" value={opacity} min={5} max={100} unit="%" onChange={setOpacity}/>
  </div>
  <ColorField label="Shadow colour" value={color} onChange={setColor}/>
 </PixelTool>;
}
