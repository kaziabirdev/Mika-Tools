import { useMemo, useState } from 'react';
import { CalcError, fmt, grid2, grid3, ModeTabs, num, NumField, ResultPanel, SelectField, Stat } from '../../components/calc';

const ACTIVITY = [
  { value: '1.2', label: 'Sedentary (desk job, little exercise)' },
  { value: '1.375', label: 'Light (exercise 1–3 days/week)' },
  { value: '1.55', label: 'Moderate (exercise 3–5 days/week)' },
  { value: '1.725', label: 'Active (exercise 6–7 days/week)' },
  { value: '1.9', label: 'Very active (athlete / physical job)' },
];

export default function CalorieCalculator() {
  const [sex, setSex] = useState<'male' | 'female'>('male');
  const [age, setAge] = useState('30');
  const [weight, setWeight] = useState('80');
  const [height, setHeight] = useState('180');
  const [activity, setActivity] = useState('1.2');

  const r = useMemo(() => {
    const A = num(age), W = num(weight), H = num(height);
    if (A === null || W === null || H === null) return { error: 'Enter age, weight and height.' };
    if (A < 10 || A > 120) return { error: 'Age must be between 10 and 120.' };
    if (W < 25 || W > 400) return { error: 'Weight must be between 25 and 400 kg.' };
    if (H < 100 || H > 250) return { error: 'Height must be between 100 and 250 cm.' };
    // Mifflin-St Jeor equation
    const bmr = 10 * W + 6.25 * H - 5 * A + (sex === 'male' ? 5 : -161);
    const tdee = bmr * Number(activity);
    return { error: null, bmr, tdee, lose: tdee - 500, gain: tdee + 500 };
  }, [sex, age, weight, height, activity]);

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <ModeTabs value={sex} onChange={setSex} options={[{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }]} />
        <div className={grid3}>
          <NumField label="Age" value={age} onChange={setAge} suffix="years" min="10" />
          <NumField label="Weight" value={weight} onChange={setWeight} suffix="kg" min="25" />
          <NumField label="Height" value={height} onChange={setHeight} suffix="cm" min="100" />
        </div>
        <div className={grid2}>
          <SelectField label="Activity level" value={activity} onChange={setActivity} options={ACTIVITY} />
        </div>
        <CalcError message={r.error} />
      </div>
      {!r.error && r.bmr !== undefined && (
        <ResultPanel copyText={`BMR ${fmt(r.bmr, 0)} kcal/day, maintenance (TDEE) ${fmt(r.tdee!, 0)} kcal/day`}>
          <div className={grid3}>
            <Stat hero label="Maintenance calories (TDEE)" value={`${fmt(r.tdee!, 0)} kcal`} sub="to stay the same weight" />
            <Stat label="Basal metabolic rate (BMR)" value={`${fmt(r.bmr, 0)} kcal`} sub="Mifflin-St Jeor equation" />
            <Stat label="Mild weight loss (−500)" value={`${fmt(r.lose!, 0)} kcal`} sub="≈ 0.5 kg/week deficit" />
            <Stat label="Mild weight gain (+500)" value={`${fmt(r.gain!, 0)} kcal`} sub="≈ 0.5 kg/week surplus" />
          </div>
          <p className="text-xs opacity-60">
            Estimates from the Mifflin-St Jeor equation — individual needs vary. Don't eat below your BMR
            without medical guidance; this is not medical advice.
          </p>
        </ResultPanel>
      )}
    </div>
  );
}
