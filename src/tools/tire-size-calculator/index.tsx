import { useMemo, useState } from 'react';
import { CalcError, fmt, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';

export default function TireSizeCalculator() {

 const [ow,setOw]=useState('205');const [oa,setOa]=useState('55');const [orim,setOrim]=useState('16');
 const [nw,setNw]=useState('225');const [na,setNa]=useState('45');const [nrim,setNrim]=useState('17');
 const r=useMemo(()=>{const v=[ow,oa,orim,nw,na,nrim].map(num);
  if(v.some(x=>x===null))return{error:'Enter both tire sizes (e.g. 205/55R16).'};
  if(v.some(x=>x!<=0))return{error:'All tire dimensions must be positive.'};
  const dia=(w:number,a:number,rim:number)=>rim*25.4+2*w*a/100;
  const oldD=dia(v[0]!,v[1]!,v[2]!),newD=dia(v[3]!,v[4]!,v[5]!);
  const diff=(newD-oldD)/oldD*100;
  return{error:null,oldD,newD,diff,circ:Math.PI*newD,actual60:60*newD/oldD,sidewall:v[3]!*v[4]!/100};},
  [ow,oa,orim,nw,na,nrim]);
 const F:[string,string,(v:string)=>void][]=[['Current width (mm)',ow,setOw],['Current aspect ratio',oa,setOa],['Current rim (in)',orim,setOrim],
  ['New width (mm)',nw,setNw],['New aspect ratio',na,setNa],['New rim (in)',nrim,setNrim]];
 return(<div className="space-y-5"><div className="panel space-y-4"><div className={grid3}>
  {F.map(([l,v,s])=><NumField key={l} label={l} value={v} onChange={s} min="0"/>)}
  </div><CalcError message={r.error}/></div>
  {!r.error&&r.newD!==undefined&&(<ResultPanel copyText={`New tire diameter ${fmt(r.newD,1)} mm vs ${fmt(r.oldD!,1)} mm (${fmt(r.diff!,2)}%); speedometer 60 → actual ${fmt(r.actual60!,1)}`}>
   <div className={grid3}><Stat hero label="New overall diameter" value={`${fmt(r.newD,1)} mm`} sub={`${fmt(r.newD/25.4,2)} in · circumference ${fmt(r.circ!,0)} mm`}/>
   <Stat label="Diameter change" value={`${fmt(r.diff!,2)}%`} sub={`current ${fmt(r.oldD!,1)} mm`}/>
   <Stat label="Speedometer error" value={`60 → ${fmt(r.actual60!,1)}`} sub="indicated → actual speed"/></div>
   <p className="text-xs opacity-60">Nominal dimensions from the size code; real tires vary slightly by brand, load and wear. Keep diameter change within about ±3%.</p></ResultPanel>)}</div>);

}
