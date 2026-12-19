import { UnitConverter, linear } from '../../components/converter';

export default function VolumeConverter() {
  return (
    <UnitConverter
  units={[
    linear('ml', 'Millilitres (ml)', 'ml', 0.001),
    linear('l', 'Litres (L)', 'L', 1),
    linear('m3', 'Cubic metres (m³)', 'm³', 1000),
    linear('gal', 'US gallons (gal)', 'gal', 3.785411784),
    linear('floz', 'US fluid ounces (fl oz)', 'fl oz', 0.0295735295625),
    linear('cup', 'US cups', 'cup', 0.2365882365),
    linear('tbsp', 'Tablespoons (tbsp)', 'tbsp', 0.01478676478125),
    linear('tsp', 'Teaspoons (tsp)', 'tsp', 0.00492892159375),
  ]} defaultValue="1" defaultFrom="gal" defaultTo="l"
  negativeError="Volume cannot be negative."
  note="US customary units: 1 gal = 3.785411784 L exactly, 1 cup = 236.588 ml."
    />
  );
}
