import { useState } from 'react';
import { CodeOutput, ColorField, Segmented, SliderField } from '../../components/csstool';
import { DownloadButton } from '../../components/ui/primitives';
import { downloadText } from '../../lib/utils';

type Kind='dots'|'grid'|'stripes'|'diagonal'|'checker'|'cross';
export default function PatternGenerator(){
 const [kind,setKind]=useState<Kind>('dots');
 const [fg,setFg]=useState('#7c3aed');const [bg,setBg]=useState('#f5f3ff');
 const [size,setSize]=useState(24);const [thick,setThick]=useState(3);
 const bgImage=
  kind==='dots'?`radial-gradient(circle, ${fg} ${thick}px, transparent ${thick+0.5}px)`
  :kind==='grid'?`linear-gradient(${fg} ${thick}px, transparent ${thick}px), linear-gradient(90deg, ${fg} ${thick}px, transparent ${thick}px)`
  :kind==='stripes'?`repeating-linear-gradient(90deg, ${fg} 0 ${thick}px, transparent ${thick}px ${size}px)`
  :kind==='diagonal'?`repeating-linear-gradient(45deg, ${fg} 0 ${thick}px, transparent ${thick}px ${size}px)`
  :kind==='checker'?`repeating-conic-gradient(${fg} 0% 25%, transparent 0% 50%)`
  :`linear-gradient(${fg} ${thick}px, transparent ${thick}px), linear-gradient(90deg, ${fg} ${thick}px, transparent ${thick}px)`;
 const bgSize=kind==='checker'?`${size*2}px ${size*2}px`:`${size}px ${size}px`;
 const css=`.pattern {\n  background-color: ${bg};\n  background-image: ${bgImage};\n  background-size: ${bgSize};${kind==='cross'?`\n  background-position: center;`:''}\n}`;
 const svgInner=
  kind==='dots'?`<circle cx="${size/2}" cy="${size/2}" r="${thick}" fill="${fg}"/>`
  :kind==='checker'?`<rect width="${size}" height="${size}" fill="${fg}"/><rect x="${size}" y="${size}" width="${size}" height="${size}" fill="${fg}"/>`
  :kind==='stripes'||kind==='diagonal'?`<rect width="${thick}" height="${size}" fill="${fg}"${kind==='diagonal'?` transform="rotate(45 ${size/2} ${size/2})"`:''}/>`
  :`<path d="M0 0H${size}M0 0V${size}" stroke="${fg}" stroke-width="${thick}"/>`;
 const tile=kind==='checker'?size*2:size;
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><defs><pattern id="p" width="${tile}" height="${tile}" patternUnits="userSpaceOnUse"><rect width="${tile}" height="${tile}" fill="${bg}"/>${svgInner}</pattern></defs><rect width="800" height="600" fill="url(#p)"/></svg>`;
 return <div className="space-y-5">
  <div className="h-56 rounded-2xl border border-neutral-200 dark:border-neutral-800" role="img" aria-label="Pattern preview"
   style={{backgroundColor:bg,backgroundImage:bgImage,backgroundSize:bgSize}}/>
  <div className="panel space-y-4">
   <Segmented label="Pattern type" value={kind} onChange={setKind} options={[
    {value:'dots',label:'Dots'},{value:'grid',label:'Grid'},{value:'stripes',label:'Stripes'},
    {value:'diagonal',label:'Diagonal'},{value:'checker',label:'Checker'},{value:'cross',label:'Cross lines'}]}/>
   <div className="grid gap-4 sm:grid-cols-2">
    <ColorField label="Pattern color" value={fg} onChange={setFg}/>
    <ColorField label="Background color" value={bg} onChange={setBg}/>
    <SliderField label="Tile size" value={size} min={10} max={80} unit="px" onChange={setSize}/>
    <SliderField label="Thickness / dot radius" value={thick} min={1} max={12} unit="px" onChange={setThick}/>
   </div>
   <DownloadButton onClick={()=>downloadText(svg,'pattern.svg','image/svg+xml')} label="Download SVG tile (800×600)"/>
  </div>
  <CodeOutput css={css}/>
 </div>;
}
