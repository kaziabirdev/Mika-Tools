import { useMemo, useState } from 'react';
import { CalcError, NumField, ResultPanel, SelectField, Stat, fmt, grid2, grid3, num } from '../../components/calc';

type DistUnit = 'km' | 'miles';
type EffUnit = 'kmpl' | 'lp100' | 'mpg';
type PriceUnit = 'liter' | 'gallon';

const KM_PER_MILE = 1.609344;
const LITERS_PER_GALLON = 3.785411784; // US gallon

export default function FuelCostCalculator() {
  const [distance, setDistance] = useState('300');
  const [distUnit, setDistUnit] = useState<DistUnit>('km');
  const [efficiency, setEfficiency] = useState('15');
  const [effUnit, setEffUnit] = useState<EffUnit>('kmpl');
  const [price, setPrice] = useState('130');
  const [priceUnit, setPriceUnit] = useState<PriceUnit>('liter');
  const [roundTrip, setRoundTrip] = useState(false);

  const r = useMemo(() => {
    const d = num(distance); const e = num(efficiency); const p = num(price);
    if (d === null || e === null || p === null) return { error: 'Enter distance, fuel efficiency and fuel price.' as string | null };
    if (d < 0 || p < 0) return { error: 'Distance and price cannot be negative.' as string | null };
    if (e <= 0) return { error: 'Fuel efficiency must be greater than zero.' as string | null };

    const km = (distUnit === 'km' ? d : d * KM_PER_MILE) * (roundTrip ? 2 : 1);
    // Convert efficiency to km per litre.
    const kmPerLiter = effUnit === 'kmpl' ? e
      : effUnit === 'lp100' ? 100 / e
      : (e * KM_PER_MILE) / LITERS_PER_GALLON; // mpg (US)
    const liters = km / kmPerLiter;
    const pricePerLiter = priceUnit === 'liter' ? p : p / LITERS_PER_GALLON;
    const cost = liters * pricePerLiter;
    return {
      error: null as string | null, km, liters, gallons: liters / LITERS_PER_GALLON, cost,
      perKm: km > 0 ? cost / km : 0, perMile: km > 0 ? cost / (km / KM_PER_MILE) : 0,
      lp100: 100 / kmPerLiter,
    };
  }, [distance, distUnit, efficiency, effUnit, price, priceUnit, roundTrip]);

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid2}>
          <NumField label="Trip distance" value={distance} onChange={setDistance} min="0" />
          <SelectField label="Distance unit" value={distUnit} onChange={setDistUnit} options={[
            { value: 'km', label: 'Kilometres (km)' }, { value: 'miles', label: 'Miles' },
          ]} />
        </div>
        <div className={grid2}>
          <NumField label="Fuel efficiency" value={efficiency} onChange={setEfficiency} min="0" />
          <SelectField label="Efficiency unit" value={effUnit} onChange={setEffUnit} options={[
            { value: 'kmpl', label: 'km per litre (km/L)' },
            { value: 'lp100', label: 'litres per 100 km (L/100km)' },
            { value: 'mpg', label: 'miles per gallon (mpg, US)' },
          ]} />
        </div>
        <div className={grid2}>
          <NumField label="Fuel price" value={price} onChange={setPrice} min="0" />
          <SelectField label="Price per" value={priceUnit} onChange={setPriceUnit} options={[
            { value: 'liter', label: 'Litre' }, { value: 'gallon', label: 'Gallon (US)' },
          ]} />
        </div>
        <label className="flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" checked={roundTrip} onChange={(e) => setRoundTrip(e.target.checked)} className="h-4 w-4 accent-violet-600" />
          Round trip (double the distance)
        </label>
      </div>
      <CalcError message={r.error} />
      {!r.error && r.cost !== undefined && (
        <ResultPanel copyText={`Fuel needed: ${fmt(r.liters!)} L (${fmt(r.gallons!)} US gal) for ${fmt(r.km!, 1)} km; trip cost: ${fmt(r.cost)}.`}>
          <Stat hero label="Trip fuel cost" value={fmt(r.cost)} sub={`${fmt(r.km!, 1)} km total`} />
          <div className={grid3}>
            <Stat label="Fuel needed" value={`${fmt(r.liters!)} L`} sub={`${fmt(r.gallons!)} US gallons`} />
            <Stat label="Cost per km" value={fmt(r.perKm!)} sub={`${fmt(r.perMile!)} per mile`} />
            <Stat label="Consumption" value={`${fmt(r.lp100!)} L/100km`} />
          </div>
        </ResultPanel>
      )}
    </div>
  );
}
