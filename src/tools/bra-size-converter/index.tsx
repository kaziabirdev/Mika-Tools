import { useMemo, useState } from 'react';
import { CalcError, fmtTrim, grid2, grid3, ModeTabs, num, NumField, ResultPanel, Stat } from '../../components/calc';
export default function BraSizeConverter() {
  const [unit,setUnit]=useState('in'); const [under,setUnder]=useState('32'); const [bust,setBust]=useState('36');
  const r = useMemo(() => {
    const U=num(under),B=num(bust);
    if(U===null||B===null) return {error:'Enter underbust and full-bust measurements.'};
    const uIn=unit==='in'?U:U/2.54, bIn=unit==='in'?B:B/2.54;
    if(uIn<24||uIn>50||bIn<uIn) return {error:'Check measurements: bust should be at least the underbust.'};
    const bandUS=Math.round(uIn/2)*2;
    const diff=bIn-bandUS;
    const cups=['AA','A','B','C','D','DD/E','DDD/F','G','H','I','J'];
    const idx=Math.max(0,Math.min(cups.length-1,Math.round(diff)));
    const cup=cups[idx];
    const euBand=Math.round(uIn*2.54/5)*5;
    const auBand=bandUS-22;
    return {error:null,bandUS,cup,euBand,auBand,diff};
  }, [unit, under, bust]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <ModeTabs value={unit} onChange={setUnit} options={[{value:'in',label:'Inches'},{value:'cm',label:'Centimetres'}]} />
        <div className={grid2}>
          <NumField label="Underbust (band) measurement" value={under} onChange={setUnder} suffix={unit} min="0" />
          <NumField label="Full bust measurement" value={bust} onChange={setBust} suffix={unit} min="0" />
        </div>
        <CalcError message={r.error} />
      </div>
      {!r.error && r.cup!==undefined && (
        <ResultPanel copyText={`US/UK ${r.bandUS}${r.cup}, EU ${r.euBand}${r.cup}, AU ${r.auBand}${r.cup}`}>
          <div className={grid3}>
            <Stat hero label="US / UK size" value={`${r.bandUS}${r.cup}`} sub={`bust − band = ${fmtTrim(r.diff!,1)} in`} />
            <Stat label="EU size" value={`${r.euBand}${r.cup}`} />
            <Stat label="AU / NZ size" value={`${r.auBand}${r.cup}`} />
          </div>
          <p className="text-xs opacity-60">Standard conversion reference only — sizing varies a lot between brands and styles; try before you rely on it. Measure snugly under the bust and loosely at the fullest point.</p>
        </ResultPanel>)}
    </div>
  );
}
