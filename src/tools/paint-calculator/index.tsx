import { useMemo, useState } from 'react';
import { CalcError, fmt, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';

export default function PaintCalculator() {
  const [length, setLength] = useState('5');
  const [width, setWidth] = useState('4');
  const [height, setHeight] = useState('2.7');
  const [openings, setOpenings] = useState('4');
  const [coats, setCoats] = useState('2');
  const [coverage, setCoverage] = useState('10');
  const r = useMemo(() => {
    const L = num(length), W = num(width), H = num(height), O = num(openings), C = num(coats), Cov = num(coverage);
    if ([L, W, H, O, C, Cov].some((x) => x === null)) return { error: 'Fill in every field.' };
    if (L! <= 0 || W! <= 0 || H! <= 0) return { error: 'Room dimensions must be greater than zero.' };
    if (O! < 0) return { error: 'Doors/windows area cannot be negative.' };
    if (C! < 1 || C! > 5) return { error: 'Coats must be between 1 and 5.' };
    if (Cov! <= 0) return { error: 'Coverage must be greater than zero.' };
    const wallArea = 2 * (L! + W!) * H!;
    const paintArea = Math.max(0, wallArea - O!);
    const liters = paintArea * C! / Cov!;
    return { error: null, wallArea, paintArea, liters, gallons: liters / 3.78541, cans: Math.ceil(liters / 2.5) };
  }, [length, width, height, openings, coats, coverage]);

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid3}>
          <NumField label="Room length" value={length} onChange={setLength} suffix="m" min="0" />
          <NumField label="Room width" value={width} onChange={setWidth} suffix="m" min="0" />
          <NumField label="Wall height" value={height} onChange={setHeight} suffix="m" min="0" />
          <NumField label="Doors + windows area" value={openings} onChange={setOpenings} suffix="m²" min="0" />
          <NumField label="Coats" value={coats} onChange={setCoats} suffix="coats" min="1" />
          <NumField label="Paint coverage" value={coverage} onChange={setCoverage} suffix="m²/L" min="0" />
        </div>
        <CalcError message={r.error} />
      </div>
      {!r.error && r.liters !== undefined && (
        <ResultPanel copyText={`Paint needed: ${fmt(r.liters)} L (${fmt(r.gallons!, 2)} gal) for ${fmt(r.paintArea!, 1)} m² × ${coats} coats`}>
          <div className={grid3}>
            <Stat hero label="Paint needed" value={`${fmt(r.liters)} L`} sub={`${fmt(r.gallons!, 2)} US gallons`} />
            <Stat label="Wall area to paint" value={`${fmt(r.paintArea!, 1)} m²`} sub={`${fmt(r.wallArea!, 1)} m² before openings`} />
            <Stat label="2.5 L cans to buy" value={String(r.cans)} sub="rounded up" />
          </div>
          <p className="text-xs opacity-60">
            Walls only (ceiling not included). Typical coverage is 8–12 m²/L per coat — check your paint tin,
            and buy ~10% extra for touch-ups and rough surfaces.
          </p>
        </ResultPanel>
      )}
    </div>
  );
}
