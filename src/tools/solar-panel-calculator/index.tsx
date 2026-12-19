import { useMemo, useState } from 'react';
import { CalcError, fmt, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';

export default function SolarPanelCalculator() {

 const [monthly,setMonthly]=useState('900');const [sun,setSun]=useState('5');const [panelW,setPanelW]=useState('400');
 const [eff,setEff]=useState('80');const [price,setPrice]=useState('0.15');
 const r=useMemo(()=>{const m=num(monthly),s=num(sun),w=num(panelW),e=num(eff),p=num(price);
  if([m,s,w,e,p].some(v=>v===null))return{error:'Fill in every field.'};
  if(m!<=0||s!<=0||s!>24||w!<=0||e!<=0||e!>100||p!<0)return{error:'Check values — sun hours 0–24, system efficiency 0–100%.'};
  const kwNeeded=m!/(30*s!*e!/100);
  const panels=Math.ceil(kwNeeded*1000/w!);
  const production=panels*w!/1000*s!*30*e!/100;
  return{error:null,kwNeeded,panels,systemKw:panels*w!/1000,production,saving:production*p!,coverage:production/m!*100};},
  [monthly,sun,panelW,eff,price]);
 return(<div className="space-y-5"><div className="panel space-y-4"><div className={grid3}>
  <NumField label="Monthly electricity use" value={monthly} onChange={setMonthly} suffix="kWh" min="0"/>
  <NumField label="Peak sun hours per day" value={sun} onChange={setSun} suffix="h" min="0"/>
  <NumField label="Panel wattage" value={panelW} onChange={setPanelW} suffix="W" min="0"/>
  <NumField label="System efficiency" value={eff} onChange={setEff} suffix="%" min="0"/>
  <NumField label="Electricity price per kWh" value={price} onChange={setPrice} min="0"/></div><CalcError message={r.error}/></div>
  {!r.error&&r.panels!==undefined&&(<ResultPanel copyText={`Solar estimate: ${r.panels} panels (${fmt(r.systemKw!,1)} kW), ~${fmt(r.production!,0)} kWh/month, saving ~${fmt(r.saving!)}/month`}>
   <div className={grid3}><Stat hero label="Panels needed" value={`${r.panels}`} sub={`${fmt(r.systemKw!,2)} kW system (need ${fmt(r.kwNeeded!,2)} kW)`}/>
   <Stat label="Estimated production" value={`${fmt(r.production!,0)} kWh/mo`} sub={`${fmt(r.coverage!,0)}% of your use`}/>
   <Stat label="Estimated saving" value={`${fmt(r.saving!)}/mo`} sub={`${fmt(r.saving!*12)}/year`}/></div>
   <p className="text-xs opacity-60">Estimate only — real output depends on roof angle, shading, season and location. Use your local peak-sun-hours figure.</p></ResultPanel>)}</div>);

}
