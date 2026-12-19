import { useMemo, useState } from 'react';
import { CalcError, fmt, grid3, num, NumField, ResultPanel, SelectField, Stat } from '../../components/calc';
function clock(sec:number){sec=Math.round(sec);const h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),s=sec%60;return h?`${h}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`:`${m}:${String(s).padStart(2,'0')}`;}
export default function PaceCalculator(){
 const [distance,setDistance]=useState('10');const[unit,setUnit]=useState('km');const[hh,setHh]=useState('0');const[mm,setMm]=useState('50');const[ss,setSs]=useState('0');const[target,setTarget]=useState('42.195');
 const r=useMemo(()=>{const D=num(distance),H=num(hh),M=num(mm),S=num(ss),T=num(target);
 if(D===null||H===null||M===null||S===null||T===null)return{error:'Enter distance, time and target distance.'};
 if(D<=0||T<=0)return{error:'Distances must be above 0.'};if(H<0||M<0||S<0||M>=60||S>=60)return{error:'Time parts must be non-negative; minutes and seconds below 60.'};
 const total=H*3600+M*60+S;if(total<=0)return{error:'Time must be above zero.'};
 const km=unit==='km'?D:D*1.609344;const paceKm=total/km;const targetKm=unit==='km'?T:T*1.609344;
 return{error:null,paceKm,paceMi:paceKm*1.609344,speed:km/(total/3600),finish:paceKm*targetKm};},[distance,unit,hh,mm,ss,target]);
 return <div className="space-y-5"><div className="panel space-y-4"><div className="grid gap-4 sm:grid-cols-3">
 <NumField label="Distance" value={distance} onChange={setDistance} min="0"/>
 <SelectField label="Distance unit" value={unit} onChange={setUnit} options={[{value:'km',label:'Kilometres'},{value:'mi',label:'Miles'}]}/>
 <NumField label="Target distance (same unit)" value={target} onChange={setTarget} min="0"/>
 <NumField label="Hours" value={hh} onChange={setHh} min="0"/><NumField label="Minutes" value={mm} onChange={setMm} min="0"/><NumField label="Seconds" value={ss} onChange={setSs} min="0"/>
 </div><CalcError message={r.error}/></div>
 {!r.error&&r.paceKm!==undefined&&<ResultPanel copyText={`Pace ${clock(r.paceKm)}/km (${clock(r.paceMi!)}/mi), speed ${fmt(r.speed!)} km/h`}><div className={grid3}>
 <Stat hero label="Pace per km" value={`${clock(r.paceKm)} /km`} sub={`${clock(r.paceMi!)} /mi`}/>
 <Stat label="Speed" value={`${fmt(r.speed!)} km/h`} sub={`${fmt(r.speed!/1.609344)} mph`}/>
 <Stat label="Projected finish" value={clock(r.finish!)} sub="at the same pace, target distance"/>
 </div></ResultPanel>}</div>;
}
