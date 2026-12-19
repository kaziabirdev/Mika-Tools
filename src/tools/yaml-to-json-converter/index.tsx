import { useMemo, useState } from 'react';
import { load, dump } from 'js-yaml';
import { Chips, TextIO } from '../../components/texttool';

const SAMPLE = 'name: Mika Tools\nversion: 1\nfree: true\ntags:\n  - json\n  - developer\nauthor:\n  name: Kazi Abir\n  country: Bangladesh\n';

export default function YamlToJson() {
  const [input, setInput] = useState(SAMPLE);
  const [mode, setMode] = useState<'yaml-json' | 'json-yaml'>('yaml-json');
  const { output, error } = useMemo(() => {
    if (!input.trim()) return { output: '', error: '' };
    try {
      if (mode === 'yaml-json') return { output: JSON.stringify(load(input), null, 2), error: '' };
      return { output: dump(JSON.parse(input)), error: '' };
    } catch (e) { return { output: '', error: e instanceof Error ? e.message.split('\n')[0] : 'Parse error' }; }
  }, [input, mode]);
  return (
    <TextIO input={input} onInput={setInput} output={output} mono error={error}
      sample={mode === 'yaml-json' ? SAMPLE : '{"name":"Mika Tools","free":true,"tags":["json","developer"]}'}
      inputLabel={mode === 'yaml-json' ? 'YAML' : 'JSON'} outputLabel={mode === 'yaml-json' ? 'JSON' : 'YAML'}
      downloadName={mode === 'yaml-json' ? 'data.json' : 'data.yaml'}
      options={<Chips label="Direction" value={mode} onChange={setMode}
        options={[{ id: 'yaml-json', label: 'YAML → JSON' }, { id: 'json-yaml', label: 'JSON → YAML' }]} />} />
  );
}
