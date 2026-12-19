import { useMemo, useState } from 'react';
import { CalcError, fmt, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
interface Bracket{upTo:string;rate:string}
export default function TaxBracketCalculator(){
 const [income,setIncome]=useState('100000');const[deduction,setDeduction]=useState('0');
 const [brackets,setBrackets]=useState<Bracket[]>([{upTo:'10000',rate:'10'},{upTo:'40000',rate:'20'},{upTo:'',rate:'30'}]);
 const update=(i:number,key:keyof Bracket,v:string)=>setBrackets(bs=>bs.map((b,j)=>j===i?{...b,[key]:v}:b));
 const r=useMemo(()=>{const inc=num(income),ded=num(deduction);if(inc===null||ded===null)return{error:'Enter income and deduction.'};
  if(inc<0||ded<0)return{error:'Income and deduction cannot be negative.'};
  const taxable=Math.max(0,inc-ded);let prev=0,tax=0,marginal=0;const rows:{label:string;amount:number;tax:number;rate:number}[]=[];
  for(let i=0;i<brackets.length;i++){const rate=num(brackets[i].rate);const raw=brackets[i].upTo.trim();const up=raw===''?Infinity:num(raw);
   if(rate===null||rate<0||rate>100)return{error:`Bracket ${i+1}: rate must be 0–100%.`};
   if(up===null||up<=prev)return{error:`Bracket ${i+1}: upper limit must increase (leave only the last blank for “and above”).`};
   const amount=Math.max(0,Math.min(taxable,up)-prev);const t=amount*rate/100;tax+=t;if(amount>0)marginal=rate;
   rows.push({label:`${fmt(prev,0)} – ${up===Infinity?'∞':fmt(up,0)}`,amount,tax:t,rate});prev=up;if(up===Infinity)break;}
  if(prev!==Infinity&&taxable>prev)return{error:'Add a final bracket with a blank upper limit so all income is covered.'};
  return{error:null,taxable,tax,effective:inc?tax/inc*100:0,marginal,after:inc-tax,rows};
 },[income,deduction,brackets]);
 return <div className="space-y-5"><div className="panel space-y-4">
 <div className="grid gap-4 sm:grid-cols-2"><NumField label="Annual income" value={income} onChange={setIncome} min="0"/><NumField label="Deduction / allowance" value={deduction} onChange={setDeduction} min="0"/></div>
 <p className="text-sm opacity-70">Build your own brackets — the defaults are a generic example, not any country’s tax law. Leave the last upper limit blank for “and above”.</p>
 <div className="space-y-3">{brackets.map((b,i)=><div key={i} className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
  <NumField label={`Bracket ${i+1} upper limit`} value={b.upTo} onChange={v=>update(i,'upTo',v)} placeholder={i===brackets.length-1?'blank = and above':''} min="0"/>
  <NumField label={`Bracket ${i+1} rate`} value={b.rate} onChange={v=>update(i,'rate',v)} suffix="%" min="0"/>
  <button type="button" className="chip" disabled={brackets.length<=1} onClick={()=>setBrackets(bs=>bs.filter((_,j)=>j!==i))}>Remove</button>
 </div>)}</div>
 <button type="button" className="chip" onClick={()=>setBrackets(bs=>[...bs,{upTo:'',rate:'10'}])}>Add bracket</button>
 <CalcError message={r.error}/></div>
 {!r.error&&r.tax!==undefined&&<ResultPanel copyText={`Tax ${fmt(r.tax)}, effective ${fmt(r.effective!)}%, marginal ${fmt(r.marginal!)}%`}><div className={grid3}>
 <Stat hero label="Total tax" value={fmt(r.tax)} sub={`taxable income ${fmt(r.taxable!)}`}/>
 <Stat label="Effective rate" value={`${fmt(r.effective!)}%`} sub="tax ÷ total income"/>
 <Stat label="Marginal rate" value={`${fmt(r.marginal!)}%`} sub={`after tax ${fmt(r.after!)}`}/>
 </div><div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left opacity-60"><th className="py-1">Bracket</th><th>Rate</th><th>Taxed amount</th><th>Tax</th></tr></thead>
 <tbody>{r.rows!.map((row,i)=><tr key={i} className="border-t border-neutral-200 dark:border-neutral-800"><td className="py-1">{row.label}</td><td>{fmt(row.rate)}%</td><td>{fmt(row.amount)}</td><td>{fmt(row.tax)}</td></tr>)}</tbody></table></div>
 </ResultPanel>}</div>;
}
