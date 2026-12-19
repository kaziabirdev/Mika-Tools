import { useMemo, useState } from 'react';
import { CalcError, fmt, fmtTrim, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
import { Note } from '../../components/batch27';
export default function CoastFireCalculator() {
  const [age, setAge] = useState('30');
  const [retireAge, setRetireAge] = useState('65');
  const [spending, setSpending] = useState('40000');
  const [wr, setWr] = useState('4');
  const [savings, setSavings] = useState('100000');
  const [ret, setRet] = useState('7');
  const r = useMemo(() => {
    const A = num(age), RA = num(retireAge), S = num(spending), W = num(wr), V = num(savings), R = num(ret);
    if ([A, RA, S, W, V, R].some((v) => v === null)) return { error: 'Fill in every field.' };
    if (A! < 0 || RA! <= A! || RA! > 110) return { error: 'Retirement age must be greater than your current age.' };
    if (S! <= 0 || W! <= 0 || W! > 20 || V! < 0 || R! < 0) return { error: 'Spending and withdrawal rate must be more than 0; savings and return cannot be negative.' };
    const years = RA! - A!;
    const fire = S! / (W! / 100);
    const coast = fire / Math.pow(1 + R! / 100, years);
    const projected = V! * Math.pow(1 + R! / 100, years);
    return { error: null, fire, coast, projected, years, diff: V! - coast };
  }, [age, retireAge, spending, wr, savings, ret]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid3}>
          <NumField label="Current age" value={age} onChange={setAge} min="0" />
          <NumField label="Retirement age" value={retireAge} onChange={setRetireAge} min="0" />
          <NumField label="Annual spending in retirement" value={spending} onChange={setSpending} min="0" />
          <NumField label="Withdrawal rate" value={wr} onChange={setWr} suffix="%" min="0" />
          <NumField label="Current savings / investments" value={savings} onChange={setSavings} min="0" />
          <NumField label="Expected annual return" value={ret} onChange={setRet} suffix="%" min="0" />
        </div>
        <CalcError message={r.error} />
      </div>
      {!r.error && r.coast !== undefined && (
        <ResultPanel copyText={`Coast FIRE number ${fmt(r.coast)}; current savings would grow to ${fmt(r.projected!)} by age ${retireAge} with no further contributions`}>
          <div className={grid3}>
            <Stat hero label="Coast FIRE number" value={fmt(r.coast)} sub={r.diff! >= 0 ? `You are ${fmt(r.diff!)} past it — you can coast` : `You need ${fmt(-r.diff!)} more to coast`} />
            <Stat label="FIRE number at retirement" value={fmt(r.fire!)} sub={`in ${fmtTrim(r.years!, 0)} years`} />
            <Stat label="Savings grow to (no new saving)" value={fmt(r.projected!)} sub="compound growth only" />
          </div>
          <Note>Coast FIRE means your existing savings, left to compound, reach your FIRE number by retirement age. Returns are assumed smooth — real markets are not. Estimate only, not financial advice.</Note>
        </ResultPanel>
      )}
    </div>
  );
}
