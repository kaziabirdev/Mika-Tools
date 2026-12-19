import { UnitConverter, linear } from '../../components/converter';

export default function AreaConverter() {
  return (
    <UnitConverter
  units={[
    linear('cm2', 'Square centimetres (cm²)', 'cm²', 0.0001),
    linear('m2', 'Square metres (m²)', 'm²', 1),
    linear('km2', 'Square kilometres (km²)', 'km²', 1000000),
    linear('ft2', 'Square feet (ft²)', 'ft²', 0.09290304),
    linear('acre', 'Acres', 'acre', 4046.8564224),
    linear('ha', 'Hectares (ha)', 'ha', 10000),
    linear('mi2', 'Square miles (mi²)', 'mi²', 2589988.110336),
  ]} defaultValue="1" defaultFrom="acre" defaultTo="m2"
  negativeError="Area cannot be negative."
  note="1 acre = 43,560 ft² = 4,046.8564224 m² exactly. 1 hectare = 10,000 m²."
    />
  );
}
