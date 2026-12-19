import { useState } from 'react';
import { fmt, grid3, num, ResultPanel, Stat } from '../../components/calc';
export default function NetWorthCalculator() {
  const [assets,setAssets]=useState([{name:'Cash & bank',value:'10000'},{name:'Investments',value:'25000'},{name:'Home / property',value:'200000'}]);
  const [liabs,setLiabs]=useState([{name:'Mortgage',value:'150000'},{name:'Credit cards',value:'2000'}]);
  const sum=(rows:{value:string}[])=>rows.reduce((s,r)=>s+(num(r.value)??0),0);
  const A=sum(assets),L=sum(liabs),net=A-L;
  const editor=(rows:{name:string;value:string}[],set:typeof setAssets,title:string)=>(
    <div className="space-y-2"><p className="label">{title}</p>
      {rows.map((r,i)=>(<div key={i} className="flex gap-2">
        <input aria-label={`${title} name ${i+1}`} className="input flex-1" value={r.name} onChange={e=>set(rows.map((x,j)=>j===i?{...x,name:e.target.value}:x))} />
        <input aria-label={`${title} value ${i+1}`} type="number" className="input w-36" value={r.value} onChange={e=>set(rows.map((x,j)=>j===i?{...x,value:e.target.value}:x))} />
        <button type="button" className="chip" aria-label={`Remove ${r.name}`} onClick={()=>set(rows.filter((_,j)=>j!==i))}>✕</button>
      </div>))}
      <button type="button" className="chip" onClick={()=>set([...rows,{name:'',value:'0'}])}>+ Add row</button>
    </div>);
  return (<div className="space-y-5">
    <div className="panel space-y-5">{editor(assets,setAssets,'Assets')}{editor(liabs,setLiabs,'Liabilities')}</div>
    <ResultPanel copyText={`Net worth ${fmt(net)} (assets ${fmt(A)}, liabilities ${fmt(L)})`}>
      <div className={grid3}>
        <Stat hero label="Net worth" value={fmt(net)} />
        <Stat label="Total assets" value={fmt(A)} />
        <Stat label="Total liabilities" value={fmt(L)} sub={A>0?`debt is ${fmt(L/A*100)}% of assets`:undefined} />
      </div>
      <p className="text-xs opacity-60">Use realistic current values. Property and vehicle values are estimates until sold.</p>
    </ResultPanel></div>);
}
