import { useMemo, useState } from 'react';
import { Chips, TextIO } from '../../components/texttool';

const SAMPLE = 'Mika Tools';
const MAX_CHARS = 200_000;

export default function TextRepeater() {
  const [input, setInput] = useState('');
  const [count, setCount] = useState(10);
  const [separator, setSeparator] = useState<'none' | 'space' | 'newline' | 'comma'>('space');

  const sep = separator === 'space' ? ' ' : separator === 'newline' ? '\n' : separator === 'comma' ? ', ' : '';
  const safeCount = Math.max(0, Math.min(100_000, count || 0));
  const totalChars = input ? input.length * safeCount + sep.length * Math.max(0, safeCount - 1) : 0;
  const tooBig = totalChars > MAX_CHARS;

  const output = useMemo(() => {
    if (!input || safeCount === 0 || tooBig) return '';
    return Array.from({ length: safeCount }, () => input).join(sep);
  }, [input, safeCount, sep, tooBig]);

  return (
    <TextIO
      input={input}
      onInput={setInput}
      output={output}
      sample={SAMPLE}
      inputLabel="Text to repeat"
      outputLabel="Repeated text"
      downloadName="repeated.txt"
      stats={output ? `${safeCount.toLocaleString()} repeats · ${output.length.toLocaleString()} characters` : undefined}
      error={tooBig
        ? `That would be ${totalChars.toLocaleString()} characters — over the ${MAX_CHARS.toLocaleString()} limit that keeps your browser responsive. Reduce the count or shorten the text.`
        : undefined}
      options={
        <div className="flex flex-wrap items-end gap-6">
          <div>
            <label htmlFor="repeat-count" className="label">Repeat count</label>
            <input
              id="repeat-count"
              type="number"
              min={0}
              max={100000}
              className="input w-32"
              value={count}
              onChange={(e) => setCount(parseInt(e.target.value, 10) || 0)}
            />
          </div>
          <Chips
            label="Separator"
            value={separator}
            onChange={setSeparator}
            options={[
              { id: 'none', label: 'None' },
              { id: 'space', label: 'Space' },
              { id: 'newline', label: 'New line' },
              { id: 'comma', label: 'Comma' },
            ]}
          />
        </div>
      }
    />
  );
}
