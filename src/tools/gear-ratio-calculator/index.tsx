import { useMemo, useState } from 'react';
import { CalcError, fmt, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';

export default function GearRatioCalculator() {

 const [ring,setRing]=useState('41');const [pinion,setPinion]=useState('10');const [trans,setTrans]=useState('1');
 const [rpm,setRpm]=useState('3000');const [tire,setTire]=useState('28');
 const r=useMemo(()=>{const R=num(ring),P=num(pinion),tr=num(trans),e=num(rpm),t=num(tire);
  if([R,P,tr,e,t].some(v=>v===null))return{error:'Fill in every field.'};
  if([R,P,tr,e,t].some(v=>v!<=0))return{error:'All values must be positive.'};
  const ratio=R!/P!,overall=ratio*tr!,wheelRpm=e!/overall;
  const mph=wheelRpm*Math.PI*t!*60/63360;
  return{error:null,ratio,overall,wheelRpm,mph,kmh:mph*1.609344};},[ring,pinion,trans,rpm,tire]);
 return(<div className="space-y-5"><div className="panel space-y-4"><div className={grid3}>
  <NumField label="Ring gear teeth" value={ring} onChange={setRing} min="0"/><NumField label="Pinion teeth" value={pinion} onChange={setPinion} min="0"/>
  <NumField label="Transmission gear ratio" value={trans} onChange={setTrans} suffix=":1" min="0"/>
  <NumField label="Engine speed" value={rpm} onChange={setRpm} suffix="rpm" min="0"/><NumField label="Tire diameter" value={tire} onChange={setTire} suffix="in" min="0"/>
  </div><CalcError message={r.error}/></div>
  {!r.error&&r.ratio!==undefined&&(<ResultPanel copyText={`Axle ratio ${fmt(r.ratio,2)}:1, overall ${fmt(r.overall!,2)}:1, speed ${fmt(r.mph!,1)} mph at given rpm`}>
   <div className={grid3}><Stat hero label="Axle gear ratio" value={`${fmt(r.ratio,2)}:1`} sub={`overall ${fmt(r.overall!,2)}:1 with transmission`}/>
   <Stat label="Wheel speed" value={`${fmt(r.wheelRpm!,0)} rpm`}/><Stat label="Road speed" value={`${fmt(r.mph!,1)} mph`} sub={`${fmt(r.kmh!,1)} km/h`}/></div>
   <p className="text-xs opacity-60">Ignores torque-converter slip and tire deflection; use the loaded tire diameter for best accuracy.</p></ResultPanel>)}</div>);

}
