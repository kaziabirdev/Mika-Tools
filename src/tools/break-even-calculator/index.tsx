import { useMemo, useState } from 'react';
import { CalcError, fmt, fmtTrim, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
export default function BreakEvenCalculator(){
 const [fixed,setFixed]=useState('10000');const[variable,setVariable]=useState('20');const[price,setPrice]=useState('50');const[target,setTarget]=useState('5000');
 const r=useMemo(()=>{const F=num(fixed),V=num(variable),P=num(price),T=num(target);if(F===null||V===null||P===null||T===null)return{error:'Enter fixed costs, variable cost, price and target profit.'};
 if(F<0||V<0||P<=0)return{error:'Costs cannot be negative and price must be above 0.'};
 const contribution=P-V;if(contribution<=0)return{error:'Price must exceed variable cost per unit, otherwise you can never break even.'};
 const units=F/contribution;const targetUnits=(F+T)/contribution;
 return{error:null,contribution,margin:contribution/P*100,units,ceil:Math.ceil(units),revenue:units*P,targetUnits};},[fixed,variable,price,target]);
 return <div className="space-y-5"><div className="panel space-y-4"><div className="grid gap-4 sm:grid-cols-2">
 <NumField label="Fixed costs" value={fixed} onChange={setFixed} min="0"/><NumField label="Variable cost per unit" value={variable} onChange={setVariable} min="0"/>
 <NumField label="Selling price per unit" value={price} onChange={setPrice} min="0"/><NumField label="Target profit" value={target} onChange={setTarget}/>
 </div><CalcError message={r.error}/></div>
 {!r.error&&r.units!==undefined&&<ResultPanel copyText={`Break-even ${fmtTrim(r.units,2)} units (${r.ceil} whole units), revenue ${fmt(r.revenue!)}`}><div className={grid3}>
 <Stat hero label="Break-even units" value={fmtTrim(r.units,2)} sub={`${r.ceil} whole units`}/>
 <Stat label="Break-even revenue" value={fmt(r.revenue!)} sub={`contribution ${fmt(r.contribution!)} / unit`}/>
 <Stat label="Contribution margin" value={`${fmt(r.margin!)}%`} sub={`target profit needs ${fmtTrim(r.targetUnits!,2)} units`}/>
 </div></ResultPanel>}</div>;
}
