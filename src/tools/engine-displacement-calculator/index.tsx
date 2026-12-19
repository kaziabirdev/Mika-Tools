import { useMemo, useState } from 'react';
import { CalcError, fmt, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';

export default function EngineDisplacementCalculator() {

 const [bore,setBore]=useState('86');const [stroke,setStroke]=useState('86');const [cyl,setCyl]=useState('4');
 const r=useMemo(()=>{const b=num(bore),s=num(stroke),c=num(cyl);
  if(b===null||s===null||c===null)return{error:'Enter bore, stroke and cylinders.'};
  if(b<=0||s<=0||c<1||c>24)return{error:'Bore and stroke must be positive; cylinders 1–24.'};
  const cc=Math.PI/4*b*b*s*c/1000;
  return{error:null,cc,liters:cc/1000,cubicIn:cc*0.0610237441,perCyl:cc/c,ratio:b/s};},[bore,stroke,cyl]);
 return(<div className="space-y-5"><div className="panel space-y-4"><div className={grid3}>
  <NumField label="Cylinder bore" value={bore} onChange={setBore} suffix="mm" min="0"/><NumField label="Piston stroke" value={stroke} onChange={setStroke} suffix="mm" min="0"/>
  <NumField label="Cylinders" value={cyl} onChange={setCyl} min="1"/></div><CalcError message={r.error}/></div>
  {!r.error&&r.cc!==undefined&&(<ResultPanel copyText={`Engine displacement ${fmt(r.cc,0)} cc (${fmt(r.liters!,2)} L, ${fmt(r.cubicIn!,1)} cu in)`}>
   <div className={grid3}><Stat hero label="Displacement" value={`${fmt(r.cc,0)} cc`} sub={`${fmt(r.liters!,2)} litres · ${fmt(r.cubicIn!,1)} cubic inches`}/>
   <Stat label="Per cylinder" value={`${fmt(r.perCyl!,0)} cc`}/><Stat label="Bore/stroke ratio" value={fmt(r.ratio!,3)} sub={r.ratio!>1?'oversquare':r.ratio!<1?'undersquare':'square'}/></div></ResultPanel>)}</div>);

}
