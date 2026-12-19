import { useMemo, useState } from 'react';
import { CodeOutput, Segmented, SliderField, Stage } from '../../components/csstool';

type Kind = 'fade' | 'slide-up' | 'scale' | 'spin' | 'bounce' | 'pulse';

function keyframes(kind: Kind): string {
  switch (kind) {
    case 'fade': return '@keyframes fade {\n  from { opacity: 0; }\n  to { opacity: 1; }\n}';
    case 'slide-up': return '@keyframes slide-up {\n  from { opacity: 0; transform: translateY(24px); }\n  to { opacity: 1; transform: translateY(0); }\n}';
    case 'scale': return '@keyframes scale {\n  from { transform: scale(0.6); }\n  to { transform: scale(1); }\n}';
    case 'spin': return '@keyframes spin {\n  from { transform: rotate(0deg); }\n  to { transform: rotate(360deg); }\n}';
    case 'bounce': return '@keyframes bounce {\n  0%, 100% { transform: translateY(0); }\n  50% { transform: translateY(-28px); }\n}';
    case 'pulse': return '@keyframes pulse {\n  0%, 100% { transform: scale(1); opacity: 1; }\n  50% { transform: scale(1.12); opacity: 0.75; }\n}';
  }
}

export default function CssAnimationGenerator() {
  const [kind, setKind] = useState<Kind>('bounce');
  const [duration, setDuration] = useState(1.2);
  const [delay, setDelay] = useState(0);
  const [timing, setTiming] = useState('ease-in-out');
  const [iteration, setIteration] = useState<'infinite' | '1' | '3'>('infinite');
  const [direction, setDirection] = useState<'normal' | 'alternate' | 'reverse'>('normal');
  const [replay, setReplay] = useState(0);

  const shorthand = `${kind} ${duration}s ${timing} ${delay}s ${iteration} ${direction}`;
  const css = useMemo(() => `${keyframes(kind)}\n\n.element {\n  animation: ${shorthand};\n}`, [kind, shorthand]);

  return (
    <div className="space-y-5">
      <style>{keyframes(kind)}</style>
      <Stage className="min-h-52">
        <div key={`${kind}-${replay}`} className="flex h-24 w-24 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-pink-500 font-bold text-white"
          style={{ animation: shorthand }}>
          Mika
        </div>
      </Stage>
      <div className="grid gap-5 sm:grid-cols-2">
        <Segmented label="Animation" value={kind} onChange={setKind}
          options={(['fade', 'slide-up', 'scale', 'spin', 'bounce', 'pulse'] as Kind[]).map((v) => ({ value: v, label: v }))} />
        <Segmented label="Iterations" value={iteration} onChange={setIteration}
          options={[{ value: 'infinite', label: 'infinite' }, { value: '1', label: '1' }, { value: '3', label: '3' }]} />
        <SliderField label="Duration" value={duration} min={0.2} max={5} step={0.1} unit="s" onChange={setDuration} />
        <SliderField label="Delay" value={delay} min={0} max={3} step={0.1} unit="s" onChange={setDelay} />
        <div>
          <span className="label">Timing function</span>
          <select className="input" value={timing} onChange={(e) => setTiming(e.target.value)} aria-label="Timing function">
            {['ease', 'ease-in', 'ease-out', 'ease-in-out', 'linear'].map((v) => <option key={v} value={v}>{v}</option>)}
          </select>
        </div>
        <Segmented label="Direction" value={direction} onChange={setDirection}
          options={[{ value: 'normal', label: 'normal' }, { value: 'alternate', label: 'alternate' }, { value: 'reverse', label: 'reverse' }]} />
      </div>
      <button type="button" className="btn-secondary" onClick={() => setReplay((r) => r + 1)}>Replay preview</button>
      <CodeOutput css={css} />
    </div>
  );
}
