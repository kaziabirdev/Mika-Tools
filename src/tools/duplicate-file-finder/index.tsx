import { useState } from 'react';
import { CalcError, Stat } from '../../components/calc';
import { Dropzone } from '../../components/ui/primitives';
import { formatBytes } from '../../lib/utils';

interface Hashed { name: string; size: number; hash: string }
export default function DuplicateFileFinder() {
  const [results, setResults] = useState<Hashed[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const scan = async (files: File[]) => {
    setBusy(true); setError(null);
    try {
      if (!crypto?.subtle) throw new Error('SHA-256 (Web Crypto) needs a secure context (HTTPS).');
      const out: Hashed[] = [];
      for (const f of files) {
        const digest = await crypto.subtle.digest('SHA-256', await f.arrayBuffer());
        const hash = [...new Uint8Array(digest)].map((x) => x.toString(16).padStart(2, '0')).join('');
        out.push({ name: f.name, size: f.size, hash });
      }
      setResults((p) => [...p, ...out]);
    } catch (e) { setError(e instanceof Error ? e.message : 'Hashing failed.'); }
    finally { setBusy(false); }
  };
  const groups = new Map<string, Hashed[]>();
  for (const r of results) groups.set(r.hash, [...(groups.get(r.hash) ?? []), r]);
  const dupGroups = [...groups.values()].filter((g) => g.length > 1);
  const wasted = dupGroups.reduce((a, g) => a + g[0].size * (g.length - 1), 0);

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <Dropzone multiple onFiles={scan} hint="Files are SHA-256 hashed locally — identical content = identical hash." />
        <CalcError message={error} />
        {busy && <p className="text-sm opacity-70">Hashing files…</p>}
        {results.length > 0 && (
          <>
            <div className="grid gap-4 sm:grid-cols-3">
              <Stat label="Files scanned" value={String(results.length)} />
              <Stat label="Duplicate groups" value={String(dupGroups.length)} />
              <Stat hero label="Space in duplicates" value={formatBytes(wasted)} sub="keeping one copy of each" />
            </div>
            {dupGroups.length === 0
              ? <p className="font-semibold">No duplicates — every file has unique content.</p>
              : dupGroups.map((g) => (
                <div key={g[0].hash} className="rounded-2xl border border-amber-300 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-950/30">
                  <p className="font-mono text-xs opacity-70">SHA-256 {g[0].hash.slice(0, 16)}… · {formatBytes(g[0].size)} each</p>
                  <ul className="mt-1 list-disc pl-5 text-sm">{g.map((f, i) => <li key={i}>{f.name}</li>)}</ul>
                </div>
              ))}
            <button type="button" className="btn-secondary" onClick={() => setResults([])}>Clear scan</button>
          </>
        )}
      </div>
    </div>
  );
}
