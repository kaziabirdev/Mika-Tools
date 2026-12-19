import { useEffect, useState } from 'react';
import { ImageUpload, Slider, makeCanvas, useLoadedImage } from '../../components/imagetool';
import { CopyButton, DownloadButton } from '../../components/ui/primitives';
import { downloadBlob } from '../../lib/utils';
const SETS={classic:'@%#*+=-:. ',blocks:'█▓▒░ ',simple:'#o:. '};
export default function ImageToAsciiArt(){
 const {data,error,load,loadSample}=useLoadedImage();
 const [width,setWidth]=useState(100);const [invert,setInvert]=useState(false);
 const [setName,setSetName]=useState<keyof typeof SETS>('classic');const [art,setArt]=useState('');
 useEffect(()=>{ if(!data){setArt('');return;}
  const cols=width, rows=Math.max(1,Math.round(cols*data.height/data.width*0.5));
  const [,ctx]=makeCanvas(cols,rows); ctx.drawImage(data.img,0,0,cols,rows);
  const d=ctx.getImageData(0,0,cols,rows).data, chars=SETS[setName]; let out='';
  for(let y=0;y<rows;y++){for(let x=0;x<cols;x++){const i=(y*cols+x)*4;
   const lum=(0.2126*d[i]+0.7152*d[i+1]+0.0722*d[i+2])/255*(d[i+3]/255);
   const v=invert?1-lum:lum; out+=chars[Math.min(chars.length-1,Math.floor(v*chars.length))];} out+='\n';}
  setArt(out.trimEnd());
 },[data,width,invert,setName]);
 const downloadPng=()=>{const lines=art.split('\n');const fs=14;
  const [c,ctx]=makeCanvas(Math.max(...lines.map(l=>l.length))*fs*0.6+20,lines.length*fs+20);
  ctx.fillStyle='#ffffff';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='#111111';
  ctx.font=`${fs}px ui-monospace, monospace`;lines.forEach((l,i)=>ctx.fillText(l,10,10+fs*(i+1)-3));
  c.toBlob(b=>{if(b)downloadBlob(b,'ascii-art.png');},'image/png');};
 return <div className="space-y-5">
  <ImageUpload data={data} error={error} load={load} loadSample={loadSample}/>
  <div className="panel space-y-4">
   <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Character set">
    {(Object.keys(SETS) as (keyof typeof SETS)[]).map(k=>
     <button key={k} type="button" role="radio" aria-checked={setName===k} onClick={()=>setSetName(k)}
      className={`chip ${setName===k?'chip-active':''}`}>{k}</button>)}
    <button type="button" aria-pressed={invert} onClick={()=>setInvert(!invert)}
     className={`chip ${invert?'chip-active':''}`}>Invert brightness</button>
   </div>
   <Slider id="ascii-width" label="Width (characters)" value={width} min={20} max={200} onChange={setWidth}/>
   <p className="text-sm opacity-60">Brightness is mapped to characters (dark = dense). Rows are halved because monospace characters are about twice as tall as wide.</p>
  </div>
  {art&&<div className="panel space-y-4">
   <pre aria-label="ASCII art result" className="max-h-[480px] overflow-auto rounded-xl bg-neutral-950 p-4 font-mono text-[8px] leading-[1.1] text-neutral-100">{art}</pre>
   <p className="text-sm opacity-70">{art.split('\n').length} rows × {width} characters</p>
   <div className="flex flex-wrap gap-3">
    <CopyButton text={art} label="Copy ASCII art"/>
    <DownloadButton label="Download .txt" onClick={()=>downloadBlob(new Blob([art],{type:'text/plain'}),'ascii-art.txt')}/>
    <DownloadButton label="Download PNG" onClick={downloadPng}/>
   </div></div>}
 </div>;
}
