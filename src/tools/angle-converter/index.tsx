import { UnitConverter, linear } from '../../components/converter';

export default function AngleConverter() {
  return (
    <UnitConverter
  units={[
    linear('deg', 'Degrees (°)', '°', 1),
    linear('rad', 'Radians (rad)', 'rad', 180 / Math.PI),
    linear('grad', 'Gradians (gon)', 'gon', 0.9),
    linear('arcmin', 'Arcminutes (′)', '′', 1 / 60),
    linear('arcsec', 'Arcseconds (″)', '″', 1 / 3600),
    linear('turn', 'Turns / revolutions', 'turns', 360),
  ]} defaultValue="180" defaultFrom="deg" defaultTo="rad"
  note="π radians = 180°. A full circle is 360° = 400 gradians = 1 turn."
    />
  );
}
