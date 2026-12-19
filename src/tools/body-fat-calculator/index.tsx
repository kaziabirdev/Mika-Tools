import { useMemo, useState } from 'react';
import { CalcError, fmt, grid3, ModeTabs, num, NumField, ResultPanel, Stat } from '../../components/calc';

function category(sex: 'male' | 'female', pct: number): string {
  const bands = sex === 'male'
    ? [[6, 'Essential fat'], [14, 'Athletes'], [18, 'Fitness'], [25, 'Average'], [Infinity, 'Obese']]
    : [[14, 'Essential fat'], [21, 'Athletes'], [25, 'Fitness'], [32, 'Average'], [Infinity, 'Obese']];
  return (bands.find(([max]) => pct < (max as number))?.[1] as string) ?? 'Obese';
}

export default function BodyFatCalculator() {
  const [sex, setSex] = useState<'male' | 'female'>('male');
  const [height, setHeight] = useState('180');
  const [neck, setNeck] = useState('38');
  const [waist, setWaist] = useState('90');
  const [hip, setHip] = useState('95');
  const [weight, setWeight] = useState('80');

  const r = useMemo(() => {
    const H = num(height), N = num(neck), W = num(waist), Hp = num(hip), Wt = num(weight);
    if (H === null || N === null || W === null || (sex === 'female' && Hp === null))
      return { error: 'Enter height, neck and waist circumferences (plus hip for females).' };
    if (H < 100 || H > 250) return { error: 'Height must be between 100 and 250 cm.' };
    if (N <= 0 || W <= N) return { error: 'Waist must be larger than neck — check your measurements.' };
    if (sex === 'female' && (Hp! + W - N) <= 0) return { error: 'Check waist, hip and neck measurements.' };
    // US Navy circumference method (cm)
    const pct = sex === 'male'
      ? 495 / (1.0324 - 0.19077 * Math.log10(W - N) + 0.15456 * Math.log10(H)) - 450
      : 495 / (1.29579 - 0.35004 * Math.log10(W + Hp! - N) + 0.22100 * Math.log10(H)) - 450;
    if (!Number.isFinite(pct) || pct < 1 || pct > 70)
      return { error: 'Result is outside the plausible range — re-measure carefully (tape snug, not tight).' };
    const fatMass = Wt !== null && Wt > 0 ? (Wt * pct) / 100 : null;
    return { error: null, pct, cat: category(sex, pct), fatMass, leanMass: fatMass !== null ? Wt! - fatMass : null };
  }, [sex, height, neck, waist, hip, weight]);

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <ModeTabs value={sex} onChange={setSex} options={[{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }]} />
        <div className={grid3}>
          <NumField label="Height" value={height} onChange={setHeight} suffix="cm" min="100" />
          <NumField label="Neck circumference" value={neck} onChange={setNeck} suffix="cm" min="0" />
          <NumField label="Waist circumference" value={waist} onChange={setWaist} suffix="cm" min="0" />
          {sex === 'female' && <NumField label="Hip circumference" value={hip} onChange={setHip} suffix="cm" min="0" />}
          <NumField label="Weight (optional)" value={weight} onChange={setWeight} suffix="kg" min="0" />
        </div>
        <CalcError message={r.error} />
        <p className="text-sm opacity-70">Measure waist at the navel, neck just below the larynx — tape snug but not compressing skin.</p>
      </div>
      {!r.error && r.pct !== undefined && (
        <ResultPanel copyText={`Body fat ≈ ${fmt(r.pct, 1)}% (${r.cat}, US Navy method)`}>
          <div className={grid3}>
            <Stat hero label="Estimated body fat" value={`${fmt(r.pct, 1)}%`} sub={r.cat} />
            {r.fatMass !== null && <Stat label="Fat mass" value={`${fmt(r.fatMass, 1)} kg`} sub="of your weight" />}
            {r.leanMass !== null && <Stat label="Lean mass" value={`${fmt(r.leanMass, 1)} kg`} sub="muscle, bone, water, organs" />}
          </div>
          <p className="text-xs opacity-60">
            US Navy circumference method — an estimate, typically within a few percentage points of lab methods.
            Not a medical measurement.
          </p>
        </ResultPanel>
      )}
    </div>
  );
}
