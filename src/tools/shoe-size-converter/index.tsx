import { useMemo, useState } from 'react';
import { ModeTabs, ResultPanel, SelectField, Stat, grid3 } from '../../components/calc';

interface Row { us: number; uk: number; eu: number; cm: number }

// Standard international reference chart (foot length in cm).
const MEN: Row[] = [
  { us: 6, uk: 5.5, eu: 38.5, cm: 24.0 }, { us: 6.5, uk: 6, eu: 39, cm: 24.5 },
  { us: 7, uk: 6.5, eu: 40, cm: 25.0 }, { us: 7.5, uk: 7, eu: 40.5, cm: 25.4 },
  { us: 8, uk: 7.5, eu: 41, cm: 25.7 }, { us: 8.5, uk: 8, eu: 42, cm: 26.0 },
  { us: 9, uk: 8.5, eu: 42.5, cm: 26.5 }, { us: 9.5, uk: 9, eu: 43, cm: 27.0 },
  { us: 10, uk: 9.5, eu: 44, cm: 27.4 }, { us: 10.5, uk: 10, eu: 44.5, cm: 27.8 },
  { us: 11, uk: 10.5, eu: 45, cm: 28.3 }, { us: 11.5, uk: 11, eu: 45.5, cm: 28.8 },
  { us: 12, uk: 11.5, eu: 46, cm: 29.2 }, { us: 13, uk: 12.5, eu: 47.5, cm: 30.1 },
  { us: 14, uk: 13.5, eu: 48.5, cm: 31.0 },
];
const WOMEN: Row[] = [
  { us: 5, uk: 3, eu: 35.5, cm: 22.0 }, { us: 5.5, uk: 3.5, eu: 36, cm: 22.4 },
  { us: 6, uk: 4, eu: 36.5, cm: 22.8 }, { us: 6.5, uk: 4.5, eu: 37.5, cm: 23.3 },
  { us: 7, uk: 5, eu: 38, cm: 23.7 }, { us: 7.5, uk: 5.5, eu: 38.5, cm: 24.1 },
  { us: 8, uk: 6, eu: 39, cm: 24.5 }, { us: 8.5, uk: 6.5, eu: 40, cm: 24.9 },
  { us: 9, uk: 7, eu: 40.5, cm: 25.4 }, { us: 9.5, uk: 7.5, eu: 41, cm: 25.7 },
  { us: 10, uk: 8, eu: 42, cm: 26.2 }, { us: 10.5, uk: 8.5, eu: 42.5, cm: 26.7 },
  { us: 11, uk: 9, eu: 43, cm: 27.1 }, { us: 12, uk: 10, eu: 44, cm: 28.0 },
];

type System = 'us' | 'uk' | 'eu' | 'cm';
const SYSTEMS: { value: System; label: string }[] = [
  { value: 'us', label: 'US' }, { value: 'uk', label: 'UK' },
  { value: 'eu', label: 'EU' }, { value: 'cm', label: 'Foot length (cm)' },
];

export default function ShoeSizeConverter() {
  const [gender, setGender] = useState<'men' | 'women'>('men');
  const [system, setSystem] = useState<System>('us');
  const [size, setSize] = useState('9');

  const rows = gender === 'men' ? MEN : WOMEN;
  const sizeOptions = useMemo(
    () => [...new Set(rows.map((r) => String(r[system])))].map((v) => ({ value: v, label: v })),
    [rows, system],
  );
  const effectiveSize = sizeOptions.some((o) => o.value === size) ? size : sizeOptions[0].value;
  const row = rows.find((r) => String(r[system]) === effectiveSize) ?? rows[0];

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <ModeTabs value={gender} onChange={setGender} options={[
          { value: 'men', label: 'Men' }, { value: 'women', label: 'Women' },
        ]} />
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField label="Size system" value={system} onChange={setSystem} options={SYSTEMS} />
          <SelectField label="Your size" value={effectiveSize} onChange={setSize} options={sizeOptions} />
        </div>
        <p className="text-sm opacity-70">
          Standard international reference chart. Brands vary — when in doubt, match by foot length in cm.
        </p>
      </div>
      <ResultPanel copyText={`${gender === 'men' ? 'Men' : 'Women'} shoe size — US ${row.us}, UK ${row.uk}, EU ${row.eu}, foot ${row.cm} cm`}>
        <div className={grid3}>
          <Stat hero label="US" value={String(row.us)} />
          <Stat label="UK" value={String(row.uk)} />
          <Stat label="EU" value={String(row.eu)} />
        </div>
        <Stat label="Foot length" value={`${row.cm} cm`} sub="Standard reference — brands may differ by half a size" />
      </ResultPanel>
    </div>
  );
}
