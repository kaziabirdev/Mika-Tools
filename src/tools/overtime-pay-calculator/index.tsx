import { useMemo, useState } from 'react';
import { CalcError, fmt, grid2, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
export default function OvertimePayCalculator() {
  const [rate,setRate]=useState('20'); const [regular,setRegular]=useState('40'); const [ot,setOt]=useState('10'); const [mult,setMult]=useState('1.5');
  const r = useMemo(() => {
    const R=num(rate),H=num(regular),O=num(ot),M=num(mult);
    if(R===null||H===null||O===null||M===null) return {error:'Enter rate, regular hours, overtime hours and multiplier.'};
    if(R<0||H<0||O<0||M<1) return {error:'Values cannot be negative; multiplier is usually 1.5 or 2.'};
    const regPay=R*H, otPay=R*M*O, weekly=regPay+otPay;
    return {error:null,regPay,otPay,weekly,monthly:weekly*52/12,yearly:weekly*52,otRate:R*M};
  }, [rate, regular, ot, mult]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid2}>
          <NumField label="Hourly rate" value={rate} onChange={setRate} min="0" />
          <NumField label="Regular hours / week" value={regular} onChange={setRegular} suffix="h" min="0" />
          <NumField label="Overtime hours / week" value={ot} onChange={setOt} suffix="h" min="0" />
          <NumField label="Overtime multiplier" value={mult} onChange={setMult} suffix="×" min="1" />
        </div>
        <CalcError message={r.error} />
      </div>
      {!r.error && r.weekly!==undefined && (
        <ResultPanel copyText={`Weekly pay ${fmt(r.weekly)} (regular ${fmt(r.regPay!)}, overtime ${fmt(r.otPay!)})`}>
          <div className={grid3}>
            <Stat hero label="Weekly pay" value={fmt(r.weekly)} sub={`overtime rate ${fmt(r.otRate!)}/h`} />
            <Stat label="Regular / overtime" value={`${fmt(r.regPay!)} / ${fmt(r.otPay!)}`} />
            <Stat label="Monthly / yearly" value={`${fmt(r.monthly!)} / ${fmt(r.yearly!)}`} sub="if every week is the same" />
          </div>
          <p className="text-xs opacity-60">Gross pay before tax and deductions. Overtime rules vary by employer and country.</p>
        </ResultPanel>)}
    </div>
  );
}
