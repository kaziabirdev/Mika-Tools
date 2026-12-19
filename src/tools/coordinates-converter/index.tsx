import { useMemo, useState } from 'react';
import { CalcError, fmt, fmtTrim, grid2, ModeTabs, num, NumField, ResultPanel, SelectField, Stat } from '../../components/calc';
function toDms(v:number,pos:string,neg:string){const hemi=v<0?neg:pos;const a=Math.abs(v);let d=Math.floor(a);let mFloat=(a-d)*60;let m=Math.floor(mFloat);let s=(mFloat-m)*60;
 if(s>=59.9999995){s=0;m++;} if(m===60){m=0;d++;} return `${d}° ${m}′ ${fmt(s,2)}″ ${hemi}`;}
export default function CoordinatesConverter(){
 const [mode,setMode]=useState<'decimal'|'dms'>('decimal');
 const [lat,setLat]=useState('23.8103');const[lon,setLon]=useState('90.4125');
 const [latD,setLatD]=useState('23');const[latM,setLatM]=useState('48');const[latS,setLatS]=useState('37.08');const[latH,setLatH]=useState('N');
 const [lonD,setLonD]=useState('90');const[lonM,setLonM]=useState('24');const[lonS,setLonS]=useState('45');const[lonH,setLonH]=useState('E');
 const r=useMemo(()=>{
  if(mode==='decimal'){const la=num(lat),lo=num(lon);if(la===null||lo===null)return{error:'Enter latitude and longitude.'};
   if(Math.abs(la)>90)return{error:'Latitude must be between −90 and 90.'};if(Math.abs(lo)>180)return{error:'Longitude must be between −180 and 180.'};
   return{error:null,latDec:la,lonDec:lo,latDms:toDms(la,'N','S'),lonDms:toDms(lo,'E','W')};}
  const vals=[latD,latM,latS,lonD,lonM,lonS].map(num);if(vals.some(v=>v===null))return{error:'Enter all DMS values.'};
  const [ld,lm,ls,od,om,os]=vals as number[];
  if([ld,lm,ls,od,om,os].some(v=>v<0)||lm>=60||ls>=60||om>=60||os>=60)return{error:'DMS values must be non-negative; minutes and seconds below 60.'};
  let la=ld+lm/60+ls/3600;if(latH==='S')la=-la;let lo=od+om/60+os/3600;if(lonH==='W')lo=-lo;
  if(Math.abs(la)>90||Math.abs(lo)>180)return{error:'Converted coordinate is out of range.'};
  return{error:null,latDec:la,lonDec:lo,latDms:toDms(la,'N','S'),lonDms:toDms(lo,'E','W')};
 },[mode,lat,lon,latD,latM,latS,latH,lonD,lonM,lonS,lonH]);
 return <div className="space-y-5"><div className="panel space-y-4">
 <ModeTabs value={mode} onChange={setMode} options={[{value:'decimal',label:'Decimal → DMS'},{value:'dms',label:'DMS → Decimal'}]}/>
 {mode==='decimal'?<div className={grid2}><NumField label="Latitude" value={lat} onChange={setLat} suffix="°"/><NumField label="Longitude" value={lon} onChange={setLon} suffix="°"/></div>
 :<div className="grid gap-4 sm:grid-cols-4">
  <NumField label="Latitude degrees" value={latD} onChange={setLatD} min="0"/><NumField label="Latitude minutes" value={latM} onChange={setLatM} min="0"/><NumField label="Latitude seconds" value={latS} onChange={setLatS} min="0"/>
  <SelectField label="Latitude hemisphere" value={latH} onChange={setLatH} options={[{value:'N',label:'North'},{value:'S',label:'South'}]}/>
  <NumField label="Longitude degrees" value={lonD} onChange={setLonD} min="0"/><NumField label="Longitude minutes" value={lonM} onChange={setLonM} min="0"/><NumField label="Longitude seconds" value={lonS} onChange={setLonS} min="0"/>
  <SelectField label="Longitude hemisphere" value={lonH} onChange={setLonH} options={[{value:'E',label:'East'},{value:'W',label:'West'}]}/>
 </div>}<CalcError message={r.error}/></div>
 {!r.error&&r.latDec!==undefined&&<ResultPanel copyText={`${fmtTrim(r.latDec,6)}, ${fmtTrim(r.lonDec!,6)} (${r.latDms}, ${r.lonDms})`}><div className={grid2}>
 <Stat hero label="Decimal degrees" value={`${fmtTrim(r.latDec,6)}, ${fmtTrim(r.lonDec!,6)}`} sub="latitude, longitude"/>
 <Stat label="Degrees minutes seconds" value={`${r.latDms}`} sub={r.lonDms}/>
 </div></ResultPanel>}</div>;
}
