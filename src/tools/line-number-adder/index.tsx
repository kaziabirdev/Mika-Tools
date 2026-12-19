import { useMemo, useState } from 'react';
import { Chips, TextIO, Toggle } from '../../components/texttool';

const SAMPLE = 'First line\nSecond line\nThird line';

export function addLineNumbers(
  text: string, start: number, step: number, format: string, pad: boolean, skipBlank: boolean,
): string {
  if (!text) return '';
  const lines = text.replace(/\r\n?/g, '\n').split('\n');
  const numbered = lines.filter((l) => !skipBlank || l.trim() !== '').length;
  const width = pad ? String(start + step * Math.max(0, numbered - 1)).length : 0;
  let n = start;
  return lines
    .map((line) => {
      if (skipBlank && line.trim() === '') return line;
      const label = format.replace('{n}', String(n).padStart(width, '0'));
      n += step;
      return label + line;
    })
    .join('\n');
}

export function removeLineNumbers(text: string): string {
  return text
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((l) => l.replace(/^\s*(?:\[\d+\]|\(\d+\)|\d+\s*[.):\-–—])\s+/, ''))
    .join('\n');
}

export default function LineNumberAdder() {
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<'add' | 'remove'>('add');
  const [start, setStart] = useState(1);
  const [step, setStep] = useState(1);
  const [format, setFormat] = useState('{n}. ');
  const [pad, setPad] = useState(false);
  const [skipBlank, setSkipBlank] = useState(false);

  const output = useMemo(
    () => (mode === 'add'
      ? addLineNumbers(input, start || 0, step || 1, format || '{n}. ', pad, skipBlank)
      : removeLineNumbers(input)),
    [input, mode, start, step, format, pad, skipBlank],
  );

  return (
    <TextIO
      input={input}
      onInput={setInput}
      output={output}
      sample={mode === 'add' ? SAMPLE : '1. First line\n2. Second line\n3. Third line'}
      outputLabel={mode === 'add' ? 'Numbered lines' : 'Lines without numbers'}
      downloadName="numbered-lines.txt"
      options={
        <div className="flex flex-wrap items-end gap-6">
          <Chips
            label="Mode"
            value={mode}
            onChange={setMode}
            options={[
              { id: 'add', label: 'Add numbers' },
              { id: 'remove', label: 'Remove numbers' },
            ]}
          />
          {mode === 'add' && (
            <>
              <div>
                <label htmlFor="ln-start" className="label">Start at</label>
                <input id="ln-start" type="number" className="input w-24" value={start}
                  onChange={(e) => setStart(parseInt(e.target.value, 10) || 0)} />
              </div>
              <div>
                <label htmlFor="ln-step" className="label">Step</label>
                <input id="ln-step" type="number" className="input w-24" value={step}
                  onChange={(e) => setStep(parseInt(e.target.value, 10) || 0)} />
              </div>
              <div>
                <label htmlFor="ln-format" className="label">Format {'{n}'} = number</label>
                <input id="ln-format" type="text" className="input w-36 font-mono" value={format}
                  onChange={(e) => setFormat(e.target.value)} />
              </div>
              <Toggle label="Pad with zeros (01, 02…)" checked={pad} onChange={setPad} />
              <Toggle label="Skip blank lines" checked={skipBlank} onChange={setSkipBlank} />
            </>
          )}
        </div>
      }
    />
  );
}
