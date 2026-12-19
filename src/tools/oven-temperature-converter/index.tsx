import { useMemo, useState } from 'react';
import { CalcError, fmt, grid3, ModeTabs, num, NumField, ResultPanel, Stat } from '../../components/calc';
// Standard gas mark reference table.
const GAS: [number,number,number][]=[[0.25,110,225],[0.5,120,250],[1,140,275],[2,150,300],[3,165,325],[4,180,350],[5,190,375],[6,200,400],[7,220,425],[8,230,450],[9,240,475],[10,260,500]];
type Unit='celsius'|'fahrenheit'|'gas';
export default function OvenTemperatureConverter(){
 const [unit,setUnit]=useState<Unit>('celsius'); const [val,setVal]=useState('180');
 const r=useMemo(()=>{const v=num(val); if(v===null)return{error:'Enter a temperature.'};
  let c:number;
  if(unit==='celsius')c=v; else if(unit==='fahrenheit')c=(v-32)*5/9;
  else{const row=GAS.find(g=>g[0]===v); if(!row)return{error:'Gas mark must be one of ¼, ½, 1–10.'}; c=row[1];}
  if(c<0||c>400)return{error:'That is outside normal oven range (0–400 °C).'};
  const f=c*9/5+32;
  const nearest=GAS.reduce((p,g)=>Math.abs(g[1]-c)<Math.abs(p[1]-c)?g:p);
  return{error:null,c,f,gas:nearest[0],fan:c-20};},[unit,val]);
 return <div className="space-y-5"><div className="panel space-y-4">
  <ModeTabs value={unit} onChange={setUnit} options={[{value:'celsius',label:'Celsius'},{value:'fahrenheit',label:'Fahrenheit'},{value:'gas',label:'Gas mark'}]}/>
  <NumField label={unit==='gas'?'Gas mark':'Temperature'} value={val} onChange={setVal} suffix={unit==='celsius'?'°C':unit==='fahrenheit'?'°F':'mark'} min="0"/>
  <CalcError message={r.error}/></div>
 {!r.error&&r.c!==undefined&&<ResultPanel copyText={`${fmt(r.c,0)} °C = ${fmt(r.f!,0)} °F = gas mark ${r.gas}`}>
  <div className={grid3}>
   <Stat hero label="Oven temperature" value={`${fmt(r.c,0)} °C / ${fmt(r.f!,0)} °F`} sub={`gas mark ${r.gas}`}/>
   <Stat label="Fan oven" value={`${fmt(r.fan!,0)} °C`} sub="usual 20 °C reduction"/>
   <Stat label="Gas mark (nearest)" value={String(r.gas)} sub="standard reference table"/>
  </div><p className="text-xs opacity-60">Gas marks are a reference scale (mark 4 = 180 °C / 350 °F). Fan reduction of ~20 °C is the common guideline — follow your recipe if it states a fan temperature.</p>
 </ResultPanel>}</div>;
}
