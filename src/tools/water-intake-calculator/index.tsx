import { useMemo, useState } from 'react';
import { CalcError, fmt, grid2, grid3, num, NumField, ResultPanel, SelectField, Stat } from '../../components/calc';

export default function WaterIntakeCalculator() {
  const [weight, setWeight] = useState('70');
  const [activity, setActivity] = useState('30');
  const [climate, setClimate] = useState('normal');

  const r = useMemo(() => {
    const W = num(weight), A = num(activity);
    if (W === null || A === null) return { error: 'Enter weight and daily exercise minutes.' };
    if (W < 25 || W > 400) return { error: 'Weight must be between 25 and 400 kg.' };
    if (A < 0 || A > 600) return { error: 'Exercise must be between 0 and 600 minutes/day.' };
    // Guideline: ~35 ml/kg/day baseline + ~350 ml per 30 min exercise; hot climate +10%.
    let ml = W * 35 + (A / 30) * 350;
    if (climate === 'hot') ml *= 1.1;
    if (climate === 'cold') ml *= 0.95;
    return {
      error: null, ml, liters: ml / 1000,
      glasses: ml / 250, cups: ml / 240, oz: ml / 29.5735,
    };
  }, [weight, activity, climate]);

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid3}>
          <NumField label="Weight" value={weight} onChange={setWeight} suffix="kg" min="25" />
          <NumField label="Exercise per day" value={activity} onChange={setActivity} suffix="min" min="0" />
          <SelectField label="Climate" value={climate} onChange={setClimate} options={[
            { value: 'normal', label: 'Normal' }, { value: 'hot', label: 'Hot / humid (+10%)' },
            { value: 'cold', label: 'Cold (−5%)' },
          ]} />
        </div>
        <CalcError message={r.error} />
      </div>
      {!r.error && r.liters !== undefined && (
        <ResultPanel copyText={`Daily water guideline ≈ ${fmt(r.liters)} L (${fmt(r.ml!, 0)} ml, ≈ ${fmt(r.glasses!, 1)} glasses)`}>
          <div className={grid2}>
            <Stat hero label="Daily water guideline" value={`${fmt(r.liters)} L`} sub={`${fmt(r.ml!, 0)} ml per day`} />
            <Stat label="In glasses (250 ml)" value={fmt(r.glasses!, 1)} sub={`≈ ${fmt(r.cups!, 1)} cups · ${fmt(r.oz!, 0)} fl oz`} />
          </div>
          <p className="text-xs opacity-60">
            Guideline based on ≈35 ml per kg body weight plus exercise losses — food also provides water,
            and thirst is a good signal. Medical conditions can change your needs; this is not medical advice.
          </p>
        </ResultPanel>
      )}
    </div>
  );
}
