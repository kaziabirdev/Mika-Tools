import { useMemo, useState } from 'react';
import { CalcError, fmt, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
export default function WallpaperCalculator(){
 const [l,setL]=useState('5');const [h,setH]=useState('2.7');const [rw,setRw]=useState('0.53');
 const [rl,setRl]=useState('10.05');const [repeat,setRepeat]=useState('0');const [price,setPrice]=useState('30');
 const r=useMemo(()=>{const v=[l,h,rw,rl,repeat,price].map(num);
  if(v.some(x=>x===null))return{error:'Fill in every field.'};
  const [L,H,RW,RL,rep,p]=v as number[];
  if(L<=0||H<=0||RW<=0||RL<=0)return{error:'Wall and roll dimensions must be greater than zero.'};
  if(rep<0||rep>200)return{error:'Pattern repeat should be 0–200 cm.'};
  if(p<0)return{error:'Price cannot be negative.'};
  const strips=Math.ceil(L/RW);
  const stripLen=H+0.1+(rep>0?Math.ceil(H*100/rep)*rep/100-H:0);
  const perRoll=Math.floor(RL/stripLen);
  if(perRoll<1)return{error:'One strip is longer than a whole roll — check dimensions.'};
  const rolls=Math.ceil(strips/perRoll);
  return{error:null,strips,stripLen,perRoll,rolls,cost:rolls*p};},[l,h,rw,rl,repeat,price]);
 return <div className="space-y-5"><div className="panel space-y-4"><div className={grid3}>
  <NumField label="Wall length (total)" value={l} onChange={setL} suffix="m" min="0"/>
  <NumField label="Wall height" value={h} onChange={setH} suffix="m" min="0"/>
  <NumField label="Roll width" value={rw} onChange={setRw} suffix="m" min="0"/>
  <NumField label="Roll length" value={rl} onChange={setRl} suffix="m" min="0"/>
  <NumField label="Pattern repeat" value={repeat} onChange={setRepeat} suffix="cm" min="0"/>
  <NumField label="Price per roll" value={price} onChange={setPrice} suffix="$" min="0"/>
 </div><CalcError message={r.error}/></div>
 {!r.error&&r.rolls!==undefined&&<ResultPanel copyText={`Wallpaper: ${r.rolls} rolls (${r.strips} strips), $${fmt(r.cost!)}`}>
  <div className={grid3}>
   <Stat hero label="Rolls to buy" value={String(r.rolls)} sub={`$${fmt(r.cost!)} total`}/>
   <Stat label="Strips needed" value={String(r.strips)} sub={`${fmt(r.stripLen!,2)} m per strip incl. trimming`}/>
   <Stat label="Strips per roll" value={String(r.perRoll)} sub="pattern repeat accounted"/>
  </div><p className="text-xs opacity-60">Strip method: doors/windows are not deducted (offcuts usually cover above/below them). Buy all rolls from the same batch number.</p>
 </ResultPanel>}</div>;
}
