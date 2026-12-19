import { useState } from 'react';
import { PixelTool, Slider, hexRgb, pixelsOf } from '../../components/imagetool';
import { ColorField } from '../../components/socialtool';
import { ModeTabs } from '../../components/calc';
export default function ImageBackgroundColorChanger(){
 const [mode,setMode]=useState<'transparent'|'white'>('transparent');
 const [color,setColor]=useState('#f5f5f4');const [threshold,setThreshold]=useState(240);
 return <PixelTool suffix="new-background" note="Transparent mode fills the see-through areas of a PNG/WebP with your colour. White mode is a simple threshold removal: near-white pixels become the new colour — it is not AI background removal, so white parts of the subject will change too."
  draw={(canvas,img)=>{
   const {ctx,imageData}=pixelsOf(canvas,img);const d=imageData.data;
   const [r,g,b]=hexRgb(color);
   for(let i=0;i<d.length;i+=4){
    if(mode==='transparent'){const a=d[i+3]/255;
     d[i]=d[i]*a+r*(1-a);d[i+1]=d[i+1]*a+g*(1-a);d[i+2]=d[i+2]*a+b*(1-a);d[i+3]=255;}
    else if(d[i]>=threshold&&d[i+1]>=threshold&&d[i+2]>=threshold){d[i]=r;d[i+1]=g;d[i+2]=b;d[i+3]=255;}
   }
   ctx.putImageData(imageData,0,0);
  }}>
  <ModeTabs value={mode} onChange={setMode} options={[
   {value:'transparent',label:'Fill transparent areas'},{value:'white',label:'Replace near-white (simple)'}]}/>
  <ColorField label="New background colour" value={color} onChange={setColor}/>
  {mode==='white'&&<Slider id="bg-threshold" label="White threshold" value={threshold} min={180} max={255} onChange={setThreshold}/>}
 </PixelTool>;
}
