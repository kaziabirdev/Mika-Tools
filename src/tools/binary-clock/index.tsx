import { useEffect, useState } from 'react';
import { ModeTabs } from '../../components/calc';

function Column({ label, value, bits }: { label: string; value: number; bits: number }) {
  return (
    <div className="flex flex-col items-center gap-2">
      {Array.from({ length: bits }, (_, i) => {
        const bit = bits - 1 - i; const on = (value >> bit) & 1;
        return (
          <span key={bit} title={`${2 ** bit}`}
            className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold transition ${on ? 'bg-gradient-to-br from-pink-600 to-violet-600 text-white shadow' : 'bg-neutral-200 text-neutral-400 dark:bg-neutral-800'}`}>
            {on ? 2 ** bit : '·'}
          </span>
        );
      })}
      <span className="text-xs font-semibold uppercase tracking-wide opacity-60">{label}</span>
      <span className="text-lg font-bold tabular-nums">{String(value).padStart(2, '0')}</span>
    </div>
  );
}
export default function BinaryClock() {
  const [mode, setMode] = useState<'bcd' | 'true'>('bcd');
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const id = setInterval(() => setNow(new Date()), 250); return () => clearInterval(id); }, []);
  const h = now.getHours(), m = now.getMinutes(), s = now.getSeconds();
  const cols = mode === 'bcd'
    ? [['H', Math.floor(h / 10), 2], ['H', h % 10, 4], ['M', Math.floor(m / 10), 3], ['M', m % 10, 4], ['S', Math.floor(s / 10), 3], ['S', s % 10, 4]] as [string, number, number][]
    : [['Hours', h, 5], ['Minutes', m, 6], ['Seconds', s, 6]] as [string, number, number][];
  return (
    <div className="space-y-5">
      <div className="panel space-y-5">
        <ModeTabs value={mode} onChange={setMode} options={[
          { value: 'bcd', label: 'BCD (each digit)' }, { value: 'true', label: 'True binary' }]} />
        <p className="text-center text-3xl font-extrabold tabular-nums" aria-live="off">
          {String(h).padStart(2, '0')}:{String(m).padStart(2, '0')}:{String(s).padStart(2, '0')}
        </p>
        <div className="flex items-end justify-center gap-3 sm:gap-5">
          {cols.map(([label, value, bits], i) => <Column key={i} label={label} value={value} bits={bits} />)}
        </div>
        <p className="text-center text-sm opacity-70">
          {mode === 'bcd'
            ? 'Each decimal digit is shown in binary (binary-coded decimal). Add the lit dots in a column to read the digit.'
            : 'Hours, minutes and seconds each as one binary number. Add the lit dots to read the value.'}
        </p>
      </div>
    </div>
  );
}
