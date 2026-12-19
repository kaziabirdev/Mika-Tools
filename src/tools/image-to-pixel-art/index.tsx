import { useState } from 'react';
import { PixelTool, Slider, makeCanvas } from '../../components/imagetool';
export default function ImageToPixelArt(){
 const [grid,setGrid]=useState(64);const [palette,setPalette]=useState(32);
 return <PixelTool suffix="pixel-art" note="The image is sampled down to the grid, colours are quantized to roughly the palette size (per-channel levels), then scaled back up with nearest-neighbour so pixels stay sharp."
  draw={(canvas,img)=>{
   const gw=grid, gh=Math.max(1,Math.round(grid*img.naturalHeight/img.naturalWidth));
   const [small,sctx]=makeCanvas(gw,gh); sctx.drawImage(img,0,0,gw,gh);
   const id=sctx.getImageData(0,0,gw,gh), d=id.data;
   const levels=Math.max(2,Math.round(Math.cbrt(palette)));
   const step=255/(levels-1);
   for(let i=0;i<d.length;i+=4)for(let c=0;c<3;c++)d[i+c]=Math.round(Math.round(d[i+c]/step)*step);
   sctx.putImageData(id,0,0);
   canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;
   const ctx=canvas.getContext('2d')!;ctx.imageSmoothingEnabled=false;
   ctx.drawImage(small,0,0,canvas.width,canvas.height);
  }}>
  <div className="flex flex-wrap gap-6">
   <Slider id="pa-grid" label="Grid width (pixels)" value={grid} min={8} max={256} onChange={setGrid}/>
   <Slider id="pa-palette" label="Palette size (approx. colours)" value={palette} min={8} max={256} onChange={setPalette}/>
  </div>
 </PixelTool>;
}
