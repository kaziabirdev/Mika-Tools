import { useMemo, useState } from 'react';
import { CalcError, fmtTrim, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
import { Note } from '../../components/batch27';
export default function HomeworkTimePlanner() {
  const [assignments, setAssignments] = useState('4');
  const [minutesEach, setMinutesEach] = useState('45');
  const [focus, setFocus] = useState('25');
  const [rest, setRest] = useState('5');
  const [start, setStart] = useState('16:00');
  const r = useMemo(() => {
    const A = num(assignments), ME = num(minutesEach), F = num(focus), B = num(rest);
    if ([A, ME, F, B].some((v) => v === null)) return { error: 'Fill in every field.' };
    if (A! < 1 || ME! <= 0 || F! <= 0 || B! < 0) return { error: 'Assignments, minutes and focus length must be more than 0.' };
    const work = A! * ME!;
    const sessions = Math.ceil(work / F!);
    const breaks = Math.max(0, sessions - 1);
    const total = work + breaks * B!;
    const [h, m] = start.split(':').map(Number);
    const end = new Date(); end.setHours(h || 0, (m || 0) + total, 0, 0);
    return { error: null, work, sessions, breaks, total,
      endStr: end.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) };
  }, [assignments, minutesEach, focus, rest, start]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid3}>
          <NumField label="Assignments" value={assignments} onChange={setAssignments} min="1" />
          <NumField label="Minutes each" value={minutesEach} onChange={setMinutesEach} suffix="min" min="0" />
          <NumField label="Focus session" value={focus} onChange={setFocus} suffix="min" min="0" />
          <NumField label="Break between sessions" value={rest} onChange={setRest} suffix="min" min="0" />
          <label className="block"><span className="label">Start time</span>
            <input type="time" aria-label="Start time" value={start} onChange={(e) => setStart(e.target.value)} className="input w-full" /></label>
        </div>
        <CalcError message={r.error} />
      </div>
      {!r.error && r.total !== undefined && (
        <ResultPanel copyText={`Homework plan: ${r.work} min of work in ${r.sessions} focus sessions, done by ${r.endStr}`}>
          <div className={grid3}>
            <Stat hero label="Finished by" value={r.endStr!} sub={`${fmtTrim(r.total / 60, 2)} hours including breaks`} />
            <Stat label="Focus sessions" value={`${r.sessions}`} sub={`${focus} min each`} />
            <Stat label="Breaks" value={`${r.breaks} × ${rest} min`} sub={`${r.work} min of actual work`} />
          </div>
          <Note>Based on the Pomodoro idea: short focused sessions with breaks between them. Adjust the session length to what you can actually sustain.</Note>
        </ResultPanel>
      )}
    </div>
  );
}
