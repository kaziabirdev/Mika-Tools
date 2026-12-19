import { UnitConverter, linear } from '../../components/converter';

export default function FuelEconomyConverter() {
  return (
    <UnitConverter
  units={[
    linear('kml', 'Kilometres per litre (km/L)', 'km/L', 1),
    { id: 'l100', label: 'Litres per 100 km (L/100km)', symbol: 'L/100km', toBase: (v) => 100 / v, fromBase: (v) => 100 / v },
    linear('mpgus', 'Miles per US gallon (mpg US)', 'mpg (US)', 1.609344 / 3.785411784),
    linear('mpguk', 'Miles per UK gallon (mpg UK)', 'mpg (UK)', 1.609344 / 4.54609),
  ]} defaultValue="15" defaultFrom="kml" defaultTo="l100"
  negativeError="Fuel economy cannot be negative."
  zeroError="Enter a value above zero — economy of 0 cannot be converted."
  note="L/100km is inverse: lower is better. UK gallons are larger than US gallons, so mpg (UK) reads higher."
    />
  );
}
