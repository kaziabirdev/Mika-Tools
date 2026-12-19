import { useMemo, useState } from 'react';
import { CalcError, fmt, fmtTrim, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
import { Note } from '../../components/batch27';
export default function ScreenTimeCalculator() {
  const [phone, setPhone] = useState('3');
  const [tv, setTv] = useState('2');
  const [computer, setComputer] = useState('4');
  const r = useMemo(() => {
    const P = num(phone), T = num(tv), C = num(computer);
    if ([P, T, C].some((v) => v === null)) return { error: 'Fill in every field (0 is fine).' };
    if (P! < 0 || T! < 0 || C! < 0 || P! + T! + C! > 24) return { error: 'Hours cannot be negative or total more than 24 per day.' };
    const day = P! + T! + C!;
    return { error: null, day, week: day * 7, year: day * 365, waking: (day / 16) * 100 };
  }, [phone, tv, computer]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid3}>
          <NumField label="Phone / day" value={phone} onChange={setPhone} suffix="hrs" min="0" />
          <NumField label="TV / day" value={tv} onChange={setTv} suffix="hrs" min="0" />
          <NumField label="Computer / day" value={computer} onChange={setComputer} suffix="hrs" min="0" />
        </div>
        <CalcError message={r.error} />
      </div>
      {!r.error && r.day !== undefined && (
        <ResultPanel copyText={`Screen time ${fmtTrim(r.day, 1)} hrs/day = ${fmtTrim(r.week!, 0)} hrs/week, ${fmt(r.year!, 0)} hrs/year (${fmtTrim(r.year! / 24, 1)} full days)`}>
          <div className={grid3}>
            <Stat hero label="Per day" value={`${fmtTrim(r.day, 1)} hrs`} sub={`${fmtTrim(r.waking!, 1)}% of a 16-hour waking day`} />
            <Stat label="Per week" value={`${fmtTrim(r.week!, 0)} hrs`} />
            <Stat label="Per year" value={`${fmt(r.year!, 0)} hrs`} sub={`${fmtTrim(r.year! / 24, 1)} full 24-hour days`} />
          </div>
          <Note>Work and school screens are not the same as recreational screen time. Health guidelines mainly target recreational use, especially for children — treat this as awareness, not a diagnosis.</Note>
        </ResultPanel>
      )}
    </div>
  );
}
