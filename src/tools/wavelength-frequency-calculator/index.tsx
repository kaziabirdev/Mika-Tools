import { useMemo, useState } from 'react';
import { CalcError, fmtTrim, grid2, grid3, ModeTabs, num, NumField, ResultPanel, Stat } from '../../components/calc';
const C = 299792458;
function band(f: number) {
  if (f < 3e9) return 'Radio waves'; if (f < 3e11) return 'Microwaves';
  if (f < 4.3e14) return 'Infrared'; if (f < 7.5e14) return 'Visible light';
  if (f < 3e16) return 'Ultraviolet'; if (f < 3e19) return 'X-rays'; return 'Gamma rays';
}
export default function WavelengthFrequencyCalculator() {
  const [mode, setMode] = useState<'freq' | 'wave'>('freq');
  const [freq, setFreq] = useState('100'); const [wave, setWave] = useState('3');
  const res = useMemo(() => {
    if (mode === 'freq') {
      const f = num(freq); if (f === null || f <= 0) return { error: 'Enter a frequency more than 0 MHz.' };
      const hz = f * 1e6; return { error: null, hz, lambda: C / hz };
    }
    const w = num(wave); if (w === null || w <= 0) return { error: 'Enter a wavelength more than 0 metres.' };
    return { error: null, hz: C / w, lambda: w };
  }, [mode, freq, wave]);
  return (<div className="space-y-5">
    <div className="panel space-y-4">
      <ModeTabs value={mode} onChange={setMode} options={[{ value: 'freq', label: 'Frequency → wavelength' }, { value: 'wave', label: 'Wavelength → frequency' }]} />
      <div className={grid2}>
        {mode === 'freq'
          ? <NumField label="Frequency" value={freq} onChange={setFreq} suffix="MHz" min="0" />
          : <NumField label="Wavelength" value={wave} onChange={setWave} suffix="m" min="0" />}
      </div><CalcError message={res.error} /></div>
    {!res.error && res.lambda !== undefined && (
      <ResultPanel copyText={`Wavelength ${fmtTrim(res.lambda, 6)} m, frequency ${fmtTrim(res.hz! / 1e6, 6)} MHz (${band(res.hz!)})`}>
        <div className={grid3}>
          <Stat hero label="Wavelength λ" value={`${fmtTrim(res.lambda, 6)} m`} sub={`${fmtTrim(res.lambda * 100, 4)} cm`} />
          <Stat label="Frequency" value={`${fmtTrim(res.hz! / 1e6, 6)} MHz`} sub={`${fmtTrim(res.hz!, 4)} Hz`} />
          <Stat label="EM spectrum" value={band(res.hz!)} />
        </div>
        <p className="text-xs opacity-60">c = λ × f with c = 299,792,458 m/s in vacuum; slightly slower in air or materials.</p>
      </ResultPanel>)}
  </div>);
}
