import { useMemo, useState } from 'react';
import { CalcError, fmt, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';

export default function TripBudgetCalculator() {

 const [days,setDays]=useState('5');const [travelers,setTravelers]=useState('2');const [flight,setFlight]=useState('350');
 const [hotel,setHotel]=useState('140');const [food,setFood]=useState('60');const [transport,setTransport]=useState('200');const [activities,setActivities]=useState('300');
 const r=useMemo(()=>{const d=num(days),t=num(travelers),fl=num(flight),ho=num(hotel),fo=num(food),tr=num(transport),ac=num(activities);
  if([d,t,fl,ho,fo,tr,ac].some(v=>v===null))return{error:'Fill in every field.'};
  if(d!<=0||t!<=0||[fl,ho,fo,tr,ac].some(v=>v!<0))return{error:'Days and travelers must be positive; costs cannot be negative.'};
  const flights=fl!*t!,lodging=ho!*d!,foodTotal=fo!*t!*d!,total=flights+lodging+foodTotal+tr!+ac!;
  return{error:null,flights,lodging,foodTotal,total,perPerson:total/t!,perDay:total/d!};},
  [days,travelers,flight,hotel,food,transport,activities]);
 return(<div className="space-y-5"><div className="panel space-y-4"><div className={grid3}>
  <NumField label="Trip length" value={days} onChange={setDays} suffix="days/nights" min="1"/><NumField label="Travelers" value={travelers} onChange={setTravelers} min="1"/>
  <NumField label="Flights per person" value={flight} onChange={setFlight} min="0"/><NumField label="Hotel per night (total)" value={hotel} onChange={setHotel} min="0"/>
  <NumField label="Food per person per day" value={food} onChange={setFood} min="0"/><NumField label="Local transport (total)" value={transport} onChange={setTransport} min="0"/>
  <NumField label="Activities & shopping (total)" value={activities} onChange={setActivities} min="0"/></div><CalcError message={r.error}/></div>
  {!r.error&&r.total!==undefined&&(<ResultPanel copyText={`Trip budget ${fmt(r.total)} total, ${fmt(r.perPerson!)} per person, ${fmt(r.perDay!)}/day`}>
   <div className={grid3}><Stat hero label="Total trip budget" value={fmt(r.total)} sub={`flights ${fmt(r.flights!)} · hotel ${fmt(r.lodging!)} · food ${fmt(r.foodTotal!)}`}/>
   <Stat label="Per person" value={fmt(r.perPerson!)}/><Stat label="Per day" value={fmt(r.perDay!)}/></div></ResultPanel>)}</div>);

}
