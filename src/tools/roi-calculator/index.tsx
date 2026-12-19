import { useMemo, useState } from 'react';
import { CalcError, fmt, grid2, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';

export default function RoiCalculator() {
  const [initial, setInitial] = useState('10000');
  const [final, setFinal] = useState('15000');
  const [years, setYears] = useState('2');
  const [costs, setCosts] = useState('0');

  const r = useMemo(() => {
    const I = num(initial), F = num(final), Y = num(years), C = num(costs) ?? 0;
    if (I === null || F === null || Y === null) return { error: 'Enter initial investment, final value and holding period.' };
    if (I <= 0) return { error: 'Initial investment must be more than 0.' };
    if (F < 0 || C < 0) return { error: 'Final value and extra costs cannot be negative.' };
    if (Y <= 0) return { error: 'Holding period must be more than 0 years.' };
    const gain = F - I - C;
    const roi = (gain / I) * 100;
    const annualized = (Math.pow((F - C) / I, 1 / Y) - 1) * 100;
    const multiple = (F - C) / I;
    return { error: null, gain, roi, annualized, multiple };
  }, [initial, final, years, costs]);

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid2}>
          <NumField label="Initial investment" value={initial} onChange={setInitial} min="0" />
          <NumField label="Final value" value={final} onChange={setFinal} min="0" />
          <NumField label="Holding period" value={years} onChange={setYears} suffix="years" min="0" />
          <NumField label="Extra costs / fees (optional)" value={costs} onChange={setCosts} min="0" />
        </div>
        <CalcError message={r.error} />
      </div>
      {!r.error && r.roi !== undefined && (
        <ResultPanel copyText={`ROI ${fmt(r.roi)}%, gain ${fmt(r.gain!)}, annualized ${fmt(r.annualized!)}%`}>
          <div className={grid3}>
            <Stat hero label="Total ROI" value={`${fmt(r.roi)}%`} sub={`gain ${fmt(r.gain!)}`} />
            <Stat label="Annualized return" value={`${fmt(r.annualized!)}%`} sub="compound yearly rate (CAGR)" />
            <Stat label="Money multiple" value={`${fmt(r.multiple!)}×`} sub="final ÷ initial (after costs)" />
          </div>
          <p className="text-xs opacity-60">Past ROI does not predict future returns. Taxes are not included.</p>
        </ResultPanel>
      )}
    </div>
  );
}
