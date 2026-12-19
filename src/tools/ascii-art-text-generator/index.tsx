import { useMemo, useState } from 'react';
import { Chips, TextIO } from '../../components/texttool';

/** 3×5 pixel font, rows joined by '/'. # = filled pixel. */
const FONT: Record<string, string> = {
  A: '.#./#.#/###/#.#/#.#', B: '##./#.#/##./#.#/##.', C: '.##/#../#../#../.##',
  D: '##./#.#/#.#/#.#/##.', E: '###/#../##./#../###', F: '###/#../##./#../#..',
  G: '.##/#../#.#/#.#/.#.', H: '#.#/#.#/###/#.#/#.#', I: '###/.#./.#./.#./###',
  J: '..#/..#/..#/#.#/.#.', K: '#.#/#.#/##./#.#/#.#', L: '#../#../#../#../###',
  M: '#.#/###/###/#.#/#.#', N: '#.#/###/###/###/#.#', O: '.#./#.#/#.#/#.#/.#.',
  P: '##./#.#/##./#../#..', Q: '.#./#.#/#.#/##./.##', R: '##./#.#/##./#.#/#.#',
  S: '.##/#../.#./..#/##.', T: '###/.#./.#./.#./.#.', U: '#.#/#.#/#.#/#.#/###',
  V: '#.#/#.#/#.#/#.#/.#.', W: '#.#/#.#/###/###/#.#', X: '#.#/#.#/.#./#.#/#.#',
  Y: '#.#/#.#/.#./.#./.#.', Z: '###/..#/.#./#../###',
  '0': '###/#.#/#.#/#.#/###', '1': '.#./##./.#./.#./###', '2': '##./..#/.#./#../###',
  '3': '##./..#/.#./..#/##.', '4': '#.#/#.#/###/..#/..#', '5': '###/#../##./..#/##.',
  '6': '.##/#../##./#.#/.#.', '7': '###/..#/.#./.#./.#.', '8': '.#./#.#/.#./#.#/.#.',
  '9': '.#./#.#/.##/..#/##.', ' ': '.../.../.../.../...', '!': '.#./.#./.#./.../.#.',
  '?': '##./..#/.#./.../.#.', '.': '.../.../.../.../.#.', '-': '.../.../###/.../...',
  '+': '.../.#./###/.#./...', "'": '.#./.#./.../.../...',
};

const SAMPLE = 'MIKA';

export default function AsciiArtGenerator() {
  const [input, setInput] = useState(SAMPLE);
  const [style, setStyle] = useState<'block' | 'hash' | 'shade'>('block');
  const [spacing, setSpacing] = useState<'normal' | 'wide'>('normal');

  const { output, unsupported } = useMemo(() => {
    const fill = style === 'block' ? '█' : style === 'hash' ? '#' : '▓';
    const text = input.toUpperCase().slice(0, 24);
    const bad = [...new Set([...text].filter((c) => !(c in FONT)))];
    const glyphs = [...text].filter((c) => c in FONT).map((c) => FONT[c].split('/'));
    const gap = spacing === 'wide' ? '  ' : ' ';
    const rows = [0, 1, 2, 3, 4].map((r) =>
      glyphs.map((g) => g[r].split('').map((p) => (p === '#' ? fill : ' ')).join('')).join(gap)
        .replace(/\s+$/, ''));
    return { output: glyphs.length ? rows.join('\n') : '', unsupported: bad };
  }, [input, style, spacing]);

  return (
    <div className="space-y-5">
      <TextIO input={input} onInput={setInput} output={output} sample={SAMPLE} mono
        inputLabel="Text (A–Z, 0–9)" outputLabel="ASCII banner"
        downloadName="ascii-art.txt"
        stats={unsupported.length ? `Unsupported: ${unsupported.join(' ')}` : '5 rows tall'}
        options={<div className="flex flex-wrap items-end gap-6">
          <Chips label="Fill character" value={style} onChange={setStyle} options={[
            { id: 'block', label: '█ Block' }, { id: 'hash', label: '# Hash' },
            { id: 'shade', label: '▓ Shade' },
          ]} />
          <Chips label="Letter spacing" value={spacing} onChange={setSpacing} options={[
            { id: 'normal', label: 'Normal' }, { id: 'wide', label: 'Wide' },
          ]} />
        </div>} />
      {output && (
        <div className="panel overflow-x-auto">
          <span className="label">Preview (monospace)</span>
          <pre className="whitespace-pre font-mono text-sm leading-tight">{output}</pre>
        </div>
      )}
      <p className="text-sm opacity-70">
        Lowercase is converted to uppercase; characters outside A–Z, 0–9 and basic punctuation are
        skipped and listed above. Paste into a monospace context (code comments, READMEs, terminals)
        to keep the shape.
      </p>
    </div>
  );
}
