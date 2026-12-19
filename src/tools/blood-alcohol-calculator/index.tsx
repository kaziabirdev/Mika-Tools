import { useMemo, useState } from 'react';
import { CalcError, fmt, fmtTrim, grid2, num, NumField, ResultPanel, SelectField, Stat } from '../../components/calc';
export default function BloodAlcoholCalculator() {
  const [sex,setSex]=useState('male'); const [weight,setWeight]=useState('80'); const [drinks,setDrinks]=useState('4'); const [hours,setHours]=useState('2');
  const r = useMemo(() => {
    const W=num(weight),D=num(drinks),H=num(hours)??0;
    if(W===null||D===null) return {error:'Enter weight and number of standard drinks (14 g alcohol each).'};
    if(W<=0||D<0||H<0) return {error:'Weight must be more than 0; drinks and hours cannot be negative.'};
    const r=sex==='male'?0.68:0.55;
    const bac=Math.max(0,(D*14)/(W*r*1000)*100-0.015*H);
    const soberIn=bac/0.015;
    return {error:null,bac,soberIn};
  }, [sex, weight, drinks, hours]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid2}>
          <SelectField label="Sex (Widmark factor)" value={sex} onChange={setSex} options={[{value:'male',label:'Male (r = 0.68)'},{value:'female',label:'Female (r = 0.55)'}]} />
          <NumField label="Body weight" value={weight} onChange={setWeight} suffix="kg" min="0" />
          <NumField label="Standard drinks (14 g alcohol each)" value={drinks} onChange={setDrinks} min="0" />
          <NumField label="Hours since drinking started" value={hours} onChange={setHours} suffix="h" min="0" />
        </div>
        <CalcError message={r.error} />
      </div>
      {!r.error && r.bac!==undefined && (
        <ResultPanel copyText={`Rough BAC estimate ${fmt(r.bac,3)}%`}>
          <div className={grid2}>
            <Stat hero label="Rough BAC estimate" value={`${fmt(r.bac,3)}%`} sub={`${fmt(r.bac*10,2)} ‰ (per mille)`} />
            <Stat label="Time to reach ~0" value={`${fmtTrim(r.soberIn!,1)} hours`} sub="at ~0.015%/hour elimination" />
          </div>
          <p className="text-sm font-semibold text-red-600 dark:text-red-400">Never drive after drinking. This Widmark estimate is rough — food, medication and individual differences change real BAC a lot. It cannot tell you that you are safe or legal to drive.</p>
        </ResultPanel>)}
    </div>
  );
}
