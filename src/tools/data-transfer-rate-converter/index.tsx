import { useMemo, useState } from 'react';
import { CalcError, fmt, fmtTrim, grid3, num, NumField, ResultPanel, SelectField, Stat } from '../../components/calc';
const RATE:Record<string,number>={bps:1,kbps:1e3,mbps:1e6,gbps:1e9,kBps:8e3,mBps:8e6,gBps:8e9};
const SIZE:Record<string,number>={MB:8e6,GB:8e9,TB:8e12,MiB:8*1048576,GiB:8*1073741824};
function duration(sec:number){if(sec<60)return `${fmtTrim(sec,1)} seconds`;const h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),s=Math.round(sec%60);return h?`${h}h ${m}m ${s}s`:`${m}m ${s}s`;}
export default function DataTransferRateConverter(){
 const [rate,setRate]=useState('100');const[rateUnit,setRateUnit]=useState('mbps');const[size,setSize]=useState('1');const[sizeUnit,setSizeUnit]=useState('GB');const[eff,setEff]=useState('100');
 const r=useMemo(()=>{const v=num(rate),s=num(size),e=num(eff);if(v===null||s===null||e===null)return{error:'Enter rate, file size and efficiency.'};
  if(v<=0||s<0)return{error:'Rate must be above 0 and size cannot be negative.'};if(e<=0||e>100)return{error:'Efficiency must be between 0 and 100%.'};
  const bps=v*RATE[rateUnit]*(e/100);const seconds=s*SIZE[sizeUnit]/bps;
  return{error:null,bps,mbps:bps/1e6,mBps:bps/8e6,seconds};},[rate,rateUnit,size,sizeUnit,eff]);
 return <div className="space-y-5"><div className="panel space-y-4"><div className="grid gap-4 sm:grid-cols-3">
 <NumField label="Transfer rate" value={rate} onChange={setRate} min="0"/>
 <SelectField label="Rate unit" value={rateUnit} onChange={setRateUnit} options={[{value:'bps',label:'bits/s'},{value:'kbps',label:'Kbps'},{value:'mbps',label:'Mbps'},{value:'gbps',label:'Gbps'},{value:'kBps',label:'KB/s'},{value:'mBps',label:'MB/s'},{value:'gBps',label:'GB/s'}]}/>
 <NumField label="Efficiency" value={eff} onChange={setEff} suffix="%" min="0"/>
 <NumField label="File size" value={size} onChange={setSize} min="0"/>
 <SelectField label="Size unit" value={sizeUnit} onChange={setSizeUnit} options={[{value:'MB',label:'MB (decimal)'},{value:'GB',label:'GB (decimal)'},{value:'TB',label:'TB (decimal)'},{value:'MiB',label:'MiB (binary)'},{value:'GiB',label:'GiB (binary)'}]}/>
 </div><CalcError message={r.error}/><p className="text-sm opacity-70">Network rates use decimal bits: 100 Mbps = 12.5 MB/s before overhead. Lower efficiency to model real-world overhead.</p></div>
 {!r.error&&r.seconds!==undefined&&<ResultPanel copyText={`${fmtTrim(r.mBps!,3)} MB/s; download time ${duration(r.seconds)}`}><div className={grid3}>
 <Stat hero label="Download time" value={duration(r.seconds)} sub={`${fmt(r.seconds,1)} seconds total`}/>
 <Stat label="Byte rate" value={`${fmtTrim(r.mBps!,3)} MB/s`} sub="megabytes per second"/>
 <Stat label="Bit rate" value={`${fmtTrim(r.mbps!,3)} Mbps`} sub="after efficiency"/>
 </div></ResultPanel>}</div>;
}
