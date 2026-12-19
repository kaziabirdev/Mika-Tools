import { useMemo, useState } from 'react';
import { CalcError, fmt, grid2, grid3, num, NumField, ResultPanel, SelectField, Stat } from '../../components/calc';
export default function MacroCalculator() {
  const [cal,setCal]=useState('2000'); const [preset,setPreset]=useState('balanced'); const [p,setP]=useState('30'); const [c,setC]=useState('40'); const [f,setF]=useState('30');
  const r = useMemo(() => {
    const C=num(cal);
    const splits:Record<string,[number,number,number]>={balanced:[30,40,30],'high-protein':[40,30,30],'low-carb':[35,20,45],keto:[20,5,75]};
    const [pp,cc,ff]=preset==='custom'?[num(p)??-1,num(c)??-1,num(f)??-1]:splits[preset];
    if(C===null) return {error:'Enter your daily calorie target.'};
    if(C<=0) return {error:'Calories must be more than 0.'};
    if(pp<0||cc<0||ff<0||Math.abs(pp+cc+ff-100)>0.01) return {error:'Protein, carb and fat percentages must add up to 100%.'};
    return {error:null,pp,cc,ff,protein:C*pp/100/4,carbs:C*cc/100/4,fat:C*ff/100/9};
  }, [cal, preset, p, c, f]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid2}>
          <NumField label="Daily calories" value={cal} onChange={setCal} suffix="kcal" min="0" />
          <SelectField label="Split preset" value={preset} onChange={setPreset} options={[{value:'balanced',label:'Balanced 30/40/30'},{value:'high-protein',label:'High protein 40/30/30'},{value:'low-carb',label:'Low carb 35/20/45'},{value:'keto',label:'Keto 20/5/75'},{value:'custom',label:'Custom'}]} />
        </div>
        {preset==='custom'&&(<div className={grid3}>
          <NumField label="Protein %" value={p} onChange={setP} suffix="%" min="0" />
          <NumField label="Carbs %" value={c} onChange={setC} suffix="%" min="0" />
          <NumField label="Fat %" value={f} onChange={setF} suffix="%" min="0" />
        </div>)}
        <CalcError message={r.error} />
      </div>
      {!r.error && r.protein!==undefined && (
        <ResultPanel copyText={`Protein ${fmt(r.protein,0)}g, carbs ${fmt(r.carbs!,0)}g, fat ${fmt(r.fat!,0)}g`}>
          <div className={grid3}>
            <Stat hero label={`Protein (${r.pp}%)`} value={`${fmt(r.protein,0)} g`} sub="4 kcal per gram" />
            <Stat label={`Carbs (${r.cc}%)`} value={`${fmt(r.carbs!,0)} g`} sub="4 kcal per gram" />
            <Stat label={`Fat (${r.ff}%)`} value={`${fmt(r.fat!,0)} g`} sub="9 kcal per gram" />
          </div>
          <p className="text-xs opacity-60">Splits are starting-point guidelines; individual needs vary. Not medical advice.</p>
        </ResultPanel>)}
    </div>
  );
}
