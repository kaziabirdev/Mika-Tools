import { useMemo, useState } from 'react';
import { CalcError, ModeTabs, NumField, ResultPanel, Stat, fmtTrim, num } from '../../components/calc';

type Mode = 'radius' | 'diameter' | 'circumference' | 'area';
export default function CircleCalculator() {
  const [mode, setMode] = useState<Mode>('radius');
  const [vS, setV] = useState('5');
  const r = useMemo(() => {
    const v = num(vS);
    if (v === null || v <= 0) return { error: 'Enter a positive value.' as string | null };
    const radius = mode === 'radius' ? v : mode === 'diameter' ? v / 2 : mode === 'circumference' ? v / (2 * Math.PI) : Math.sqrt(v / Math.PI);
    return { error: null as string | null, radius, diameter: radius * 2, circumference: 2 * Math.PI * radius, area: Math.PI * radius * radius };
  }, [mode, vS]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <ModeTabs value={mode} onChange={setMode} options={[
          { value: 'radius', label: 'From radius' }, { value: 'diameter', label: 'From diameter' },
          { value: 'circumference', label: 'From circumference' }, { value: 'area', label: 'From area' }]} />
        <NumField label={mode[0].toUpperCase() + mode.slice(1)} value={vS} onChange={setV} />
      </div>
      <CalcError message={r.error} />
      {!r.error && (
        <ResultPanel copyText={`r=${fmtTrim(r.radius!, 6)}, d=${fmtTrim(r.diameter!, 6)}, C=${fmtTrim(r.circumference!, 6)}, A=${fmtTrim(r.area!, 6)}`}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Stat hero label="Area (πr²)" value={fmtTrim(r.area!, 4)} />
            <Stat hero label="Circumference (2πr)" value={fmtTrim(r.circumference!, 4)} />
            <Stat label="Radius" value={fmtTrim(r.radius!, 6)} />
            <Stat label="Diameter" value={fmtTrim(r.diameter!, 6)} />
          </div>
        </ResultPanel>
      )}
    </div>
  );
}
