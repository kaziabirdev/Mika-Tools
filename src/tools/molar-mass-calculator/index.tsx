import { useMemo, useState } from 'react';
import { CalcError, ResultPanel, Stat, fmtTrim } from '../../components/calc';
import { ELEMENT_BY_SYMBOL, parseFormula } from '../../components/elements';

export default function MolarMass() {
  const [formula, setFormula] = useState('H2O');
  const r = useMemo(() => {
    try {
      const counts = parseFormula(formula);
      let total = 0; const rows: { sym: string; name: string; count: number; mass: number; sub: number }[] = [];
      counts.forEach((count, sym) => {
        const el = ELEMENT_BY_SYMBOL.get(sym)!;
        rows.push({ sym, name: el.name, count, mass: el.mass, sub: el.mass * count });
        total += el.mass * count;
      });
      rows.sort((a, b) => b.sub - a.sub);
      return { error: null as string | null, total, rows };
    } catch (e) { return { error: (e as Error).message }; }
  }, [formula]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <label className="block"><span className="label">Chemical formula</span>
          <input aria-label="Chemical formula" value={formula} onChange={(e) => setFormula(e.target.value)}
            className="input w-full text-lg" placeholder="H2O, Ca(OH)2, CuSO4·5H2O" autoCapitalize="none" /></label>
        <div className="flex flex-wrap gap-2">
          {['H2O','CO2','NaCl','Ca(OH)2','C6H12O6','CuSO4·5H2O','H2SO4'].map((f) => (
            <button key={f} type="button" className="chip" onClick={() => setFormula(f)}>{f}</button>
          ))}
        </div>
        <p className="text-sm opacity-70">Parentheses and hydrate dots supported. Uses conventional standard atomic weights.</p>
      </div>
      <CalcError message={r.error} />
      {!r.error && (
        <ResultPanel copyText={`${formula} molar mass = ${fmtTrim(r.total!, 4)} g/mol`}>
          <Stat hero label="Molar mass" value={`${fmtTrim(r.total!, 4)} g/mol`} sub={formula} />
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm tabular-nums">
              <thead><tr className="opacity-60"><th className="py-1">Element</th><th>Atoms</th><th>Atomic mass</th><th>Contribution</th><th>Mass %</th></tr></thead>
              <tbody>
                {r.rows!.map((row) => (
                  <tr key={row.sym} className="border-t border-neutral-100 dark:border-neutral-800">
                    <td className="py-1.5 font-semibold">{row.sym} <span className="font-normal opacity-60">{row.name}</span></td>
                    <td>{row.count}</td><td>{row.mass}</td><td>{fmtTrim(row.sub, 4)}</td>
                    <td>{fmtTrim((row.sub / r.total!) * 100, 2)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ResultPanel>
      )}
    </div>
  );
}
