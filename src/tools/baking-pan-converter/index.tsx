import { useMemo, useState } from 'react';
import { CalcError, fmt, grid3, ModeTabs, num, NumField, ResultPanel, Stat } from '../../components/calc';
type Shape='round'|'rectangular';
function Pan({title,shape,setShape,a,setA,b,setB}:{title:string;shape:Shape;setShape:(s:Shape)=>void;a:string;setA:(s:string)=>void;b:string;setB:(s:string)=>void}){
 return <div className="space-y-3"><p className="font-semibold">{title}</p>
  <ModeTabs value={shape} onChange={setShape} options={[{value:'round',label:'Round'},{value:'rectangular',label:'Rectangular'}]}/>
  <div className="grid gap-4 sm:grid-cols-2">
   <NumField label={shape==='round'?`${title} diameter`:`${title} length`} value={a} onChange={setA} suffix="cm" min="0"/>
   {shape==='rectangular'&&<NumField label={`${title} width`} value={b} onChange={setB} suffix="cm" min="0"/>}
  </div></div>;
}
const area=(s:Shape,a:number,b:number)=>s==='round'?Math.PI*(a/2)**2:a*b;
export default function BakingPanConverter(){
 const [fs,setFs]=useState<Shape>('round');const [fa,setFa]=useState('20');const [fb,setFb]=useState('20');
 const [ts,setTs]=useState<Shape>('rectangular');const [ta,setTa]=useState('23');const [tb,setTb]=useState('23');
 const r=useMemo(()=>{const v=[fa,fb,ta,tb].map(num);
  if(v.some(x=>x===null)||v.some(x=>(x as number)<=0))return{error:'Pan dimensions must be greater than zero.'};
  const from=area(fs,v[0]!,v[1]!); const to=area(ts,v[2]!,v[3]!);
  return{error:null,from,to,factor:to/from};},[fs,fa,fb,ts,ta,tb]);
 return <div className="space-y-5"><div className="panel space-y-6">
  <Pan title="Original pan" shape={fs} setShape={setFs} a={fa} setA={setFa} b={fb} setB={setFb}/>
  <Pan title="New pan" shape={ts} setShape={setTs} a={ta} setA={setTa} b={tb} setB={setTb}/>
  <CalcError message={r.error}/></div>
 {!r.error&&r.factor!==undefined&&<ResultPanel copyText={`Scale batter ×${fmt(r.factor,2)} (${fmt(r.factor*100,0)}%)`}>
  <div className={grid3}>
   <Stat hero label="Scale batter by" value={`×${fmt(r.factor,2)}`} sub={`${fmt(r.factor*100,0)}% of original recipe`}/>
   <Stat label="Original pan area" value={`${fmt(r.from!,0)} cm²`} sub="base area"/>
   <Stat label="New pan area" value={`${fmt(r.to!,0)} cm²`} sub="base area"/>
  </div><p className="text-xs opacity-60">Area ratio keeps batter depth the same. If you keep the recipe unchanged instead, depth changes by the inverse ratio and baking time must be adjusted — start checking early.</p>
 </ResultPanel>}</div>;
}
