import { useState } from 'react';
import { ModeTabs, ResultPanel, SelectField, Stat, grid3 } from '../../components/calc';

interface Row { letter: string; us: string; uk: string; eu: string; measure: string }

// Standard international reference tables.
const WOMEN: Row[] = [
  { letter: 'XS', us: '0–2', uk: '4–6', eu: '32–34', measure: 'Bust 76–81 cm' },
  { letter: 'S', us: '4–6', uk: '8–10', eu: '36–38', measure: 'Bust 84–89 cm' },
  { letter: 'M', us: '8–10', uk: '12–14', eu: '40–42', measure: 'Bust 91–97 cm' },
  { letter: 'L', us: '12–14', uk: '16–18', eu: '44–46', measure: 'Bust 99–104 cm' },
  { letter: 'XL', us: '16–18', uk: '20–22', eu: '48–50', measure: 'Bust 107–112 cm' },
  { letter: 'XXL', us: '20–22', uk: '24–26', eu: '52–54', measure: 'Bust 114–122 cm' },
];
const MEN: Row[] = [
  { letter: 'XS', us: '34', uk: '34', eu: '44', measure: 'Chest 86 cm' },
  { letter: 'S', us: '36', uk: '36', eu: '46', measure: 'Chest 91 cm' },
  { letter: 'M', us: '38–40', uk: '38–40', eu: '48–50', measure: 'Chest 97–102 cm' },
  { letter: 'L', us: '42–44', uk: '42–44', eu: '52–54', measure: 'Chest 107–112 cm' },
  { letter: 'XL', us: '46–48', uk: '46–48', eu: '56–58', measure: 'Chest 117–122 cm' },
  { letter: 'XXL', us: '50–52', uk: '50–52', eu: '60–62', measure: 'Chest 127–132 cm' },
];

export default function ClothingSizeConverter() {
  const [gender, setGender] = useState<'women' | 'men'>('women');
  const [letter, setLetter] = useState('M');
  const rows = gender === 'women' ? WOMEN : MEN;
  const row = rows.find((r) => r.letter === letter) ?? rows[2];

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <ModeTabs value={gender} onChange={setGender} options={[
          { value: 'women', label: 'Women' }, { value: 'men', label: 'Men' },
        ]} />
        <SelectField
          label="Letter size" value={letter} onChange={setLetter}
          options={rows.map((r) => ({ value: r.letter, label: r.letter }))}
        />
        <p className="text-sm opacity-70">
          Standard reference table for tops/dresses. Brands and fits vary — always check the brand's own chart and body measurements.
        </p>
      </div>
      <ResultPanel copyText={`${gender === 'women' ? 'Women' : 'Men'} size ${row.letter} — US ${row.us}, UK ${row.uk}, EU ${row.eu} (${row.measure})`}>
        <div className={grid3}>
          <Stat hero label={`US (${row.letter})`} value={row.us} />
          <Stat label="UK" value={row.uk} />
          <Stat label="EU" value={row.eu} />
        </div>
        <Stat label="Body measurement" value={row.measure} sub="Standard reference — brands may differ" />
      </ResultPanel>
    </div>
  );
}
