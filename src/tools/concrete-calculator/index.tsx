import { useMemo, useState } from 'react';
import { CalcError, fmt, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
export default function ConcreteCalculator(){
 const [l,setL]=useState('4');const [w,setW]=useState('3');const [t,setT]=useState('10');
 const [waste,setWaste]=useState('10');const [yieldBag,setYieldBag]=useState('0.017');const [price,setPrice]=useState('6');
 const r=useMemo(()=>{const v=[l,w,t,waste,yieldBag,price].map(num);
  if(v.some(x=>x===null))return{error:'Fill in every field.'};
  const [L,W,T,wa,y,p]=v as number[];
  if(L<=0||W<=0||T<=0)return{error:'Slab dimensions must be greater than zero.'};
  if(wa<0||wa>50)return{error:'Waste allowance should be 0–50%.'};
  if(y<=0)return{error:'Bag yield must be greater than zero.'};
  if(p<0)return{error:'Price cannot be negative.'};
  const vol=L*W*T/100; const withWaste=vol*(1+wa/100); const bags=Math.ceil(withWaste/y);
  return{error:null,vol,withWaste,bags,cost:bags*p,weight:withWaste*2400};},[l,w,t,waste,yieldBag,price]);
 return <div className="space-y-5"><div className="panel space-y-4"><div className={grid3}>
  <NumField label="Slab length" value={l} onChange={setL} suffix="m" min="0"/>
  <NumField label="Slab width" value={w} onChange={setW} suffix="m" min="0"/>
  <NumField label="Thickness" value={t} onChange={setT} suffix="cm" min="0"/>
  <NumField label="Waste allowance" value={waste} onChange={setWaste} suffix="%" min="0"/>
  <NumField label="Yield per bag" value={yieldBag} onChange={setYieldBag} suffix="m³" min="0"/>
  <NumField label="Price per bag" value={price} onChange={setPrice} suffix="$" min="0"/>
 </div><CalcError message={r.error}/></div>
 {!r.error&&r.vol!==undefined&&<ResultPanel copyText={`Concrete: ${fmt(r.withWaste!,2)} m³, ${r.bags} bags, $${fmt(r.cost!)}`}>
  <div className={grid3}>
   <Stat hero label="Bags to buy" value={String(r.bags)} sub={`$${fmt(r.cost!)} at $${price}/bag`}/>
   <Stat label="Concrete volume" value={`${fmt(r.withWaste!,2)} m³`} sub={`${fmt(r.vol!,2)} m³ before waste`}/>
   <Stat label="Approx. weight" value={`${fmt(r.weight!,0)} kg`} sub="at ~2,400 kg/m³ cured"/>
  </div><p className="text-xs opacity-60">Default yield 0.017 m³ is a typical 36 kg (80 lb) premix bag — check your bag. For large pours, ready-mix by the cubic metre is usually cheaper.</p>
 </ResultPanel>}</div>;
}
