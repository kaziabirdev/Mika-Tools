import { useMemo, useState } from 'react';
import { CalcError, fmt, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
import { Note } from '../../components/batch27';
export default function EscrowCalculator() {
  const [tax, setTax] = useState('3600');
  const [ins, setIns] = useState('1200');
  const [pmi, setPmi] = useState('0');
  const [cushion, setCushion] = useState('2');
  const r = useMemo(() => {
    const T = num(tax), I = num(ins), P = num(pmi), C = num(cushion);
    if ([T, I, P, C].some((v) => v === null)) return { error: 'Fill in every field.' };
    if (T! < 0 || I! < 0 || P! < 0 || C! < 0 || C! > 12) return { error: 'Amounts cannot be negative; cushion is 0–12 months.' };
    const annual = T! + I! + P! * 12;
    const monthly = annual / 12;
    return { error: null, annual, monthly, cushionAmt: monthly * C! };
  }, [tax, ins, pmi, cushion]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid3}>
          <NumField label="Property tax / year" value={tax} onChange={setTax} min="0" />
          <NumField label="Home insurance / year" value={ins} onChange={setIns} min="0" />
          <NumField label="PMI / month (optional)" value={pmi} onChange={setPmi} min="0" />
          <NumField label="Cushion" value={cushion} onChange={setCushion} suffix="months" min="0" />
        </div>
        <CalcError message={r.error} />
      </div>
      {!r.error && r.monthly !== undefined && (
        <ResultPanel copyText={`Monthly escrow ${fmt(r.monthly)}; initial cushion deposit ${fmt(r.cushionAmt!)}; annual total ${fmt(r.annual!)}`}>
          <div className={grid3}>
            <Stat hero label="Monthly escrow payment" value={fmt(r.monthly)} sub="added to principal & interest" />
            <Stat label="Initial cushion deposit" value={fmt(r.cushionAmt!)} sub={`${cushion} months held in reserve`} />
            <Stat label="Annual escrow total" value={fmt(r.annual!)} />
          </div>
          <Note>Under US RESPA rules lenders may hold a cushion of up to 2 months of escrow payments. The servicer re-analyses escrow yearly, so the monthly amount changes when tax or insurance bills change.</Note>
        </ResultPanel>
      )}
    </div>
  );
}
