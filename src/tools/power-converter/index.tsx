import { UnitConverter, linear } from '../../components/converter';

export default function PowerConverter() {
  return (
    <UnitConverter
  units={[
    linear('w', 'Watts (W)', 'W', 1),
    linear('kw', 'Kilowatts (kW)', 'kW', 1000),
    linear('hp', 'Horsepower, mechanical (hp)', 'hp', 745.6998715822702),
    linear('ps', 'Metric horsepower (PS)', 'PS', 735.49875),
  ]} defaultValue="100" defaultFrom="hp" defaultTo="kw"
  negativeError="Power cannot be negative."
  note="Mechanical hp (550 ft·lbf/s) = 745.7 W; metric PS = 735.5 W — car specs in Europe usually quote PS."
    />
  );
}
