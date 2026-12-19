import { useMemo, useState } from 'react';
import { CalcError, fmtTrim, grid3, num, NumField, ResultPanel, SelectField, Stat } from '../../components/calc';
import { Note } from '../../components/batch27';
const FACTORS = { sedentary: 0.8, active: 1.2, muscle: 1.6, athlete: 2.0 } as const;
export default function ProteinIntakeCalculator() {
  const [weight, setWeight] = useState('70');
  const [goal, setGoal] = useState<keyof typeof FACTORS>('muscle');
  const [meals, setMeals] = useState('3');
  const r = useMemo(() => {
    const W = num(weight), M = num(meals);
    if (W === null || M === null) return { error: 'Enter weight and meals per day.' };
    if (W <= 0 || M < 1 || M > 10) return { error: 'Weight must be more than 0; meals 1–10.' };
    const grams = W * FACTORS[goal];
    return { error: null, grams, kcal: grams * 4, perMeal: grams / M, factor: FACTORS[goal] };
  }, [weight, goal, meals]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid3}>
          <NumField label="Body weight" value={weight} onChange={setWeight} suffix="kg" min="0" />
          <SelectField label="Goal / activity" value={goal} onChange={setGoal} options={[
            { value: 'sedentary', label: 'Sedentary (0.8 g/kg)' },
            { value: 'active', label: 'Active (1.2 g/kg)' },
            { value: 'muscle', label: 'Building muscle (1.6 g/kg)' },
            { value: 'athlete', label: 'Athlete (2.0 g/kg)' },
          ]} />
          <NumField label="Meals per day" value={meals} onChange={setMeals} min="1" />
        </div>
        <CalcError message={r.error} />
      </div>
      {!r.error && r.grams !== undefined && (
        <ResultPanel copyText={`Protein target ${fmtTrim(r.grams, 0)} g/day (${r.factor} g/kg), about ${fmtTrim(r.perMeal!, 0)} g per meal`}>
          <div className={grid3}>
            <Stat hero label="Protein per day" value={`${fmtTrim(r.grams, 0)} g`} sub={`${r.factor} g per kg body weight`} />
            <Stat label="Per meal" value={`${fmtTrim(r.perMeal!, 0)} g`} sub={`across ${meals} meals`} />
            <Stat label="Calories from protein" value={`${fmtTrim(r.kcal!, 0)} kcal`} />
          </div>
          <Note>0.8 g/kg is the standard RDA for sedentary adults; sports-nutrition research supports 1.6–2.2 g/kg for muscle gain. People with kidney conditions should follow their clinician's advice.</Note>
        </ResultPanel>
      )}
    </div>
  );
}
