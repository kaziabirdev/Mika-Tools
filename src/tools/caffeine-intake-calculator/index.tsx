import { useMemo, useState } from 'react';
import { CalcError, fmt, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
export default function CaffeineIntakeCalculator() {
  const [coffee,setCoffee]=useState('2'); const [espresso,setEspresso]=useState('1'); const [tea,setTea]=useState('0'); const [soda,setSoda]=useState('0'); const [energy,setEnergy]=useState('0');
  const r = useMemo(() => {
    const vals=[num(coffee),num(espresso),num(tea),num(soda),num(energy)];
    if(vals.some(v=>v===null||v!<0)) return {error:'Enter drink counts (0 or more).'};
    const [co,es,te,so,en]=vals as number[];
    const total=co*95+es*63+te*47+so*40+en*80;
    return {error:null,total,pct:total/400*100,remaining:400-total};
  }, [coffee, espresso, tea, soda, energy]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid3}>
          <NumField label="Brewed coffee (240 ml, ~95 mg)" value={coffee} onChange={setCoffee} min="0" />
          <NumField label="Espresso shots (~63 mg)" value={espresso} onChange={setEspresso} min="0" />
          <NumField label="Black tea (~47 mg)" value={tea} onChange={setTea} min="0" />
          <NumField label="Cola soda 355 ml (~40 mg)" value={soda} onChange={setSoda} min="0" />
          <NumField label="Energy drinks 250 ml (~80 mg)" value={energy} onChange={setEnergy} min="0" />
        </div>
        <CalcError message={r.error} />
      </div>
      {!r.error && r.total!==undefined && (
        <ResultPanel copyText={`Caffeine today about ${fmt(r.total,0)} mg`}>
          <div className={grid3}>
            <Stat hero label="Total caffeine" value={`${fmt(r.total,0)} mg`} />
            <Stat label="Of 400 mg guideline" value={`${fmt(r.pct!,0)}%`} sub="common adult daily guideline" />
            <Stat label={r.remaining!>=0?'Remaining under guideline':'Over guideline by'} value={`${fmt(Math.abs(r.remaining!),0)} mg`} />
          </div>
          <p className="text-xs opacity-60">Drink caffeine varies a lot by brand and brew strength — these are typical values. Pregnant people are usually advised a lower limit (often 200 mg); follow your clinician.</p>
        </ResultPanel>)}
    </div>
  );
}
