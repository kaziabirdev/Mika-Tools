import { useMemo, useState } from 'react';
import { CalcError, fmt, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
export default function DepreciationCalculator(){
 const [cost,setCost]=useState('10000');const[salvage,setSalvage]=useState('1000');const[life,setLife]=useState('5');const[rate,setRate]=useState('20');
 const r=useMemo(()=>{const C=num(cost),S=num(salvage),L=num(life),R=num(rate);if(C===null||S===null||L===null||R===null)return{error:'Enter cost, salvage value, life and declining rate.'};
 if(C<0||S<0||S>C)return{error:'Salvage value must be between 0 and cost.'};if(L<=0||!Number.isInteger(L))return{error:'Useful life must be a whole number of years above 0.'};
 if(R<0||R>100)return{error:'Declining-balance rate must be 0–100%.'};
 const straight=(C-S)/L;let book=C;const rows=[] as {year:number;straightBook:number;declining:number;decliningBook:number}[];
 for(let y=1;y<=L;y++){const dep=Math.min(book-S,book*R/100);book-=dep;rows.push({year:y,straightBook:C-straight*y,declining:dep,decliningBook:book});}
 return{error:null,straight,total:C-S,decliningBook:book,rows};},[cost,salvage,life,rate]);
 return <div className="space-y-5"><div className="panel space-y-4"><div className="grid gap-4 sm:grid-cols-2">
 <NumField label="Asset cost" value={cost} onChange={setCost} min="0"/><NumField label="Salvage value" value={salvage} onChange={setSalvage} min="0"/>
 <NumField label="Useful life" value={life} onChange={setLife} suffix="years" min="0"/><NumField label="Declining-balance rate" value={rate} onChange={setRate} suffix="%" min="0"/>
 </div><CalcError message={r.error}/></div>
 {!r.error&&r.straight!==undefined&&<ResultPanel copyText={`Straight-line ${fmt(r.straight)}/year; declining book value ${fmt(r.decliningBook!)}`}><div className={grid3}>
 <Stat hero label="Straight-line / year" value={fmt(r.straight)} sub={`total depreciable ${fmt(r.total!)}`}/>
 <Stat label="Declining book value" value={fmt(r.decliningBook!)} sub="after the full life, floored at salvage"/>
 <Stat label="Straight-line book value" value={fmt(r.rows![r.rows!.length-1].straightBook)} sub="equals salvage value"/>
 </div><div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left opacity-60"><th className="py-1">Year</th><th>Straight-line book</th><th>Declining charge</th><th>Declining book</th></tr></thead>
 <tbody>{r.rows!.map(row=><tr key={row.year} className="border-t border-neutral-200 dark:border-neutral-800"><td className="py-1">{row.year}</td><td>{fmt(row.straightBook)}</td><td>{fmt(row.declining)}</td><td>{fmt(row.decliningBook)}</td></tr>)}</tbody></table></div>
 </ResultPanel>}</div>;
}
