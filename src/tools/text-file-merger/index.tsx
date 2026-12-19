import { useState } from 'react';
import { CalcError, SelectField } from '../../components/calc';
import { downloadBlob } from '../../components/audiotool';
import { Dropzone } from '../../components/ui/primitives';

export default function TextFileMerger() {
  const [files, setFiles] = useState<File[]>([]);
  const [sep, setSep] = useState('newline');
  const [headers, setHeaders] = useState(true);
  const [preview, setPreview] = useState('');
  const [error, setError] = useState<string | null>(null);

  const merge = async () => {
    setError(null);
    try {
      const parts: string[] = [];
      for (const f of files) {
        const text = await f.text();
        parts.push(headers ? `--- ${f.name} ---\n${text}` : text);
      }
      const joiner = sep === 'newline' ? '\n' : sep === 'blank' ? '\n\n' : sep === 'rule' ? '\n\n---\n\n' : '';
      const merged = parts.join(joiner);
      setPreview(merged);
      downloadBlob(new Blob([merged], { type: 'text/plain;charset=utf-8' }), 'merged.txt');
    } catch { setError('Could not read one of those files as text.'); }
  };

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <Dropzone multiple accept=".txt,.md,.csv,.log,text/plain" onFiles={(fs) => setFiles((p) => [...p, ...fs])}
          hint="Text files are merged locally in the order listed." />
        <CalcError message={error} />
        {files.length > 0 && (
          <>
            <ol className="list-decimal space-y-1 pl-5 text-sm">
              {files.map((f, i) => (
                <li key={i}>{f.name} <span className="opacity-60">({f.size.toLocaleString()} bytes)</span>{' '}
                  <button type="button" className="text-red-500" aria-label={`Remove ${f.name}`}
                    onClick={() => setFiles(files.filter((_, j) => j !== i))}>✕</button></li>
              ))}
            </ol>
            <SelectField label="Separator between files" value={sep} onChange={setSep} options={[
              { value: 'newline', label: 'Single newline' }, { value: 'blank', label: 'Blank line' },
              { value: 'rule', label: 'Horizontal rule (---)' }, { value: 'none', label: 'None' }]} />
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={headers} onChange={(e) => setHeaders(e.target.checked)} />
              Add a filename header before each file
            </label>
            <div className="flex flex-wrap gap-3">
              <button type="button" className="btn-primary" onClick={merge}>Merge {files.length} files &amp; download</button>
              <button type="button" className="btn-secondary" onClick={() => { setFiles([]); setPreview(''); }}>Clear</button>
            </div>
            {preview && (
              <label className="block"><span className="label">Merged preview</span>
                <textarea aria-label="Merged preview" readOnly value={preview} rows={8} className="input w-full font-mono text-sm" /></label>
            )}
          </>
        )}
      </div>
    </div>
  );
}
