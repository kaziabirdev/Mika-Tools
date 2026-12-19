import { useMemo, useState } from 'react';
import { CalcError, fmtTrim, grid3, num, NumField, ResultPanel, SelectField, Stat } from '../../components/calc';
import { Note } from '../../components/batch27';
export default function WaistHipRatioCalculator() {
  const [waist, setWaist] = useState('80');
  const [hip, setHip] = useState('100');
  const [sex, setSex] = useState<'women' | 'men'>('women');
  const r = useMemo(() => {
    const W = num(waist), H = num(hip);
    if (W === null || H === null) return { error: 'Enter waist and hip measurements.' };
    if (W <= 0 || H <= 0) return { error: 'Measurements must be more than 0.' };
    const ratio = W / H;
    const threshold = sex === 'men' ? 0.9 : 0.85;
    return { error: null, ratio, threshold, above: ratio >= threshold };
  }, [waist, hip, sex]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid3}>
          <NumField label="Waist" value={waist} onChange={setWaist} suffix="cm" min="0" />
          <NumField label="Hip" value={hip} onChange={setHip} suffix="cm" min="0" />
          <SelectField label="Reference range for" value={sex} onChange={setSex} options={[
            { value: 'women', label: 'Women' }, { value: 'men', label: 'Men' },
          ]} />
        </div>
        <CalcError message={r.error} />
      </div>
      {!r.error && r.ratio !== undefined && (
        <ResultPanel copyText={`Waist-hip ratio ${fmtTrim(r.ratio, 2)} (${r.above ? 'at/above' : 'below'} the WHO ${r.threshold} reference)`}>
          <div className={grid3}>
            <Stat hero label="Waist-hip ratio" value={fmtTrim(r.ratio, 2)} sub={r.above ? 'at/above the WHO reference cut-off' : 'below the WHO reference cut-off'} />
            <Stat label="WHO reference" value={`< ${r.threshold}`} sub={sex === 'men' ? 'for men' : 'for women'} />
            <Stat label="Waist" value={`${waist} cm`} sub={`hip ${hip} cm`} />
          </div>
          <Note>Measure waist at the narrowest point (or navel) and hips at the widest point, tape level, after breathing out. WHO cites ≥0.90 (men) / ≥0.85 (women) as substantially increased metabolic risk. General information, not medical advice.</Note>
        </ResultPanel>
      )}
    </div>
  );
}
