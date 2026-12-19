import { UnitConverter, linear } from '../../components/converter';

export default function EnergyConverter() {
  return (
    <UnitConverter
  units={[
    linear('j', 'Joules (J)', 'J', 1),
    linear('kj', 'Kilojoules (kJ)', 'kJ', 1000),
    linear('cal', 'Calories (cal)', 'cal', 4.184),
    linear('kcal', 'Kilocalories (kcal)', 'kcal', 4184),
    linear('wh', 'Watt-hours (Wh)', 'Wh', 3600),
    linear('kwh', 'Kilowatt-hours (kWh)', 'kWh', 3600000),
  ]} defaultValue="1" defaultFrom="kwh" defaultTo="kj"
  negativeError="Energy cannot be negative."
  note="1 cal = 4.184 J exactly (thermochemical). Food 'Calories' are kilocalories. 1 kWh = 3.6 MJ."
    />
  );
}
