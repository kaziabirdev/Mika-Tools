import { useMemo, useState } from 'react';
import { CalcError, grid3, num, NumField, ResultPanel } from '../../components/calc';
const UNI: Record<string,number>={'½':0.5,'¼':0.25,'¾':0.75,'⅓':1/3,'⅔':2/3,'⅛':0.125};
function parseQty(s:string):{qty:number;rest:string}|null{
 const m=s.match(/^\s*(\d+)\s+(\d+)\/(\d+)\s*(.*)$/);
 if(m)return{qty:Number(m[1])+Number(m[2])/Number(m[3]),rest:m[4]};
 const f=s.match(/^\s*(\d+)\/(\d+)\s*(.*)$/);
 if(f)return{qty:Number(f[1])/Number(f[2]),rest:f[3]};
 const u=s.match(/^\s*(\d*)\s*([½¼¾⅓⅔⅛])\s*(.*)$/);
 if(u)return{qty:(u[1]?Number(u[1]):0)+UNI[u[2]],rest:u[3]};
 const n=s.match(/^\s*(\d+(?:\.\d+)?)\s*(.*)$/);
 if(n)return{qty:Number(n[1]),rest:n[2]};
 return null;
}
function fmtQty(x:number):string{
 if(x>=10)return String(Math.round(x*10)/10);
 const whole=Math.floor(x); const rem=x-whole;
 const dens=[2,3,4,8]; let best=''; let bestErr=1;
 for(const d of dens){const n=Math.round(rem*d);const err=Math.abs(rem-n/d);
  if(err<bestErr){bestErr=err;best=n===0?'':n===d?'FULL':`${n}/${d}`;}}
 if(bestErr>0.02)return String(Math.round(x*100)/100);
 if(best==='FULL')return String(whole+1);
 return [whole>0?String(whole):'',best].filter(Boolean).join(' ')||'0';
}
const SAMPLE='2 cups flour\n1 1/2 tsp baking powder\n1/2 tsp salt\n100 g butter\n3 eggs\n250 ml milk';
export default function RecipeScaler(){
 const [text,setText]=useState(SAMPLE); const [from,setFrom]=useState('4'); const [to,setTo]=useState('6');
 const r=useMemo(()=>{const a=num(from),b=num(to);
  if(a===null||b===null||a<=0||b<=0)return{error:'Servings must be greater than zero.'};
  const factor=b/a;
  const lines=text.split('\n').map(line=>{if(!line.trim())return line;
   const p=parseQty(line); if(!p)return line;
   return `${fmtQty(p.qty*factor)} ${p.rest}`.trim();});
  return{error:null,factor,out:lines.join('\n')};},[text,from,to]);
 return <div className="space-y-5"><div className="panel space-y-4"><div className={grid3}>
  <NumField label="Original servings" value={from} onChange={setFrom} suffix="servings" min="0"/>
  <NumField label="New servings" value={to} onChange={setTo} suffix="servings" min="0"/>
 </div>
 <label className="block"><span className="label">Ingredients (one per line, quantity first)</span>
 <textarea aria-label="Ingredients" value={text} onChange={e=>setText(e.target.value)} rows={7} className="input w-full font-mono text-sm"/></label>
 <CalcError message={r.error}/></div>
 {!r.error&&r.out!==undefined&&<ResultPanel copyText={r.out}>
  <p className="text-sm font-semibold">Scaled ×{Math.round(r.factor!*100)/100}</p>
  <pre className="whitespace-pre-wrap rounded-xl bg-neutral-50 p-4 font-mono text-sm dark:bg-neutral-800/50">{r.out}</pre>
  <p className="text-xs opacity-60">Fractions are rounded to the nearest 1/8 (or 1/3). Lines without a leading quantity are kept unchanged. Baking time and pan size do not scale linearly — check doneness early.</p>
 </ResultPanel>}</div>;
}
