import { useMemo, useState } from 'react';
import { CalcError, NumField, ResultPanel, Stat, fmtTrim, grid2, num } from '../../components/calc';

export default function UnitCircle() {
  const [degS, setDeg] = useState('30');
  const r = useMemo(() => {
    const deg = num(degS);
    if (deg === null) return { error: 'Enter an angle in degrees.' };
    const rad = (deg * Math.PI) / 180;
    const norm = ((deg % 360) + 360) % 360;
    const quadrant = norm === 0 || norm === 90 || norm === 180 || norm === 270 ? 'On an axis'
      : norm < 90 ? 'Quadrant I' : norm < 180 ? 'Quadrant II' : norm < 270 ? 'Quadrant III' : 'Quadrant IV';
    const cos = Math.cos(rad), sin = Math.sin(rad);
    return { error: null as string | null, deg, rad, norm, quadrant, cos, sin,
      tan: Math.abs(cos) < 1e-12 ? null : sin / cos };
  }, [degS]);
  const cx = 110, cy = 110, R = 90;
  const px = !r.error ? cx + R * r.cos! : cx, py = !r.error ? cy - R * r.sin! : cy;
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid2}>
          <NumField label="Angle" value={degS} onChange={setDeg} suffix="°" />
          <div>
            <span className="label">Common angles</span>
            <div className="flex flex-wrap gap-2">
              {[0, 30, 45, 60, 90, 120, 135, 150, 180, 270].map((d) => (
                <button key={d} type="button" className="chip" onClick={() => setDeg(String(d))}>{d}°</button>
              ))}
            </div>
          </div>
        </div>
        <input aria-label="Angle slider" type="range" min={0} max={360} step={1}
          value={r.error ? 0 : r.norm!} onChange={(e) => setDeg(e.target.value)} className="w-full" />
      </div>
      <CalcError message={r.error} />
      {!r.error && (
        <ResultPanel copyText={`${r.deg}° = ${fmtTrim(r.rad!, 6)} rad; cos=${fmtTrim(r.cos!, 6)}, sin=${fmtTrim(r.sin!, 6)}, tan=${r.tan === null ? 'undefined' : fmtTrim(r.tan!, 6)}`}>
          <div className="grid items-center gap-4 sm:grid-cols-2">
            <svg viewBox="0 0 220 220" className="mx-auto w-full max-w-[260px]" role="img" aria-label={`Unit circle at ${r.deg} degrees`}>
              <line x1={10} y1={cy} x2={210} y2={cy} stroke="currentColor" opacity={0.3} />
              <line x1={cx} y1={10} x2={cx} y2={210} stroke="currentColor" opacity={0.3} />
              <circle cx={cx} cy={cy} r={R} fill="none" stroke="#8b5cf6" strokeWidth={2} />
              <line x1={cx} y1={cy} x2={px} y2={py} stroke="#ec4899" strokeWidth={2.5} />
              <line x1={px} y1={py} x2={px} y2={cy} stroke="#0ea5e9" strokeDasharray="4 3" />
              <line x1={px} y1={py} x2={cx} y2={py} stroke="#14b8a6" strokeDasharray="4 3" />
              <circle cx={px} cy={py} r={5} fill="#ec4899" />
              <text x={px} y={py - 10} textAnchor="middle" fontSize={11} fill="currentColor">({fmtTrim(r.cos!, 3)}, {fmtTrim(r.sin!, 3)})</text>
            </svg>
            <div className="grid gap-3">
              <Stat hero label="Point (cos θ, sin θ)" value={`(${fmtTrim(r.cos!, 4)}, ${fmtTrim(r.sin!, 4)})`} sub={r.quadrant} />
              <Stat label="Radians" value={`${fmtTrim(r.rad!, 6)} rad`} sub={r.norm! % 30 === 0 || r.norm! % 45 === 0 ? `= ${fmtTrim(r.rad! / Math.PI, 4)}π` : undefined} />
              <Stat label="tan θ" value={r.tan === null ? 'undefined' : fmtTrim(r.tan!, 6)} />
            </div>
          </div>
        </ResultPanel>
      )}
    </div>
  );
}
