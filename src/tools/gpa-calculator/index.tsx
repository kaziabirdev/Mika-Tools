import { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { CalcError, ResultPanel, Stat, fmt, grid3, num } from '../../components/calc';
import CustomSelect from '../../components/CustomSelect';

const GRADES: { label: string; points: number }[] = [
  { label: 'A+ / A (4.0)', points: 4.0 }, { label: 'A− (3.7)', points: 3.7 },
  { label: 'B+ (3.3)', points: 3.3 }, { label: 'B (3.0)', points: 3.0 },
  { label: 'B− (2.7)', points: 2.7 }, { label: 'C+ (2.3)', points: 2.3 },
  { label: 'C (2.0)', points: 2.0 }, { label: 'C− (1.7)', points: 1.7 },
  { label: 'D+ (1.3)', points: 1.3 }, { label: 'D (1.0)', points: 1.0 },
  { label: 'F (0.0)', points: 0.0 },
];

interface Row { id: number; course: string; grade: string; credits: string }
let nextId = 4;

export default function GpaCalculator() {
  const [rows, setRows] = useState<Row[]>([
    { id: 1, course: 'Mathematics', grade: '4', credits: '3' },
    { id: 2, course: 'English', grade: '3.7', credits: '3' },
    { id: 3, course: 'Physics', grade: '3.3', credits: '4' },
  ]);
  const update = (id: number, patch: Partial<Row>) =>
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  const r = useMemo(() => {
    let points = 0; let credits = 0;
    for (const row of rows) {
      const c = num(row.credits);
      if (c === null || c <= 0) return { error: 'Every course needs credit hours greater than zero.' as string | null };
      credits += c;
      points += Number(row.grade) * c;
    }
    if (credits === 0) return { error: 'Add at least one course.' as string | null };
    return { error: null as string | null, gpa: points / credits, credits, points };
  }, [rows]);

  return (
    <div className="space-y-5">
      <div className="panel space-y-3">
        {rows.map((row, i) => (
          <div key={row.id} className="grid grid-cols-[1fr_auto_auto_auto] items-end gap-2 max-sm:grid-cols-2">
            <label className="block">
              <span className="label">Course {i + 1}</span>
              <input aria-label={`Course ${i + 1} name`} value={row.course} placeholder="Course name"
                onChange={(e) => update(row.id, { course: e.target.value })} className="input w-full" />
            </label>
            <div className="block">
              <span className="label">Grade</span>
              <CustomSelect ariaLabel={`Course ${i + 1} grade`} value={row.grade}
                onChange={(v) => update(row.id, { grade: v })}
                options={GRADES.map((g) => ({ value: String(g.points), label: g.label }))} />
            </div>
            <label className="block w-24">
              <span className="label">Credits</span>
              <input type="number" inputMode="decimal" min="0" step="0.5" aria-label={`Course ${i + 1} credits`}
                value={row.credits} onChange={(e) => update(row.id, { credits: e.target.value })} className="input w-full" />
            </label>
            <button type="button" aria-label={`Remove course ${i + 1}`} disabled={rows.length === 1}
              onClick={() => setRows((rs) => rs.filter((x) => x.id !== row.id))}
              className="btn-secondary !px-3 disabled:opacity-40">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
        <button type="button" className="btn-secondary"
          onClick={() => setRows((rs) => [...rs, { id: nextId++, course: '', grade: '4', credits: '3' }])}>
          <Plus className="h-4 w-4" /> Add course
        </button>
      </div>
      <CalcError message={r.error} />
      {!r.error && r.gpa !== undefined && (
        <ResultPanel copyText={`GPA: ${fmt(r.gpa)} on a 4.0 scale (${fmt(r.credits!, 1)} credits, ${fmt(r.points!, 1)} quality points).`}>
          <Stat hero label="GPA (4.0 scale)" value={fmt(r.gpa)} />
          <div className={grid3}>
            <Stat label="Total credits" value={fmt(r.credits!, 1)} />
            <Stat label="Quality points" value={fmt(r.points!, 1)} />
            <Stat label="Courses" value={String(rows.length)} />
          </div>
          <p className="text-sm opacity-70">Standard 4.0 scale: A=4.0, A−=3.7, B+=3.3, B=3.0, B−=2.7, C+=2.3, C=2.0, C−=1.7, D+=1.3, D=1.0, F=0. Your institution may differ.</p>
        </ResultPanel>
      )}
    </div>
  );
}
