import { UnitConverter, linear } from '../../components/converter';

export default function TimeConverter() {
  return (
    <UnitConverter
  units={[
    linear('ms', 'Milliseconds (ms)', 'ms', 0.001),
    linear('s', 'Seconds (s)', 's', 1),
    linear('min', 'Minutes (min)', 'min', 60),
    linear('h', 'Hours (h)', 'h', 3600),
    linear('day', 'Days', 'days', 86400),
    linear('week', 'Weeks', 'weeks', 604800),
    linear('year', 'Years (365.25 days)', 'years', 31557600),
  ]} defaultValue="1" defaultFrom="day" defaultTo="min"
  negativeError="Duration cannot be negative."
  note="A year here is the Julian year of 365.25 days (31,557,600 s), the standard for duration conversion."
    />
  );
}
