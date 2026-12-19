import { useState } from 'react';
import { PixelTool, Slider, pixelsOf } from '../../components/imagetool';
import { ModeTabs } from '../../components/calc';
export default function ImageEmbossEffect(){
 const [strength,setStrength]=useState(100);const [mode,setMode]=useState<'gray'|'color'>('gray');
 return <PixelTool suffix="embossed" note="3×3 emboss convolution kernel (−2 −1 0 / −1 1 1 / 0 1 2) with a mid-grey offset, simulating a stamped-metal relief."
  draw={(canvas,img)=>{
   const {ctx,imageData}=pixelsOf(canvas,img);
   const {width:w,height:h}=canvas;const src=new Uint8ClampedArray(imageData.data);const d=imageData.data;
   const k=[-2,-1,0,-1,1,1,0,1,2],s=strength/100;
   const gray=(i:number)=>0.2126*src[i]+0.7152*src[i+1]+0.0722*src[i+2];
   for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
    const i=(y*w+x)*4;
    if(mode==='gray'){let v=0;let n=0;
     for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)v+=k[n++]*gray(((y+dy)*w+(x+dx))*4);
     const out=128+v*s;d[i]=out;d[i+1]=out;d[i+2]=out;
    }else for(let c=0;c<3;c++){let v=0;let n=0;
     for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)v+=k[n++]*src[((y+dy)*w+(x+dx))*4+c];
     d[i+c]=128+v*s;}
   }
   ctx.putImageData(imageData,0,0);
  }}>
  <ModeTabs value={mode} onChange={setMode} options={[{value:'gray',label:'Greyscale relief'},{value:'color',label:'Colour relief'}]}/>
  <Slider id="emboss-strength" label="Strength" value={strength} min={10} max={300} unit="%" onChange={setStrength}/>
 </PixelTool>;
}
