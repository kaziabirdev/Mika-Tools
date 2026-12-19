import { useMemo, useState } from 'react';
import { CalcError, fmt, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';

export default function MovingCostCalculator() {

 const [distance,setDistance]=useState('500');const [truck,setTruck]=useState('400');const [mpg,setMpg]=useState('15');
 const [fuelPrice,setFuelPrice]=useState('3.50');const [helpers,setHelpers]=useState('2');const [hours,setHours]=useState('4');
 const [hourly,setHourly]=useState('35');const [packing,setPacking]=useState('200');
 const r=useMemo(()=>{const d=num(distance),tr=num(truck),m=num(mpg),fp=num(fuelPrice),h=num(helpers),hr=num(hours),rate=num(hourly),pk=num(packing);
  if([d,tr,m,fp,h,hr,rate,pk].some(v=>v===null))return{error:'Fill in every field.'};
  if(d!<0||tr!<0||m!<=0||fp!<0||h!<0||hr!<0||rate!<0||pk!<0)return{error:'Values cannot be negative and fuel economy must be positive.'};
  const fuel=d!/m!*fp!,labor=h!*hr!*rate!,total=tr!+fuel+labor+pk!;
  return{error:null,fuel,labor,total};},[distance,truck,mpg,fuelPrice,helpers,hours,hourly,packing]);
 return(<div className="space-y-5"><div className="panel space-y-4"><div className={grid3}>
  <NumField label="Distance" value={distance} onChange={setDistance} suffix="miles" min="0"/><NumField label="Truck / mover base fee" value={truck} onChange={setTruck} min="0"/>
  <NumField label="Truck fuel economy" value={mpg} onChange={setMpg} suffix="mpg" min="0"/><NumField label="Fuel price per gallon" value={fuelPrice} onChange={setFuelPrice} min="0"/>
  <NumField label="Helpers" value={helpers} onChange={setHelpers} min="0"/><NumField label="Hours of help" value={hours} onChange={setHours} suffix="hours" min="0"/>
  <NumField label="Helper rate per hour" value={hourly} onChange={setHourly} min="0"/><NumField label="Packing supplies" value={packing} onChange={setPacking} min="0"/>
  </div><CalcError message={r.error}/></div>
  {!r.error&&r.total!==undefined&&(<ResultPanel copyText={`Estimated moving cost ${fmt(r.total)} (fuel ${fmt(r.fuel!)}, labor ${fmt(r.labor!)})`}>
   <div className={grid3}><Stat hero label="Estimated total" value={fmt(r.total)}/><Stat label="Fuel" value={fmt(r.fuel!)}/><Stat label="Labor" value={fmt(r.labor!)}/></div>
   <p className="text-xs opacity-60">Planning estimate from your own inputs — get quotes for an exact price; tolls, insurance and storage are not included.</p></ResultPanel>)}</div>);

}
