import { useMemo, useState } from 'react';
import { CalcError, fmt, grid2, grid3, ModeTabs, num, NumField, ResultPanel, Stat } from '../../components/calc';
export default function DecibelCalculator() {
  const [mode, setMode] = useState<'power' | 'amplitude'>('power');
  const [ratio, setRatio] = useState('100');
  const res = useMemo(() => {
    const r = num(ratio);
    if (r === null || r <= 0) return { error: 'Enter a ratio more than 0 (e.g. 100 means 100× the reference).' };
    const db = (mode === 'power' ? 10 : 20) * Math.log10(r);
    return { error: null, db, powerRatio: mode === 'power' ? r : r * r };
  }, [mode, ratio]);
  return (<div className="space-y-5">
    <div className="panel space-y-4">
      <ModeTabs value={mode} onChange={setMode} options={[{ value: 'power', label: 'Power / intensity ratio (10·log)' }, { value: 'amplitude', label: 'Amplitude / voltage ratio (20·log)' }]} />
      <div className={grid2}><NumField label="Ratio to reference" value={ratio} onChange={setRatio} suffix="×" min="0" /></div>
      <CalcError message={res.error} /></div>
    {!res.error && res.db !== undefined && (
      <ResultPanel copyText={`${ratio}× ${mode} ratio = ${fmt(res.db)} dB`}>
        <div className={grid3}>
          <Stat hero label="Decibels" value={`${fmt(res.db)} dB`} />
          <Stat label="Equivalent power ratio" value={`${fmt(res.powerRatio!)}×`} />
          <Stat label="Rule of thumb" value="+10 dB = 10× power" sub="+3 dB ≈ double power" />
        </div>
        <p className="text-xs opacity-60">dB is relative: 0 dB means equal to the reference. Negative values mean weaker than reference.</p>
      </ResultPanel>)}
  </div>);
}
