import { useMemo, useState } from 'react';
import { CalcError, fmt, grid3, num, NumField, ResultPanel, SelectField, Stat } from '../../components/calc';
const FORMULAS={male:[['Devine',50,2.3],['Robinson',52,1.9],['Miller',56.2,1.41],['Hamwi',48,2.7]],female:[['Devine',45.5,2.3],['Robinson',49,1.7],['Miller',53.1,1.36],['Hamwi',45.5,2.2]]} as const;
export default function IdealWeightCalculator(){
 const [height,setHeight]=useState('175');const[sex,setSex]=useState<'male'|'female'>('male');
 const r=useMemo(()=>{const H=num(height);if(H===null)return{error:'Enter your height.'};if(H<100||H>250)return{error:'Height must be between 100 and 250 cm.'};
 const inches=H/2.54,over=inches-60;
 const rows=FORMULAS[sex].map(([name,base,per])=>({name,kg:base+per*over}));
 const vals=rows.map(x=>x.kg);
 return{error:null,rows,min:Math.min(...vals),max:Math.max(...vals),avg:vals.reduce((a,b)=>a+b,0)/vals.length,inches};},[height,sex]);
 return <div className="space-y-5"><div className="panel space-y-4"><div className="grid gap-4 sm:grid-cols-2">
 <NumField label="Height" value={height} onChange={setHeight} suffix="cm" min="0"/>
 <SelectField label="Formula set" value={sex} onChange={v=>setSex(v as 'male'|'female')} options={[{value:'male',label:'Male formulas'},{value:'female',label:'Female formulas'}]}/>
 </div><CalcError message={r.error}/><p className="text-sm opacity-70">Devine, Robinson, Miller and Hamwi are decades-old population estimates — not a health target. Body composition matters more than any single number.</p></div>
 {!r.error&&r.avg!==undefined&&<ResultPanel copyText={`Ideal weight estimate range ${fmt(r.min!,1)}–${fmt(r.max!,1)} kg, average ${fmt(r.avg,1)} kg`}><div className={grid3}>
 <Stat hero label="Estimate range" value={`${fmt(r.min!,1)} – ${fmt(r.max!,1)} kg`} sub={`height ${fmt(r.inches!,1)} in`}/>
 <Stat label="Average of formulas" value={`${fmt(r.avg,1)} kg`} sub={`${fmt(r.avg*2.2046226218,1)} lb`}/>
 <Stat label="Devine formula" value={`${fmt(r.rows![0].kg,1)} kg`} sub="most widely cited"/>
 </div><div className="grid gap-4 sm:grid-cols-4">{r.rows!.map(row=><Stat key={row.name} label={row.name} value={`${fmt(row.kg,1)} kg`}/>)}</div>
 </ResultPanel>}</div>;
}
