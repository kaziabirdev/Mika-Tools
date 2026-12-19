import { useState } from 'react';
import { CanvasTool, FONT_STACKS, GradientPicker, GRADIENTS, ImageField, RangeField, TextField, fillGradient, roundRect, useBgImage, type Gradient } from '../../components/socialtool';

export default function ProductPhotoBackgroundMaker(){
 const [title,setTitle]=useState('Your Product');const [price,setPrice]=useState('$49');
 const [gradient,setGradient]=useState<Gradient>(GRADIENTS[1]);const [scale,setScale]=useState(70);
 const product=useBgImage();
 const draw=(ctx:CanvasRenderingContext2D,w:number,h:number)=>{
  fillGradient(ctx,w,h,gradient);
  ctx.fillStyle='rgba(255,255,255,0.18)';ctx.fillRect(0,h*0.78,w,h*0.22);
  ctx.fillStyle='rgba(0,0,0,0.28)';
  ctx.beginPath();ctx.ellipse(w/2,h*0.82,w*0.26,44,0,0,Math.PI*2);ctx.fill();
  if(product.img){
   const maxW=w*scale/100,maxH=h*0.68;
   const s=Math.min(maxW/product.img.naturalWidth,maxH/product.img.naturalHeight);
   const dw=product.img.naturalWidth*s,dh=product.img.naturalHeight*s;
   ctx.drawImage(product.img,(w-dw)/2,h*0.82-dh,dw,dh);
  }else{
   ctx.strokeStyle='rgba(255,255,255,0.8)';ctx.setLineDash([16,12]);ctx.lineWidth=4;
   roundRect(ctx,w*0.32,h*0.18,w*0.36,h*0.58,24);ctx.stroke();ctx.setLineDash([]);
   ctx.fillStyle='#ffffff';ctx.font=`600 44px ${FONT_STACKS.sans}`;ctx.textAlign='center';
   ctx.fillText('Upload product photo',w/2,h*0.48);
  }
  ctx.fillStyle='#ffffff';ctx.textAlign='center';
  ctx.shadowColor='rgba(0,0,0,.35)';ctx.shadowBlur=14;
  ctx.font=`800 84px ${FONT_STACKS.sans}`;ctx.fillText(title,w/2,130);
  ctx.font=`700 64px ${FONT_STACKS.sans}`;ctx.fillText(price,w/2,h-56);
 };
 return <CanvasTool width={1600} height={1200} filename="product-photo.png" draw={draw}
  deps={[title,price,gradient,scale,product.img]}
  note="Studio-style gradient backdrop with floor and soft shadow. A transparent PNG product cut-out looks best."
  controls={<>
   <ImageField label="Product image" name={product.name} onFile={product.load} onClear={product.clear}/>
   <TextField label="Product name" value={title} onChange={setTitle}/>
   <TextField label="Price" value={price} onChange={setPrice}/>
   <GradientPicker value={gradient} onChange={setGradient}/>
   <RangeField label="Product size" value={scale} onChange={setScale} min={30} max={95} suffix="%"/>
  </>}/>;
}
