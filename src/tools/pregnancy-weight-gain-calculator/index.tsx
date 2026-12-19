import { useMemo, useState } from 'react';
import { CalcError, fmt, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
export default function PregnancyWeightGainCalculator() {
  const [bmi,setBmi]=useState('22'); const [week,setWeek]=useState('20'); const [gained,setGained]=useState('5');
  const r = useMemo(() => {
    const B=num(bmi),W=num(week),G=num(gained)??0;
    if(B===null||W===null) return {error:'Enter pre-pregnancy BMI and current week.'};
    if(B<12||B>60||W<1||W>42||G<0) return {error:'Enter a realistic BMI and week (1–42).'};
    const cat=B<18.5?{name:'Underweight',lo:12.5,hi:18,rate:'0.44–0.58'}:B<25?{name:'Normal weight',lo:11.5,hi:16,rate:'0.35–0.50'}:B<30?{name:'Overweight',lo:7,hi:11.5,rate:'0.23–0.33'}:{name:'Obese',lo:5,hi:9,rate:'0.17–0.27'};
    return {error:null,cat,remainLo:cat.lo-G,remainHi:cat.hi-G,weeksLeft:Math.max(0,40-W)};
  }, [bmi, week, gained]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid3}>
          <NumField label="Pre-pregnancy BMI" value={bmi} onChange={setBmi} min="0" />
          <NumField label="Current week" value={week} onChange={setWeek} suffix="weeks" min="0" />
          <NumField label="Weight gained so far" value={gained} onChange={setGained} suffix="kg" min="0" />
        </div>
        <CalcError message={r.error} />
      </div>
      {!r.error && r.cat!==undefined && (
        <ResultPanel copyText={`IOM guideline total gain ${r.cat.lo}–${r.cat.hi} kg (${r.cat.name})`}>
          <div className={grid3}>
            <Stat hero label="Recommended total gain" value={`${r.cat.lo}–${r.cat.hi} kg`} sub={`${r.cat.name} pre-pregnancy BMI`} />
            <Stat label="Remaining range" value={`${fmt(r.remainLo!,1)}–${fmt(r.remainHi!,1)} kg`} sub={`over about ${r.weeksLeft} weeks to week 40`} />
            <Stat label="Weekly rate (2nd/3rd trimester)" value={`${r.cat.rate} kg/week`} />
          </div>
          <p className="text-xs opacity-60">Institute of Medicine guideline ranges for a single pregnancy. Your clinician's advice comes first — this is not medical advice.</p>
        </ResultPanel>)}
    </div>
  );
}
