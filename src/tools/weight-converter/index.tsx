import { UnitConverter, linear } from '../../components/converter';

export default function WeightConverter() {
  return (
    <UnitConverter
  units={[
    linear('mg', 'Milligrams (mg)', 'mg', 0.000001),
    linear('g', 'Grams (g)', 'g', 0.001),
    linear('kg', 'Kilograms (kg)', 'kg', 1),
    linear('t', 'Tonnes (t)', 't', 1000),
    linear('oz', 'Ounces (oz)', 'oz', 0.028349523125),
    linear('lb', 'Pounds (lb)', 'lb', 0.45359237),
    linear('stone', 'Stone (st)', 'st', 6.35029318),
  ]} defaultValue="70" defaultFrom="kg" defaultTo="lb"
  negativeError="Weight cannot be negative."
  note="Exact definitions: 1 lb = 0.45359237 kg, 1 stone = 14 lb."
    />
  );
}
