import { useMemo, useState } from 'react';
import { grid3, Stat } from '../../components/calc';
import { Dropzone } from '../../components/ui/primitives';
import { formatBytes } from '../../lib/utils';

export default function FileSizeAnalyzer() {
  const [files, setFiles] = useState<File[]>([]);
  const total = files.reduce((a, f) => a + f.size, 0);
  const byType = useMemo(() => {
    const map = new Map<string, { count: number; size: number }>();
    for (const f of files) {
      const ext = (f.name.split('.').pop() || 'no extension').toLowerCase();
      const cur = map.get(ext) ?? { count: 0, size: 0 };
      cur.count++; cur.size += f.size; map.set(ext, cur);
    }
    return [...map.entries()].sort((a, b) => b[1].size - a[1].size);
  }, [files]);
  const sorted = [...files].sort((a, b) => b.size - a.size);

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <Dropzone multiple onFiles={(fs) => setFiles((p) => [...p, ...fs])} hint="Sizes are read locally — files never leave your device." />
        {files.length > 0 && (
          <>
            <div className={grid3}>
              <Stat hero label="Total size" value={formatBytes(total)} sub={`${total.toLocaleString()} bytes`} />
              <Stat label="Files" value={String(files.length)} sub={`${byType.length} file types`} />
              <Stat label="Average size" value={formatBytes(Math.round(total / files.length))} sub={`Largest: ${sorted[0].name}`} />
            </div>
            <div>
              <h3 className="mb-2 font-semibold">By type</h3>
              <ul className="space-y-2 text-sm">
                {byType.map(([ext, v]) => (
                  <li key={ext}>
                    <div className="flex justify-between"><span>.{ext} × {v.count}</span><span>{formatBytes(v.size)} ({total ? (v.size / total * 100).toFixed(1) : 0}%)</span></div>
                    <div className="mt-1 h-2 rounded-full bg-neutral-200 dark:bg-neutral-800">
                      <div className="h-2 rounded-full bg-gradient-to-r from-pink-500 to-violet-500" style={{ width: `${total ? v.size / total * 100 : 0}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="mb-2 font-semibold">Files (largest first)</h3>
              <ul className="space-y-1 text-sm">
                {sorted.map((f, i) => (
                  <li key={i} className="flex justify-between gap-2 rounded-lg bg-neutral-50 px-3 py-2 dark:bg-neutral-800/50">
                    <span className="truncate">{f.name}</span>
                    <span className="shrink-0 opacity-60">{f.type || 'unknown type'} · {formatBytes(f.size)}</span>
                  </li>
                ))}
              </ul>
            </div>
            <button type="button" className="btn-secondary" onClick={() => setFiles([])}>Clear all</button>
          </>
        )}
      </div>
    </div>
  );
}
