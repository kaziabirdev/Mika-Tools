import { useMemo, useState } from 'react';
import { CalcError, fmt, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
export default function MarkupMarginCalculator(){
 const [cost,setCost]=useState('80');const[price,setPrice]=useState('100');const[desired,setDesired]=useState('50');
 const r=useMemo(()=>{const C=num(cost),P=num(price),D=num(desired);if(C===null||P===null||D===null)return{error:'Enter cost, selling price and desired markup.'};
 if(C<=0||P<0)return{error:'Cost must be above 0 and price cannot be negative.'};if(D<-100)return{error:'Desired markup cannot be below −100%.'};
 const profit=P-C;return{error:null,profit,margin:P?profit/P*100:0,markup:profit/C*100,desiredPrice:C*(1+D/100),desiredMargin:D/(100+D)*100};},[cost,price,desired]);
 return <div className="space-y-5"><div className="panel space-y-4"><div className="grid gap-4 sm:grid-cols-3">
 <NumField label="Cost" value={cost} onChange={setCost} min="0"/><NumField label="Selling price" value={price} onChange={setPrice} min="0"/><NumField label="Desired markup" value={desired} onChange={setDesired} suffix="%"/>
 </div><CalcError message={r.error}/><p className="text-sm opacity-70">Markup is profit ÷ cost; margin is profit ÷ price. They are not the same number.</p></div>
 {!r.error&&r.profit!==undefined&&<ResultPanel copyText={`Profit ${fmt(r.profit)}, margin ${fmt(r.margin!)}%, markup ${fmt(r.markup!)}%`}><div className={grid3}>
 <Stat hero label="Gross profit" value={fmt(r.profit)} sub="price − cost"/>
 <Stat label="Margin" value={`${fmt(r.margin!)}%`} sub="profit ÷ price"/>
 <Stat label="Markup" value={`${fmt(r.markup!)}%`} sub="profit ÷ cost"/>
 </div><p className="text-sm opacity-70">At your desired markup, price would be <strong>{fmt(r.desiredPrice!)}</strong> (margin {fmt(r.desiredMargin!)}%).</p></ResultPanel>}</div>;
}
