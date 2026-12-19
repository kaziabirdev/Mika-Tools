import { UnitConverter } from '../../components/converter';

export default function TemperatureConverter() {
  return (
    <UnitConverter
  units={[
    { id: 'c', label: 'Celsius (°C)', symbol: '°C', toBase: (v) => v, fromBase: (v) => v },
    { id: 'f', label: 'Fahrenheit (°F)', symbol: '°F', toBase: (v) => ((v - 32) * 5) / 9, fromBase: (v) => (v * 9) / 5 + 32 },
    { id: 'k', label: 'Kelvin (K)', symbol: 'K', toBase: (v) => v - 273.15, fromBase: (v) => v + 273.15 },
  ]} defaultValue="100" defaultFrom="c" defaultTo="f"
  note="°F = °C × 9/5 + 32 · K = °C + 273.15. Absolute zero is −273.15 °C / 0 K."
    />
  );
}
