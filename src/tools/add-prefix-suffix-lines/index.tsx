import { useMemo, useState } from 'react';
import { TextIO, Toggle } from '../../components/texttool';

const SAMPLE = 'apple\nbanana\ncherry';

export default function AddPrefixSuffixLines() {
  const [input, setInput] = useState(SAMPLE);
  const [prefix, setPrefix] = useState('- ');
  const [suffix, setSuffix] = useState('');
  const [skipEmpty, setSkipEmpty] = useState(true);
  const [trim, setTrim] = useState(false);

  const { output, count } = useMemo(() => {
    const lines = input.split(/\r\n?|\n/);
    const out: string[] = [];
    for (const raw of lines) {
      const line = trim ? raw.trim() : raw;
      if (skipEmpty && line.trim() === '') continue;
      out.push(prefix + line + suffix);
    }
    return { output: out.join('\n'), count: out.length };
  }, [input, prefix, suffix, skipEmpty, trim]);

  return (
    <TextIO input={input} onInput={setInput} output={output} sample={SAMPLE} mono
      inputLabel="Lines (one per row)" outputLabel="Decorated lines"
      downloadName="prefixed-lines.txt" stats={`${count} lines decorated`}
      options={<div className="flex flex-wrap items-end gap-6">
        <div>
          <label htmlFor="ps-prefix" className="label">Prefix</label>
          <input id="ps-prefix" className="input w-40 font-mono" value={prefix}
            onChange={(e) => setPrefix(e.target.value)} placeholder="- " />
        </div>
        <div>
          <label htmlFor="ps-suffix" className="label">Suffix</label>
          <input id="ps-suffix" className="input w-40 font-mono" value={suffix}
            onChange={(e) => setSuffix(e.target.value)} placeholder=";" />
        </div>
        <Toggle label="Skip empty lines" checked={skipEmpty} onChange={setSkipEmpty} />
        <Toggle label="Trim each line first" checked={trim} onChange={setTrim} />
      </div>} />
  );
}
