import { useMemo, useState } from 'react';
import { CalcError, fmt, grid3, num, NumField, ResultPanel, SelectField, Stat } from '../../components/calc';

export default function HorsepowerCalculator() {

 const [torque,setTorque]=useState('300');const [rpm,setRpm]=useState('4000');const [unit,setUnit]=useState('lbft');
 const r=useMemo(()=>{const T=num(torque),e=num(rpm);
  if(T===null||e===null)return{error:'Enter torque and engine speed.'};
  if(T<=0||e<=0)return{error:'Torque and rpm must be positive.'};
  const lbft=unit==='lbft'?T:T*0.737562149;
  const hp=lbft*e/5252.113122;
  return{error:null,hp,kw:hp*0.745699872,ps:hp*1.013869665};},[torque,rpm,unit]);
 return(<div className="space-y-5"><div className="panel space-y-4"><div className={grid3}>
  <NumField label="Torque" value={torque} onChange={setTorque} min="0"/>
  <SelectField label="Torque unit" value={unit} onChange={setUnit} options={[{value:'lbft',label:'lb-ft'},{value:'nm',label:'N·m'}]}/>
  <NumField label="Engine speed" value={rpm} onChange={setRpm} suffix="rpm" min="0"/></div><CalcError message={r.error}/></div>
  {!r.error&&r.hp!==undefined&&(<ResultPanel copyText={`Power ${fmt(r.hp,1)} hp (${fmt(r.kw!,1)} kW)`}>
   <div className={grid3}><Stat hero label="Horsepower" value={`${fmt(r.hp,1)} hp`}/>
   <Stat label="Kilowatts" value={`${fmt(r.kw!,1)} kW`}/><Stat label="Metric PS" value={`${fmt(r.ps!,1)} PS`}/></div>
   <p className="text-xs opacity-60">hp = torque (lb-ft) × rpm ÷ 5252. This is power at that operating point, before drivetrain losses.</p></ResultPanel>)}</div>);

}
