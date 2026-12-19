import { UnitConverter, linear } from '../../components/converter';

export default function PressureConverter() {
  return (
    <UnitConverter
  units={[
    linear('pa', 'Pascals (Pa)', 'Pa', 1),
    linear('kpa', 'Kilopascals (kPa)', 'kPa', 1000),
    linear('bar', 'Bar', 'bar', 100000),
    linear('psi', 'Pounds per sq in (psi)', 'psi', 6894.757293168),
    linear('atm', 'Atmospheres (atm)', 'atm', 101325),
    linear('mmhg', 'Millimetres of mercury (mmHg)', 'mmHg', 133.322387415),
  ]} defaultValue="1" defaultFrom="atm" defaultTo="kpa"
  negativeError="Pressure cannot be negative."
  note="1 atm = 101,325 Pa = 1.01325 bar exactly (standard atmosphere)."
    />
  );
}
