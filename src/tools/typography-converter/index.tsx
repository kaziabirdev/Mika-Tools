import { useMemo, useState } from 'react';
import { CalcError, fmtTrim, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
export default function TypographyConverter(){
 const [px,setPx]=useState('16');const[base,setBase]=useState('16');
 const r=useMemo(()=>{const v=num(px),b=num(base);if(v===null||b===null)return{error:'Enter a pixel size and base font size.'};
 if(v<0)return{error:'Pixel size cannot be negative.'};if(b<=0)return{error:'Base font size must be above 0.'};
 return{error:null,pt:v*0.75,pc:v/16,em:v/b,pct:v/b*100,mm:v*25.4/96};},[px,base]);
 return <div className="space-y-5"><div className="panel space-y-4"><div className="grid gap-4 sm:grid-cols-2">
 <NumField label="Size" value={px} onChange={setPx} suffix="px" min="0"/>
 <NumField label="Base / root font size" value={base} onChange={setBase} suffix="px" min="0"/>
 </div><CalcError message={r.error}/><p className="text-sm opacity-70">CSS reference pixel: 96 px = 72 pt = 1 inch. em/rem and % are relative to the base size you set.</p></div>
 {!r.error&&r.pt!==undefined&&<ResultPanel copyText={`${px}px = ${fmtTrim(r.pt,3)}pt = ${fmtTrim(r.em!,4)}em/rem = ${fmtTrim(r.pct!,2)}%`}><div className={grid3}>
 <Stat hero label="Points" value={`${fmtTrim(r.pt,3)} pt`} sub={`${fmtTrim(r.pc!,4)} pc (picas)`}/>
 <Stat label="em / rem" value={`${fmtTrim(r.em!,4)}`} sub="relative to base size"/>
 <Stat label="Percent" value={`${fmtTrim(r.pct!,2)}%`} sub={`${fmtTrim(r.mm!,3)} mm at CSS 96 dpi`}/>
 </div></ResultPanel>}</div>;
}
