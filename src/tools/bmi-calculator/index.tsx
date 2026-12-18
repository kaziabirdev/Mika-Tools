import { useMemo, useState } from 'react';
import { CalcError, ModeTabs, NumField, ResultPanel, Stat, fmt, grid2, grid3, num } from '../../components/calc';

export default function BmiCalculator() {
  const [unit, setUnit] = useState<'metric' | 'imperial'>('metric');
  const [weight, setWeight] = useState('70');       // kg or lb
  const [heightCm, setHeightCm] = useState('175');
  const [feet, setFeet] = useState('5');
  const [inches, setInches] = useState('9');

  const r = useMemo(() => {
    const w = num(weight);
    let kg: number | null = null;
    let m: number | null = null;
    if (unit === 'metric') {
      const cm = num(heightCm);
      kg = w; m = cm === null ? null : cm / 100;
    } else {
      const ft = num(feet); const inch = num(inches);
      kg = w === null ? null : w * 0.45359237;
      m = ft === null || inch === null ? null : (ft * 12 + inch) * 0.0254;
    }
    if (kg === null || m === null) return { error: 'Enter your weight and height.' as string | null };
    if (kg <= 0 || m <= 0) return { error: 'Weight and height must be greater than zero.' as string | null };
    if (m < 0.5 || m > 2.8) return { error: 'Height looks unrealistic — check the value and unit.' as string | null };

    const bmi = kg / (m * m);
    const category = bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Healthy weight' : bmi < 30 ? 'Overweight' : 'Obesity';
    const lowKg = 18.5 * m * m;
    const highKg = 24.9 * m * m;
    const toDisplay = (v: number) => unit === 'metric' ? `${fmt(v, 1)} kg` : `${fmt(v / 0.45359237, 1)} lb`;
    return { error: null as string | null, bmi, category, low: toDisplay(lowKg), high: toDisplay(highKg) };
  }, [unit, weight, heightCm, feet, inches]);

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <ModeTabs value={unit} onChange={setUnit} options={[
          { value: 'metric', label: 'Metric (kg, cm)' },
          { value: 'imperial', label: 'Imperial (lb, ft/in)' },
        ]} />
        <div className={grid2}>
          <NumField label="Weight" value={weight} onChange={setWeight} suffix={unit === 'metric' ? 'kg' : 'lb'} min="0" />
          {unit === 'metric'
            ? <NumField label="Height" value={heightCm} onChange={setHeightCm} suffix="cm" min="0" />
            : (
              <div className={grid2}>
                <NumField label="Height (feet)" value={feet} onChange={setFeet} suffix="ft" min="0" />
                <NumField label="Height (inches)" value={inches} onChange={setInches} suffix="in" min="0" />
              </div>
            )}
        </div>
      </div>
      <CalcError message={r.error} />
      {!r.error && r.bmi !== undefined && (
        <ResultPanel copyText={`BMI: ${fmt(r.bmi, 1)} (${r.category}). Healthy weight range for this height: ${r.low} – ${r.high}.`}>
          <Stat hero label="Your BMI" value={fmt(r.bmi, 1)} sub={r.category} />
          <div className={grid3}>
            <Stat label="Category (WHO, adults)" value={r.category!} />
            <Stat label="Healthy range starts" value={r.low!} sub="BMI 18.5" />
            <Stat label="Healthy range ends" value={r.high!} sub="BMI 24.9" />
          </div>
          <p className="text-sm opacity-70">BMI is a screening measure for adults and does not account for muscle mass, age or body composition.</p>
        </ResultPanel>
      )}
    </div>
  );
}
