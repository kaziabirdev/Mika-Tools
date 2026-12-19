import { UnitConverter, linear } from '../../components/converter';

export default function SpeedConverter() {
  return (
    <UnitConverter
  units={[
    linear('kmh', 'Kilometres per hour (km/h)', 'km/h', 1 / 3.6),
    linear('mph', 'Miles per hour (mph)', 'mph', 0.44704),
    linear('ms', 'Metres per second (m/s)', 'm/s', 1),
    linear('knot', 'Knots (kn)', 'kn', 1852 / 3600),
    linear('fts', 'Feet per second (ft/s)', 'ft/s', 0.3048),
  ]} defaultValue="100" defaultFrom="kmh" defaultTo="mph"
  negativeError="Speed cannot be negative."
  note="1 knot = 1 nautical mile per hour = 1.852 km/h exactly."
    />
  );
}
