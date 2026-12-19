import { useMemo, useState } from 'react';
import { CalcError, fmt, grid3, num, NumField, ResultPanel, SelectField, Stat } from '../../components/calc';
export default function BondYieldCalculator(){
 const [face,setFace]=useState('1000');const[price,setPrice]=useState('950');const[coupon,setCoupon]=useState('5');const[years,setYears]=useState('5');const[freq,setFreq]=useState('1');
 const r=useMemo(()=>{const F=num(face),P=num(price),C=num(coupon),Y=num(years),M=Number(freq);
 if(F===null||P===null||C===null||Y===null)return{error:'Enter face value, price, coupon rate and years to maturity.'};
 if(F<=0||P<=0||C<0||Y<=0)return{error:'Face, price and years must be above 0; coupon cannot be negative.'};
 const annual=F*C/100,current=annual/P*100;
 const approx=(annual+(F-P)/Y)/((F+P)/2)*100;
 const n=Math.round(Y*M),pay=annual/M;
 const pv=(y:number)=>{let s=0;for(let i=1;i<=n;i++)s+=pay/Math.pow(1+y,i);return s+F/Math.pow(1+y,n);};
 let lo=-0.9,hi=10;for(let i=0;i<200;i++){const mid=(lo+hi)/2;if(pv(mid)>P)lo=mid;else hi=mid;}
 const exact=(Math.pow(1+(lo+hi)/2,M)-1)*100;
 return{error:null,annual,current,approx,exact,premium:P-F};},[face,price,coupon,years,freq]);
 return <div className="space-y-5"><div className="panel space-y-4"><div className="grid gap-4 sm:grid-cols-2">
 <NumField label="Face (par) value" value={face} onChange={setFace} min="0"/><NumField label="Market price" value={price} onChange={setPrice} min="0"/>
 <NumField label="Coupon rate" value={coupon} onChange={setCoupon} suffix="%" min="0"/><NumField label="Years to maturity" value={years} onChange={setYears} suffix="years" min="0"/>
 <SelectField label="Coupon frequency" value={freq} onChange={setFreq} options={[{value:'1',label:'Annual'},{value:'2',label:'Semiannual'},{value:'4',label:'Quarterly'},{value:'12',label:'Monthly'}]}/>
 </div><CalcError message={r.error}/><p className="text-sm opacity-70">Approximate YTM uses the standard shortcut formula and is labelled as an approximation; the solved YTM discounts every coupon exactly. Neither is investment advice.</p></div>
 {!r.error&&r.current!==undefined&&<ResultPanel copyText={`Current yield ${fmt(r.current)}%, approx YTM ${fmt(r.approx!)}%, solved YTM ${fmt(r.exact!)}%`}><div className={grid3}>
 <Stat hero label="Current yield" value={`${fmt(r.current)}%`} sub={`annual coupon ${fmt(r.annual!)}`}/>
 <Stat label="Approx. yield to maturity" value={`${fmt(r.approx!)}%`} sub="shortcut formula (approximation)"/>
 <Stat label="Solved YTM" value={`${fmt(r.exact!)}%`} sub={r.premium!>0?'trading at a premium':r.premium!<0?'trading at a discount':'trading at par'}/>
 </div></ResultPanel>}</div>;
}
