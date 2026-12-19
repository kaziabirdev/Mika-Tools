import { useMemo, useState } from 'react';
import { CalcError, fmt, fmtTrim, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
function gcd(a:number,b:number):number{return b?gcd(b,a%b):a;}
export default function ResolutionPpiCalculator(){
 const [w,setW]=useState('1920');const[h,setH]=useState('1080');const[diag,setDiag]=useState('24');const[dpi,setDpi]=useState('300');
 const r=useMemo(()=>{const W=num(w),H=num(h),D=num(diag),P=num(dpi);if(W===null||H===null||D===null||P===null)return{error:'Enter resolution, diagonal size and print DPI.'};
 if(W<=0||H<=0||D<=0||P<=0)return{error:'All values must be above 0.'};if(!Number.isInteger(W)||!Number.isInteger(H))return{error:'Resolution must be whole pixels.'};
 const diagPx=Math.hypot(W,H),ppi=diagPx/D,g=gcd(W,H);
 return{error:null,ppi,diagPx,aspect:`${W/g}:${H/g}`,mp:W*H/1e6,printW:W/P,printH:H/P,dotPitch:25.4/ppi};},[w,h,diag,dpi]);
 return <div className="space-y-5"><div className="panel space-y-4"><div className="grid gap-4 sm:grid-cols-2">
 <NumField label="Horizontal resolution" value={w} onChange={setW} suffix="px" min="0"/>
 <NumField label="Vertical resolution" value={h} onChange={setH} suffix="px" min="0"/>
 <NumField label="Screen diagonal" value={diag} onChange={setDiag} suffix="in" min="0"/>
 <NumField label="Print resolution" value={dpi} onChange={setDpi} suffix="DPI" min="0"/>
 </div><CalcError message={r.error}/></div>
 {!r.error&&r.ppi!==undefined&&<ResultPanel copyText={`${fmt(r.ppi,1)} PPI, ${r.aspect}, print ${fmtTrim(r.printW!,2)}×${fmtTrim(r.printH!,2)} in`}><div className={grid3}>
 <Stat hero label="Pixel density" value={`${fmt(r.ppi,1)} PPI`} sub={`${fmt(r.diagPx!,0)} diagonal pixels`}/>
 <Stat label="Aspect ratio" value={r.aspect!} sub={`${fmtTrim(r.mp!,2)} megapixels`}/>
 <Stat label="Print size" value={`${fmtTrim(r.printW!,2)} × ${fmtTrim(r.printH!,2)} in`} sub={`dot pitch ${fmtTrim(r.dotPitch!,3)} mm`}/>
 </div></ResultPanel>}</div>;
}
