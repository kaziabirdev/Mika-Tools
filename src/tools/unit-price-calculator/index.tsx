import { useMemo, useState } from 'react';
import { CalcError, NumField, ResultPanel, SelectField, Stat, fmt, grid2, num } from '../../components/calc';

type Unit = 'g' | 'kg' | 'ml' | 'l' | 'pcs';
const UNITS: { value: Unit; label: string }[] = [
  { value: 'g', label: 'grams (g)' }, { value: 'kg', label: 'kilograms (kg)' },
  { value: 'ml', label: 'millilitres (ml)' }, { value: 'l', label: 'litres (L)' },
  { value: 'pcs', label: 'pieces (pcs)' },
];
const FAMILY: Record<Unit, { family: string; toBase: number; base: string }> = {
  g: { family: 'weight', toBase: 0.001, base: 'kg' },
  kg: { family: 'weight', toBase: 1, base: 'kg' },
  ml: { family: 'volume', toBase: 0.001, base: 'L' },
  l: { family: 'volume', toBase: 1, base: 'L' },
  pcs: { family: 'count', toBase: 1, base: 'pc' },
};

function ProductFields({ title, price, setPrice, qty, setQty, unit, setUnit }: {
  title: string; price: string; setPrice: (v: string) => void;
  qty: string; setQty: (v: string) => void; unit: Unit; setUnit: (v: Unit) => void;
}) {
  return (
    <div className="space-y-4">
      <h3 className="font-bold">{title}</h3>
      <NumField label={`${title} price`} value={price} onChange={setPrice} min="0" />
      <div className={grid2}>
        <NumField label={`${title} quantity`} value={qty} onChange={setQty} min="0" />
        <SelectField label={`${title} unit`} value={unit} onChange={setUnit} options={UNITS} />
      </div>
    </div>
  );
}

export default function UnitPriceCalculator() {
  const [priceA, setPriceA] = useState('450'); const [qtyA, setQtyA] = useState('500'); const [unitA, setUnitA] = useState<Unit>('g');
  const [priceB, setPriceB] = useState('820'); const [qtyB, setQtyB] = useState('1'); const [unitB, setUnitB] = useState<Unit>('kg');

  const r = useMemo(() => {
    const pa = num(priceA); const qa = num(qtyA); const pb = num(priceB); const qb = num(qtyB);
    if (pa === null || qa === null || pb === null || qb === null)
      return { error: 'Enter price and quantity for both products.' as string | null };
    if (pa < 0 || pb < 0) return { error: 'Prices cannot be negative.' as string | null };
    if (qa <= 0 || qb <= 0) return { error: 'Quantities must be greater than zero.' as string | null };
    if (FAMILY[unitA].family !== FAMILY[unitB].family)
      return { error: 'Both products must use the same kind of unit (weight, volume or pieces) to compare.' as string | null };
    const perA = pa / (qa * FAMILY[unitA].toBase);
    const perB = pb / (qb * FAMILY[unitB].toBase);
    const base = FAMILY[unitA].base;
    const cheaper = Math.abs(perA - perB) < 1e-9 ? 'Equal' : perA < perB ? 'Product A' : 'Product B';
    const savingPct = cheaper === 'Equal' ? 0 : (Math.abs(perA - perB) / Math.max(perA, perB)) * 100;
    return { error: null as string | null, perA, perB, base, cheaper, savingPct };
  }, [priceA, qtyA, unitA, priceB, qtyB, unitB]);

  return (
    <div className="space-y-5">
      <div className={`panel ${grid2}`}>
        <ProductFields title="Product A" price={priceA} setPrice={setPriceA} qty={qtyA} setQty={setQtyA} unit={unitA} setUnit={setUnitA} />
        <ProductFields title="Product B" price={priceB} setPrice={setPriceB} qty={qtyB} setQty={setQtyB} unit={unitB} setUnit={setUnitB} />
      </div>
      <CalcError message={r.error} />
      {!r.error && r.perA !== undefined && (
        <ResultPanel copyText={`Product A: ${fmt(r.perA)} per ${r.base}; Product B: ${fmt(r.perB!)} per ${r.base}. ${r.cheaper === 'Equal' ? 'Both cost the same per unit.' : `${r.cheaper} is cheaper by ${fmt(r.savingPct!, 1)}%.`}`}>
          <Stat hero label="Better value" value={r.cheaper === 'Equal' ? 'Both equal' : r.cheaper!}
            sub={r.cheaper === 'Equal' ? 'Same price per unit' : `${fmt(r.savingPct!, 1)}% cheaper per ${r.base}`} />
          <div className={grid2}>
            <Stat label="Product A unit price" value={`${fmt(r.perA)} / ${r.base}`} />
            <Stat label="Product B unit price" value={`${fmt(r.perB!)} / ${r.base}`} />
          </div>
        </ResultPanel>
      )}
    </div>
  );
}
