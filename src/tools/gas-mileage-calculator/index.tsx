import { useMemo, useState } from 'react';
import { CalcError, fmt, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';

export default function GasMileageCalculator() {

 const [miles,setMiles]=useState('320');const [gallons,setGallons]=useState('10');const [price,setPrice]=useState('3.50');
 const r=useMemo(()=>{const m=num(miles),g=num(gallons),p=num(price);
  if(m===null||g===null||p===null)return{error:'Enter miles driven, fuel used and price.'};
  if(m<=0||g<=0||p<0)return{error:'Miles and fuel must be positive.'};
  const mpg=m/g,cost=g*p;
  return{error:null,mpg,cost,perMile:cost/m,l100:235.214583/mpg,kmL:mpg*0.425143707};},[miles,gallons,price]);
 return(<div className="space-y-5"><div className="panel space-y-4"><div className={grid3}>
  <NumField label="Miles driven" value={miles} onChange={setMiles} suffix="mi" min="0"/><NumField label="Fuel used" value={gallons} onChange={setGallons} suffix="gal" min="0"/>
  <NumField label="Price per gallon" value={price} onChange={setPrice} min="0"/></div><CalcError message={r.error}/></div>
  {!r.error&&r.mpg!==undefined&&(<ResultPanel copyText={`Fuel economy ${fmt(r.mpg,1)} mpg (${fmt(r.l100!,2)} L/100km), trip cost ${fmt(r.cost!)}`}>
   <div className={grid3}><Stat hero label="Fuel economy" value={`${fmt(r.mpg,1)} mpg`} sub={`${fmt(r.kmL!,2)} km/L · ${fmt(r.l100!,2)} L/100km`}/>
   <Stat label="Trip fuel cost" value={fmt(r.cost!)}/><Stat label="Cost per mile" value={fmt(r.perMile!,3)}/></div>
   <p className="text-xs opacity-60">Tip: fill the tank, reset the trip meter, then enter miles and gallons at the next fill-up for an accurate reading.</p></ResultPanel>)}</div>);

}
