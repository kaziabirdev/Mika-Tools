import { useMemo, useState } from 'react';
import { CalcError, fmt, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';

export default function ElectricityCostCalculator() {
  const [watts, setWatts] = useState('1000');
  const [hours, setHours] = useState('5');
  const [rate, setRate] = useState('0.20');
  const r = useMemo(() => {
    const W = num(watts), H = num(hours), R = num(rate);
    if (W === null || H === null || R === null) return { error: 'Enter watts, hours per day and price per kWh.' };
    if (W <= 0 || W > 100000) return { error: 'Watts must be between 1 and 100,000.' };
    if (H <= 0 || H > 24) return { error: 'Hours per day must be between 0 and 24.' };
    if (R < 0) return { error: 'Price per kWh cannot be negative.' };
    const kwhDay = W / 1000 * H;
    return {
      error: null, kwhDay,
      day: kwhDay * R, month: kwhDay * R * 365 / 12, year: kwhDay * R * 365,
      kwhYear: kwhDay * 365,
    };
  }, [watts, hours, rate]);

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid3}>
          <NumField label="Appliance power" value={watts} onChange={setWatts} suffix="W" min="0" />
          <NumField label="Use per day" value={hours} onChange={setHours} suffix="hours" min="0" />
          <NumField label="Electricity price" value={rate} onChange={setRate} suffix="$/kWh" min="0" />
        </div>
        <CalcError message={r.error} />
      </div>
      {!r.error && r.day !== undefined && (
        <ResultPanel copyText={`Electricity cost: $${fmt(r.day)} / day, $${fmt(r.month!)} / month, $${fmt(r.year!)} / year (${fmt(r.kwhDay!, 2)} kWh/day)`}>
          <div className={grid3}>
            <Stat hero label="Cost per day" value={`$${fmt(r.day)}`} sub={`${fmt(r.kwhDay!, 2)} kWh / day`} />
            <Stat label="Cost per month" value={`$${fmt(r.month!)}`} sub="average month (365/12 days)" />
            <Stat label="Cost per year" value={`$${fmt(r.year!)}`} sub={`${fmt(r.kwhYear!, 0)} kWh / year`} />
          </div>
          <p className="text-xs opacity-60">
            Exact for constant power draw: kWh = watts ÷ 1000 × hours. Appliances that cycle
            (fridges, AC, heaters) average less than their rated watts.
          </p>
        </ResultPanel>
      )}
    </div>
  );
}
