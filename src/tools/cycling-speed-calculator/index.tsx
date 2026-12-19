import { useMemo, useState } from 'react';
import { CalcError, fmt, fmtTrim, grid2, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
export default function CyclingSpeedCalculator() {
  const [cadence,setCadence]=useState('90'); const [chainring,setChainring]=useState('50'); const [cog,setCog]=useState('16'); const [circ,setCirc]=useState('2.20');
  const r = useMemo(() => {
    const C=num(cadence),F=num(chainring),G=num(cog),W=num(circ);
    if(C===null||F===null||G===null||W===null) return {error:'Enter cadence, chainring, cog and wheel circumference.'};
    if(C<0||F<=0||G<=0||W<=0) return {error:'Teeth and circumference must be more than 0.'};
    const ratio=F/G; const kmh=C*ratio*W*60/1000;
    return {error:null,ratio,kmh,mph:kmh*0.621371,development:ratio*W};
  }, [cadence, chainring, cog, circ]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid2}>
          <NumField label="Cadence" value={cadence} onChange={setCadence} suffix="rpm" min="0" />
          <NumField label="Chainring teeth" value={chainring} onChange={setChainring} suffix="T" min="0" />
          <NumField label="Rear cog teeth" value={cog} onChange={setCog} suffix="T" min="0" />
          <NumField label="Wheel circumference (700×25c ≈ 2.11 m)" value={circ} onChange={setCirc} suffix="m" min="0" />
        </div>
        <CalcError message={r.error} />
      </div>
      {!r.error && r.kmh!==undefined && (
        <ResultPanel copyText={`Speed ${fmt(r.kmh)} km/h at ${cadence} rpm`}>
          <div className={grid3}>
            <Stat hero label="Speed" value={`${fmt(r.kmh)} km/h`} sub={`${fmt(r.mph!)} mph`} />
            <Stat label="Gear ratio" value={`${fmtTrim(r.ratio!,3)} : 1`} />
            <Stat label="Development" value={`${fmt(r.development!)} m`} sub="distance per pedal revolution" />
          </div>
          <p className="text-xs opacity-60">Exact gearing math; real speed also depends on tyre size under load and coasting.</p>
        </ResultPanel>)}
    </div>
  );
}
