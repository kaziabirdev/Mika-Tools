import { useMemo, useState } from 'react';
import { CalcError, fmt, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';

export default function WeddingBudgetCalculator() {

 const [venue,setVenue]=useState('8000');const [catering,setCatering]=useState('12000');const [photo,setPhoto]=useState('2500');
 const [attire,setAttire]=useState('2000');const [flowers,setFlowers]=useState('1500');const [music,setMusic]=useState('1200');
 const [rings,setRings]=useState('1500');const [misc,setMisc]=useState('2000');const [guests,setGuests]=useState('100');const [cont,setCont]=useState('10');
 const r=useMemo(()=>{const parts=[venue,catering,photo,attire,flowers,music,rings,misc].map(num);const G=num(guests),c=num(cont);
  if(parts.some(v=>v===null)||G===null||c===null)return{error:'Fill in every field (use 0 for categories you skip).'};
  if(parts.some(v=>v!<0)||G<=0||c<0)return{error:'Costs cannot be negative and guests must be at least 1.'};
  const subtotal=parts.reduce((a,b)=>a!+b!,0)!,buffer=subtotal*c/100,total=subtotal+buffer;
  const biggest=Math.max(...parts.map(v=>v!));
  return{error:null,subtotal,buffer,total,perGuest:total/G,biggestPct:subtotal?biggest/subtotal*100:0};},
  [venue,catering,photo,attire,flowers,music,rings,misc,guests,cont]);
 const F:[string,string,(v:string)=>void][]=[['Venue',venue,setVenue],['Catering & cake',catering,setCatering],['Photography & video',photo,setPhoto],
  ['Attire & beauty',attire,setAttire],['Flowers & decor',flowers,setFlowers],['Music & entertainment',music,setMusic],['Rings',rings,setRings],['Everything else',misc,setMisc]];
 return(<div className="space-y-5"><div className="panel space-y-4"><div className={grid3}>
  {F.map(([l,v,s])=><NumField key={l} label={l} value={v} onChange={s} min="0"/>)}
  <NumField label="Number of guests" value={guests} onChange={setGuests} min="1"/>
  <NumField label="Contingency buffer" value={cont} onChange={setCont} suffix="%" min="0"/></div><CalcError message={r.error}/></div>
  {!r.error&&r.total!==undefined&&(<ResultPanel copyText={`Wedding budget total ${fmt(r.total)} incl. contingency; ${fmt(r.perGuest!)} per guest`}>
   <div className={grid3}><Stat hero label="Total budget" value={fmt(r.total)} sub={`subtotal ${fmt(r.subtotal!)} + contingency ${fmt(r.buffer!)}`}/>
   <Stat label="Cost per guest" value={fmt(r.perGuest!)}/><Stat label="Largest category share" value={`${fmt(r.biggestPct!,1)}%`} sub="of the subtotal"/></div></ResultPanel>)}</div>);

}
