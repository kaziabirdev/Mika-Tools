import { useMemo, useState } from 'react';
import { CalcError, fmt, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
export default function TileCalculator(){
 const [l,setL]=useState('4');const [w,setW]=useState('3');const [tl,setTl]=useState('60');const [tw,setTw]=useState('60');
 const [waste,setWaste]=useState('10');const [perBox,setPerBox]=useState('4');const [price,setPrice]=useState('25');
 const r=useMemo(()=>{const v=[l,w,tl,tw,waste,perBox,price].map(num);
  if(v.some(x=>x===null))return{error:'Fill in every field.'};
  const [L,W,TL,TW,wa,pb,p]=v as number[];
  if(L<=0||W<=0||TL<=0||TW<=0)return{error:'Room and tile dimensions must be greater than zero.'};
  if(wa<0||wa>50)return{error:'Waste allowance should be 0–50%.'};
  if(pb<1)return{error:'Tiles per box must be at least 1.'};
  if(p<0)return{error:'Price cannot be negative.'};
  const area=L*W; const tileArea=TL*TW/10000; const tiles=Math.ceil(area*(1+wa/100)/tileArea);
  const boxes=Math.ceil(tiles/pb);
  return{error:null,area,tiles,boxes,cost:boxes*p};},[l,w,tl,tw,waste,perBox,price]);
 return <div className="space-y-5"><div className="panel space-y-4"><div className={grid3}>
  <NumField label="Floor length" value={l} onChange={setL} suffix="m" min="0"/>
  <NumField label="Floor width" value={w} onChange={setW} suffix="m" min="0"/>
  <NumField label="Tile length" value={tl} onChange={setTl} suffix="cm" min="0"/>
  <NumField label="Tile width" value={tw} onChange={setTw} suffix="cm" min="0"/>
  <NumField label="Waste / cuts allowance" value={waste} onChange={setWaste} suffix="%" min="0"/>
  <NumField label="Tiles per box" value={perBox} onChange={setPerBox} suffix="tiles" min="1"/>
  <NumField label="Price per box" value={price} onChange={setPrice} suffix="$" min="0"/>
 </div><CalcError message={r.error}/></div>
 {!r.error&&r.tiles!==undefined&&<ResultPanel copyText={`Tiles: ${r.tiles} tiles, ${r.boxes} boxes, $${fmt(r.cost!)}`}>
  <div className={grid3}>
   <Stat hero label="Tiles needed" value={String(r.tiles)} sub={`including ${waste}% waste`}/>
   <Stat label="Boxes to buy" value={String(r.boxes)} sub={`$${fmt(r.cost!)} total`}/>
   <Stat label="Floor area" value={`${fmt(r.area!,1)} m²`} sub="grout joints not deducted"/>
  </div><p className="text-xs opacity-60">Straight lay: 10% waste is typical; diagonal/herringbone patterns need 15–20%. Keep a few spare tiles from the same batch for repairs.</p>
 </ResultPanel>}</div>;
}
