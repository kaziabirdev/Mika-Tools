import { useMemo, useState } from 'react';
import JSZip from 'jszip';
import { AreaField, grid2, Note, SelectField, TextField } from '../../components/batch28';
import { ErrorBox, OutputPanel } from '../../components/devtool';
import { DownloadButton, Dropzone } from '../../components/ui/primitives';
import { downloadBlob } from '../../lib/utils';

const SAMPLE = JSON.stringify([
  { id: 1, name: 'Ayesha', city: 'Dhaka' },
  { id: 2, name: 'Rahim', city: 'Chattogram' },
  { id: 3, name: 'Maria', city: 'Lisbon' },
  { id: 4, name: 'Kenji', city: 'Kyoto' },
  { id: 5, name: 'Fatima', city: 'Cairo' },
], null, 2);

export default function JsonSplitterMerger() {
  const [mode, setMode] = useState<'split' | 'merge'>('split');
  const [input, setInput] = useState(SAMPLE);
  const [perFile, setPerFile] = useState('2');
  const [status, setStatus] = useState('');

  const parsed = useMemo(() => {
    try {
      const value = JSON.parse(input);
      if (mode === 'split') {
        if (!Array.isArray(value)) return { error: 'Split mode needs a top-level JSON array, e.g. [ {...}, {...} ].', items: [] as unknown[] };
        return { error: '', items: value as unknown[] };
      }
      // merge: input may be one array of arrays, or several JSON arrays pasted back to back
      if (Array.isArray(value) && value.every((v) => Array.isArray(v))) {
        return { error: '', items: (value as unknown[][]).flat() };
      }
      return { error: 'Merge mode needs an array of arrays, e.g. [ [1,2], [3,4] ] — or drop multiple .json files.', items: [] as unknown[] };
    } catch (e) {
      return { error: `Invalid JSON: ${e instanceof Error ? e.message : 'parse error'}`, items: [] as unknown[] };
    }
  }, [input, mode]);

  const per = Math.max(1, Math.floor(Number(perFile)) || 0);
  const fileCount = parsed.items.length ? Math.ceil(parsed.items.length / per) : 0;
  const merged = mode === 'merge' && !parsed.error ? JSON.stringify(parsed.items, null, 2) + '\n' : '';

  const downloadZip = async () => {
    const zip = new JSZip();
    for (let i = 0; i < fileCount; i++) {
      zip.file(`part-${i + 1}.json`, JSON.stringify(parsed.items.slice(i * per, (i + 1) * per), null, 2) + '\n');
    }
    downloadBlob(await zip.generateAsync({ type: 'blob' }), 'json-split.zip');
    setStatus(`ZIP created with ${fileCount} JSON files.`);
  };

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <Dropzone accept=".json,application/json" multiple compact
          hint={mode === 'merge' ? 'Drop several .json array files to merge them' : 'Or drop a .json file to load it'}
          onFiles={async (files) => {
            if (mode === 'merge' && files.length > 1) {
              const arrays = await Promise.all(files.map(async (f) => JSON.parse(await f.text())));
              setInput(JSON.stringify(arrays, null, 2));
            } else {
              setInput(await files[0].text());
            }
          }} />
        <div className={grid2}>
          <SelectField label="Mode" value={mode} onChange={setMode} options={[
            { value: 'split', label: 'Split one array into files' },
            { value: 'merge', label: 'Merge arrays into one' },
          ]} />
          {mode === 'split' && <TextField label="Items per file" value={perFile} onChange={setPerFile} />}
        </div>
        <AreaField label={mode === 'split' ? 'JSON array' : 'Array of arrays'} value={input} onChange={setInput} rows={10} mono />
        <ErrorBox message={parsed.error} />
        {!parsed.error && (
          <p className="text-sm opacity-70">
            {mode === 'split'
              ? `${parsed.items.length} items → ${fileCount} files of up to ${per}.`
              : `Merged array has ${parsed.items.length} items.`}
            {status ? ` ${status}` : ''}
          </p>
        )}
        {mode === 'split' && (
          <DownloadButton label="Download ZIP of JSON files" disabled={!!parsed.error} onClick={downloadZip} />
        )}
      </div>
      {mode === 'merge' && <OutputPanel label="merged.json" value={merged} downloadName="merged.json" />}
      <Note>Split keeps item order and writes each chunk as a valid JSON array. Merge flattens one level only — nested arrays inside items stay untouched.</Note>
    </div>
  );
}
