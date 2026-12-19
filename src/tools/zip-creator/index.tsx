import { useState } from 'react';
import JSZip from 'jszip';
import { CalcError, grid2, SelectField, Stat } from '../../components/calc';
import { downloadBlob } from '../../components/audiotool';
import { Dropzone } from '../../components/ui/primitives';
import { formatBytes } from '../../lib/utils';

export default function ZipCreator() {
  const [files, setFiles] = useState<File[]>([]);
  const [level, setLevel] = useState('6');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const total = files.reduce((a, f) => a + f.size, 0);

  const create = async () => {
    if (!files.length) return;
    setBusy(true); setError(null);
    try {
      const zip = new JSZip();
      const seen = new Map<string, number>();
      for (const f of files) {
        let name = f.name;
        const n = seen.get(name) ?? 0; seen.set(name, n + 1);
        if (n > 0) name = name.replace(/(\.[^.]+)?$/, ` (${n})$1`);
        zip.file(name, f);
      }
      const blob = await zip.generateAsync({
        type: 'blob',
        compression: level === '0' ? 'STORE' : 'DEFLATE',
        compressionOptions: { level: Number(level) },
      });
      downloadBlob(blob, 'mika-tools-archive.zip');
    } catch { setError('ZIP creation failed — a file may be too large for browser memory.'); }
    finally { setBusy(false); }
  };

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <Dropzone multiple onFiles={(fs) => setFiles((p) => [...p, ...fs])} hint="Files are zipped locally — nothing is uploaded." />
        <CalcError message={error} />
        {files.length > 0 && (
          <>
            <ul className="space-y-1 text-sm">
              {files.map((f, i) => (
                <li key={i} className="flex items-center justify-between gap-2 rounded-lg bg-neutral-50 px-3 py-2 dark:bg-neutral-800/50">
                  <span className="truncate">{f.name}</span>
                  <span className="flex items-center gap-3">
                    <span className="opacity-60">{formatBytes(f.size)}</span>
                    <button type="button" className="text-red-500" aria-label={`Remove ${f.name}`}
                      onClick={() => setFiles(files.filter((_, j) => j !== i))}>✕</button>
                  </span>
                </li>
              ))}
            </ul>
            <div className={grid2}>
              <Stat label="Files" value={String(files.length)} sub={`Total ${formatBytes(total)}`} />
              <SelectField label="Compression level" value={level} onChange={setLevel} options={[
                { value: '0', label: 'Store (no compression, fastest)' },
                { value: '1', label: '1 — fastest DEFLATE' }, { value: '6', label: '6 — balanced' },
                { value: '9', label: '9 — smallest, slowest' }]} />
            </div>
            <div className="flex flex-wrap gap-3">
              <button type="button" className="btn-primary" disabled={busy} onClick={create}>
                {busy ? 'Zipping…' : `Create ZIP (${files.length} files)`}
              </button>
              <button type="button" className="btn-secondary" onClick={() => setFiles([])}>Clear all</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
