import { useMemo, useState } from 'react';
import { CalcError, fmt, fmtTrim, grid2, grid3, ResultPanel, SelectField, Stat } from '../../components/calc';
const DIGITS: Record<string, number> = { black: 0, brown: 1, red: 2, orange: 3, yellow: 4, green: 5, blue: 6, violet: 7, gray: 8, white: 9 };
const MULT: Record<string, number> = { ...Object.fromEntries(Object.entries(DIGITS).map(([k, d]) => [k, 10 ** d])), gold: 0.1, silver: 0.01 };
const TOL: Record<string, number> = { brown: 1, red: 2, green: 0.5, blue: 0.25, violet: 0.1, gray: 0.05, gold: 5, silver: 10, none: 20 };
const opts = (m: Record<string, number>) => Object.keys(m).map((c) => ({ value: c, label: c[0].toUpperCase() + c.slice(1) }));
export default function ResistorColorCodeCalculator() {
  const [bands, setBands] = useState<'4' | '5'>('4');
  const [b1, setB1] = useState('yellow'); const [b2, setB2] = useState('violet'); const [b3, setB3] = useState('red');
  const [mult, setMult] = useState('red'); const [tol, setTol] = useState('gold');
  const res = useMemo(() => {
    const sig = bands === '4' ? DIGITS[b1] * 10 + DIGITS[b2] : DIGITS[b1] * 100 + DIGITS[b2] * 10 + DIGITS[b3];
    const ohms = sig * MULT[mult]; const t = TOL[tol];
    if (sig === 0) return { error: 'First band cannot make the value zero — choose a non-black first band.' };
    return { error: null, ohms, t, lo: ohms * (1 - t / 100), hi: ohms * (1 + t / 100) };
  }, [bands, b1, b2, b3, mult, tol]);
  const show = (o: number) => o >= 1e6 ? `${fmtTrim(o / 1e6, 4)} MΩ` : o >= 1000 ? `${fmtTrim(o / 1000, 4)} kΩ` : `${fmtTrim(o, 4)} Ω`;
  return (<div className="space-y-5">
    <div className="panel space-y-4">
      <SelectField label="Number of bands" value={bands} onChange={setBands} options={[{ value: '4', label: '4 bands' }, { value: '5', label: '5 bands' }]} />
      <div className={grid2}>
        <SelectField label="Band 1 (1st digit)" value={b1} onChange={setB1} options={opts(DIGITS)} />
        <SelectField label="Band 2 (2nd digit)" value={b2} onChange={setB2} options={opts(DIGITS)} />
        {bands === '5' && <SelectField label="Band 3 (3rd digit)" value={b3} onChange={setB3} options={opts(DIGITS)} />}
        <SelectField label="Multiplier band" value={mult} onChange={setMult} options={opts(MULT)} />
        <SelectField label="Tolerance band" value={tol} onChange={setTol} options={opts(TOL)} />
      </div><CalcError message={res.error} /></div>
    {!res.error && res.ohms !== undefined && (
      <ResultPanel copyText={`${show(res.ohms)} ±${res.t}% (${fmt(res.lo!, 2)}–${fmt(res.hi!, 2)} Ω)`}>
        <div className={grid3}>
          <Stat hero label="Resistance" value={show(res.ohms)} sub={`${fmt(res.ohms, 2)} Ω`} />
          <Stat label="Tolerance" value={`±${res.t}%`} />
          <Stat label="Range" value={`${show(res.lo!)} – ${show(res.hi!)}`} />
        </div>
        <p className="text-xs opacity-60">Standard IEC 60062 colour code. Read bands from the end closest to the edge.</p>
      </ResultPanel>)}
  </div>);
}
