import { useState } from 'react';
import { PixelTool, Slider, pixelsOf } from '../../components/imagetool';
export default function ImagePosterize(){
 const [levels,setLevels]=useState(4);
 return <PixelTool suffix="posterized" note="Reduces each colour channel to the chosen number of levels, giving a flat screen-print look. 2 levels is extreme; 6–8 is subtle."
  draw={(canvas,img)=>{
   const {ctx,imageData}=pixelsOf(canvas,img);const d=imageData.data;
   const step=255/(levels-1);
   for(let i=0;i<d.length;i+=4)for(let c=0;c<3;c++)d[i+c]=Math.round(Math.round(d[i+c]/step)*step);
   ctx.putImageData(imageData,0,0);
  }}>
  <Slider id="posterize-levels" label="Levels per channel" value={levels} min={2} max={16} onChange={setLevels}/>
 </PixelTool>;
}
