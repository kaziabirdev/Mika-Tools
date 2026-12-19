import { useState } from 'react';
import JSZip from 'jszip';
import { CalcError } from '../../components/calc';
import { downloadBlob } from '../../components/audiotool';
import { Dropzone } from '../../components/ui/primitives';
import { formatBytes } from '../../lib/utils';

interface Entry { path: string; size: number; file: JSZip.JSZipObject }
export default function ZipExtractor() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [zipName, setZipName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = async (files: File[]) => {
    setBusy(true); setError(null); setEntries([]);
    try {
      const zip = await JSZip.loadAsync(files[0]);
      const list: Entry[] = [];
      zip.forEach((path, file) => {
        if (!file.dir) list.push({ path, size: (file as unknown as { _data?: { uncompressedSize?: number } })._data?.uncompressedSize ?? 0, file });
      });
      if (!list.length) setError('That ZIP contains no files.');
      setEntries(list); setZipName(files[0].name);
    } catch { setError('Could not open that file — it may not be a valid ZIP archive (password-protected ZIPs are not supported).'); }
    finally { setBusy(false); }
  };
  const extractOne = async (e: Entry) => downloadBlob(await e.file.async('blob'), e.path.split('/').pop() || 'file');
  const extractAll = async () => { for (const e of entries) await extractOne(e); };

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <Dropzone accept=".zip,application/zip" onFiles={load} hint="Opened locally — nothing is uploaded. Password-protected ZIPs are not supported." />
        <CalcError message={error} />
        {busy && <p className="text-sm opacity-70">Reading archive…</p>}
        {entries.length > 0 && (
          <>
            <p className="text-sm"><strong>{zipName}</strong> · {entries.length} file{entries.length > 1 ? 's' : ''} · {formatBytes(entries.reduce((a, e) => a + e.size, 0))} uncompressed</p>
            <ul className="space-y-1 text-sm">
              {entries.map((e) => (
                <li key={e.path} className="flex items-center justify-between gap-2 rounded-lg bg-neutral-50 px-3 py-2 dark:bg-neutral-800/50">
                  <span className="truncate">{e.path}</span>
                  <span className="flex shrink-0 items-center gap-3">
                    <span className="opacity-60">{formatBytes(e.size)}</span>
                    <button type="button" className="btn-secondary !px-3 !py-1 text-xs" onClick={() => extractOne(e)}>
                      Download {e.path.split('/').pop()}
                    </button>
                  </span>
                </li>
              ))}
            </ul>
            <button type="button" className="btn-primary" onClick={extractAll}>Download all {entries.length} files</button>
            <p className="text-xs opacity-60">Your browser may ask permission for multiple downloads.</p>
          </>
        )}
      </div>
    </div>
  );
}
