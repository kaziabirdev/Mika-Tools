import { useMemo, useState } from 'react';
import { CodeOutput, ColorField, SliderField } from '../../components/csstool';
import { CopyButton, DownloadButton } from '../../components/ui/primitives';
import { downloadText } from '../../lib/utils';

export default function SvgWave(){
 const [color,setColor]=useState('#7c3aed');const [bg,setBg]=useState('#ffffff');
 const [amp,setAmp]=useState(45);const [waves,setWaves]=useState(2);const [layers,setLayers]=useState(2);
 const [flip,setFlip]=useState(false);const [transparent,setTransparent]=useState(true);
 const paths=useMemo(()=>Array.from({length:layers},(_,li)=>{
  const base=150-li*28;const a=amp*(1-li*0.25);const phase=li*1.3;
  let d=`M0 ${base}`;
  for(let x=0;x<=1440;x+=24){const y=base+Math.sin((x/1440)*Math.PI*2*waves+phase)*a;d+=` L${x} ${y.toFixed(1)}`;}
  return flip?d+` L1440 0 L0 0 Z`:d+` L1440 320 L0 320 Z`;
 }),[amp,waves,layers,flip]);
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 320" preserveAspectRatio="none">${transparent?'':`<rect width="1440" height="320" fill="${bg}"/>`}${paths.map((d,i)=>`<path d="${d}" fill="${color}" fill-opacity="${(0.35+0.65*(i+1)/layers).toFixed(2)}"/>`).join('')}</svg>`;
 const css=`.wave-divider {\n  display: block;\n  width: 100%;\n  height: 120px;\n}\n/* Paste the SVG inline in your HTML, or use it as a background: */\n.wave-bg {\n  background: url("data:image/svg+xml,${encodeURIComponent(svg)}") no-repeat bottom / 100% 120px;\n}`;
 return <div className="space-y-5">
  <div className="overflow-hidden rounded-2xl border border-neutral-200 dark:border-neutral-800" style={{background:transparent?'repeating-conic-gradient(rgba(128,128,128,.14) 0% 25%, #fff 0% 50%) 0 0/24px 24px':bg}}
   dangerouslySetInnerHTML={{__html:svg.replace('<svg ','<svg width="100%" height="160" role="img" aria-label="Wave preview" ')}}/>
  <div className="panel space-y-4">
   <div className="grid gap-4 sm:grid-cols-2">
    <ColorField label="Wave color" value={color} onChange={setColor}/>
    {!transparent&&<ColorField label="Background color" value={bg} onChange={setBg}/>}
    <SliderField label="Wave height" value={amp} min={8} max={110} unit="px" onChange={setAmp}/>
    <SliderField label="Number of waves" value={waves} min={1} max={6} onChange={setWaves}/>
    <SliderField label="Layers" value={layers} min={1} max={4} onChange={setLayers}/>
   </div>
   <div className="flex flex-wrap gap-4">
    <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={flip} onChange={(e)=>setFlip(e.target.checked)}/> Flip (wave on top)</label>
    <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={transparent} onChange={(e)=>setTransparent(e.target.checked)}/> Transparent background</label>
   </div>
   <div className="flex flex-wrap gap-2">
    <DownloadButton onClick={()=>downloadText(svg,'wave-divider.svg','image/svg+xml')} label="Download SVG"/>
    <CopyButton text={svg} label="Copy SVG code"/>
   </div>
  </div>
  <CodeOutput css={css} label="Copy CSS usage"/>
 </div>;
}
