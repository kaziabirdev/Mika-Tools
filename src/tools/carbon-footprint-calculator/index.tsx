import { useMemo, useState } from 'react';
import { CalcError, fmt, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
export default function CarbonFootprintCalculator(){
 const [kwh,setKwh]=useState('300');const[carKm,setCarKm]=useState('1000');const[gas,setGas]=useState('20');const[flights,setFlights]=useState('2');
 const [gridFactor,setGridFactor]=useState('0.4');const[carFactor,setCarFactor]=useState('0.192');
 const r=useMemo(()=>{const K=num(kwh),C=num(carKm),G=num(gas),F=num(flights),GF=num(gridFactor),CF=num(carFactor);
 if([K,C,G,F,GF,CF].some(v=>v===null))return{error:'Enter all activity values and factors.'};
 if([K,C,G,F,GF,CF].some(v=>v!<0))return{error:'Values and factors cannot be negative.'};
 const electricity=K!*GF!,driving=C!*CF!,gasKg=G!*5.3,flightKg=F!*250/12;
 const monthly=electricity+driving+gasKg+flightKg;
 return{error:null,electricity,driving,gasKg,flightKg,monthly,yearly:monthly*12/1000};},[kwh,carKm,gas,flights,gridFactor,carFactor]);
 return <div className="space-y-5"><div className="panel space-y-4"><div className="grid gap-4 sm:grid-cols-2">
 <NumField label="Electricity use / month" value={kwh} onChange={setKwh} suffix="kWh" min="0"/>
 <NumField label="Grid emission factor" value={gridFactor} onChange={setGridFactor} suffix="kg/kWh" min="0"/>
 <NumField label="Driving / month" value={carKm} onChange={setCarKm} suffix="km" min="0"/>
 <NumField label="Car emission factor" value={carFactor} onChange={setCarFactor} suffix="kg/km" min="0"/>
 <NumField label="Natural gas / month" value={gas} onChange={setGas} suffix="therms" min="0"/>
 <NumField label="Short flights / year" value={flights} onChange={setFlights} min="0"/>
 </div><CalcError message={r.error}/>
 <p className="text-sm opacity-70">Estimate only. Default factors are rough published-average style values (grid 0.4 kg CO₂e/kWh, car 0.192 kg/km, gas 5.3 kg/therm, short flight 250 kg) — replace grid/car factors with your local published factors (e.g. national grid data, DEFRA or EPA tables) for a better estimate.</p></div>
 {!r.error&&r.monthly!==undefined&&<ResultPanel copyText={`Carbon footprint estimate ${fmt(r.monthly,1)} kg CO2e/month, ${fmt(r.yearly!,2)} t/year`}><div className={grid3}>
 <Stat hero label="Monthly footprint" value={`${fmt(r.monthly,1)} kg CO₂e`} sub={`${fmt(r.yearly!,2)} tonnes / year`}/>
 <Stat label="Electricity + gas" value={`${fmt(r.electricity!+r.gasKg!,1)} kg`} sub={`electricity ${fmt(r.electricity!,1)} · gas ${fmt(r.gasKg!,1)}`}/>
 <Stat label="Driving + flights" value={`${fmt(r.driving!+r.flightKg!,1)} kg`} sub={`driving ${fmt(r.driving!,1)} · flights ${fmt(r.flightKg!,1)}`}/>
 </div></ResultPanel>}</div>;
}
