import { UnitConverter, linear } from '../../components/converter';

export default function LengthConverter() {
  return (
    <UnitConverter
  units={[
    linear('mm', 'Millimetres (mm)', 'mm', 0.001),
    linear('cm', 'Centimetres (cm)', 'cm', 0.01),
    linear('m', 'Metres (m)', 'm', 1),
    linear('km', 'Kilometres (km)', 'km', 1000),
    linear('in', 'Inches (in)', 'in', 0.0254),
    linear('ft', 'Feet (ft)', 'ft', 0.3048),
    linear('yd', 'Yards (yd)', 'yd', 0.9144),
    linear('mi', 'Miles (mi)', 'mi', 1609.344),
    linear('nmi', 'Nautical miles (nmi)', 'nmi', 1852),
  ]} defaultValue="1" defaultFrom="km" defaultTo="mi"
  negativeError="Length cannot be negative."
  note="Exact definitions: 1 in = 25.4 mm, 1 mi = 1,609.344 m, 1 nmi = 1,852 m."
    />
  );
}
