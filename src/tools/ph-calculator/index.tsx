import { useMemo, useState } from 'react';
import { CalcError, fmt, grid2, grid3, ModeTabs, num, NumField, ResultPanel, Stat } from '../../components/calc';
export default function PhCalculator() {
  const [mode, setMode] = useState<'conc' | 'ph'>('conc');
  const [conc, setConc] = useState('0.001'); const [ph, setPh] = useState('7');
  const res = useMemo(() => {
    if (mode === 'conc') {
      const c = num(conc); if (c === null || c <= 0) return { error: 'Enter a hydrogen-ion concentration more than 0 mol/L.' };
      return { error: null, ph: -Math.log10(c), conc: c };
    }
    const p = num(ph); if (p === null) return { error: 'Enter a pH value.' };
    return { error: null, ph: p, conc: 10 ** (-p) };
  }, [mode, conc, ph]);
  const nature = res.ph === undefined ? '' : res.ph < 6.95 ? 'Acidic' : res.ph > 7.05 ? 'Basic (alkaline)' : 'Neutral';
  return (<div className="space-y-5">
    <div className="panel space-y-4">
      <ModeTabs value={mode} onChange={setMode} options={[{ value: 'conc', label: '[H⁺] → pH' }, { value: 'ph', label: 'pH → [H⁺]' }]} />
      <div className={grid2}>
        {mode === 'conc'
          ? <NumField label="Hydrogen-ion concentration [H⁺]" value={conc} onChange={setConc} suffix="mol/L" min="0" />
          : <NumField label="pH" value={ph} onChange={setPh} />}
      </div><CalcError message={res.error} /></div>
    {!res.error && res.ph !== undefined && (
      <ResultPanel copyText={`pH ${fmt(res.ph)}, [H+] ${res.conc!.toExponential(3)} mol/L (${nature})`}>
        <div className={grid3}>
          <Stat hero label="pH" value={fmt(res.ph)} sub={nature} />
          <Stat label="[H⁺] concentration" value={`${res.conc!.toExponential(3)} mol/L`} />
          <Stat label="pOH (at 25 °C)" value={fmt(14 - res.ph)} />
        </div>
        <p className="text-xs opacity-60">pH = −log₁₀[H⁺]. Each pH unit is a 10× change in acidity. Neutral is 7.00 at 25 °C.</p>
      </ResultPanel>)}
  </div>);
}
