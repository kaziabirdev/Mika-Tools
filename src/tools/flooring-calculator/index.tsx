import { useMemo, useState } from 'react';
import { CalcError, fmt, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
export default function FlooringCalculator(){
 const [l,setL]=useState('5');const [w,setW]=useState('4');const [pl,setPl]=useState('120');const [pw,setPw]=useState('20');
 const [waste,setWaste]=useState('10');const [perBox,setPerBox]=useState('8');const [price,setPrice]=useState('40');
 const r=useMemo(()=>{const v=[l,w,pl,pw,waste,perBox,price].map(num);
  if(v.some(x=>x===null))return{error:'Fill in every field.'};
  const [L,W,PL,PW,wa,pb,p]=v as number[];
  if(L<=0||W<=0||PL<=0||PW<=0)return{error:'Room and plank dimensions must be greater than zero.'};
  if(wa<0||wa>50)return{error:'Waste allowance should be 0–50%.'};
  if(pb<1)return{error:'Planks per box must be at least 1.'};
  if(p<0)return{error:'Price cannot be negative.'};
  const area=L*W; const plankArea=PL*PW/10000;
  const planks=Math.ceil(area*(1+wa/100)/plankArea); const boxes=Math.ceil(planks/pb);
  return{error:null,area,planks,boxes,cost:boxes*p,perM2:p/(pb*plankArea)};},[l,w,pl,pw,waste,perBox,price]);
 return <div className="space-y-5"><div className="panel space-y-4"><div className={grid3}>
  <NumField label="Room length" value={l} onChange={setL} suffix="m" min="0"/>
  <NumField label="Room width" value={w} onChange={setW} suffix="m" min="0"/>
  <NumField label="Plank length" value={pl} onChange={setPl} suffix="cm" min="0"/>
  <NumField label="Plank width" value={pw} onChange={setPw} suffix="cm" min="0"/>
  <NumField label="Waste allowance" value={waste} onChange={setWaste} suffix="%" min="0"/>
  <NumField label="Planks per box" value={perBox} onChange={setPerBox} suffix="planks" min="1"/>
  <NumField label="Price per box" value={price} onChange={setPrice} suffix="$" min="0"/>
 </div><CalcError message={r.error}/></div>
 {!r.error&&r.planks!==undefined&&<ResultPanel copyText={`Flooring: ${r.boxes} boxes (${r.planks} planks), $${fmt(r.cost!)}`}>
  <div className={grid3}>
   <Stat hero label="Boxes to buy" value={String(r.boxes)} sub={`$${fmt(r.cost!)} total`}/>
   <Stat label="Planks needed" value={String(r.planks)} sub={`including ${waste}% waste`}/>
   <Stat label="Room area" value={`${fmt(r.area!,1)} m²`} sub={`$${fmt(r.perM2!)}/m² material`}/>
  </div><p className="text-xs opacity-60">Laminate/vinyl plank estimate. Add underlay and skirting separately; leave the manufacturer's expansion gap around walls.</p>
 </ResultPanel>}</div>;
}
