import { useState } from 'react';
import { PixelTool, Slider, pixelsOf } from '../../components/imagetool';
export default function ImageSolarizeEffect(){
 const [threshold,setThreshold]=useState(128);
 return <PixelTool suffix="solarized" note="Classic darkroom solarization (Sabattier effect): channel values above the threshold are inverted, values below stay untouched."
  draw={(canvas,img)=>{
   const {ctx,imageData}=pixelsOf(canvas,img);const d=imageData.data;
   for(let i=0;i<d.length;i+=4)for(let c=0;c<3;c++)if(d[i+c]>threshold)d[i+c]=255-d[i+c];
   ctx.putImageData(imageData,0,0);
  }}>
  <Slider id="solarize-threshold" label="Inversion threshold" value={threshold} min={0} max={255} onChange={setThreshold}/>
 </PixelTool>;
}
