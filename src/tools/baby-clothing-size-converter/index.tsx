import { useState } from 'react';
import { ResultPanel, SelectField, Stat, grid3 } from '../../components/calc';
// Common reference ranges (e.g. Carter's-style); brands vary — labelled.
const ROWS: Record<string,{uk:string;eu:string;height:string;weight:string}> = {
 'Newborn':{uk:'First size',eu:'50–56',height:'up to 55 cm',weight:'2.7–4.1 kg'},
 '0–3 months':{uk:'0–3 m',eu:'56–62',height:'55–61 cm',weight:'4.1–5.7 kg'},
 '3–6 months':{uk:'3–6 m',eu:'62–68',height:'61–67 cm',weight:'5.7–7.5 kg'},
 '6–9 months':{uk:'6–9 m',eu:'68–74',height:'67–72 cm',weight:'7.5–9.3 kg'},
 '9–12 months':{uk:'9–12 m',eu:'74–80',height:'72–78 cm',weight:'9.3–11.1 kg'},
 '12–18 months':{uk:'12–18 m',eu:'80–86',height:'78–83 cm',weight:'11.1–12.5 kg'},
 '18–24 months':{uk:'18–24 m',eu:'86–92',height:'83–86 cm',weight:'12.5–13.6 kg'},
 '2T':{uk:'2–3 years',eu:'92–98',height:'86–93 cm',weight:'13.6–14.1 kg'}};
export default function BabyClothingSizeConverter(){
 const [size,setSize]=useState('6–9 months'); const r=ROWS[size];
 return <div className="space-y-5"><div className="panel"><SelectField label="US baby size" value={size} onChange={setSize} options={Object.keys(ROWS).map(x=>({value:x,label:x}))}/></div>
 <ResultPanel copyText={`US ${size} ≈ UK ${r.uk} ≈ EU ${r.eu}`}>
  <div className={grid3}>
   <Stat hero label="UK / EU size" value={`${r.uk} / ${r.eu}`} sub={`US ${size}`}/>
   <Stat label="Baby height" value={r.height} sub="reference range"/>
   <Stat label="Baby weight" value={r.weight} sub="reference range"/>
  </div><p className="text-xs opacity-60">Reference chart only — brands differ a lot and babies grow at different rates. Height/weight ranges matter more than age on the label.</p>
 </ResultPanel></div>;
}
