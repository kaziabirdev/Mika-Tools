import { useMemo, useState } from 'react';
import { CalcError, fmt, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
export default function MulchSoilCalculator(){
 const [l,setL]=useState('6');const [w,setW]=useState('2');const [d,setD]=useState('7.5');
 const [bag,setBag]=useState('50');const [price,setPrice]=useState('8');
 const r=useMemo(()=>{const v=[l,w,d,bag,price].map(num);
  if(v.some(x=>x===null))return{error:'Fill in every field.'};
  const [L,W,D,B,p]=v as number[];
  if(L<=0||W<=0||D<=0)return{error:'Bed dimensions and depth must be greater than zero.'};
  if(B<=0)return{error:'Bag size must be greater than zero.'};
  if(p<0)return{error:'Price cannot be negative.'};
  const liters=L*W*D*10; const bags=Math.ceil(liters/B);
  return{error:null,liters,m3:liters/1000,bags,cost:bags*p};},[l,w,d,bag,price]);
 return <div className="space-y-5"><div className="panel space-y-4"><div className={grid3}>
  <NumField label="Bed length" value={l} onChange={setL} suffix="m" min="0"/>
  <NumField label="Bed width" value={w} onChange={setW} suffix="m" min="0"/>
  <NumField label="Depth" value={d} onChange={setD} suffix="cm" min="0"/>
  <NumField label="Bag size" value={bag} onChange={setBag} suffix="L" min="0"/>
  <NumField label="Price per bag" value={price} onChange={setPrice} suffix="$" min="0"/>
 </div><CalcError message={r.error}/></div>
 {!r.error&&r.liters!==undefined&&<ResultPanel copyText={`Mulch/soil: ${fmt(r.liters,0)} L, ${r.bags} bags, $${fmt(r.cost!)}`}>
  <div className={grid3}>
   <Stat hero label="Bags to buy" value={String(r.bags)} sub={`$${fmt(r.cost!)} total`}/>
   <Stat label="Volume needed" value={`${fmt(r.liters,0)} L`} sub={`${fmt(r.m3!,2)} m³`}/>
   <Stat label="Coverage per bag" value={`${fmt(bagNum(bag)/ (num(d)||1) /10,1)} m²`} sub="at your chosen depth"/>
  </div><p className="text-xs opacity-60">Mulch is typically spread 5–10 cm deep, kept a few cm away from stems and trunks. Bulk delivery usually beats bags above ~1 m³.</p>
 </ResultPanel>}</div>;
}
const bagNum=(s:string)=>{const n=Number(s);return Number.isFinite(n)?n:0;};
