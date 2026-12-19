import { useMemo, useState } from 'react';
import { ErrorBox, Field, Stat } from '../../components/devtool';

export default function UrlParser() {
  const [input, setInput] = useState('https://user@kaziabirdev.github.io:443/Mika-Tools/tools/qr-generator/?ref=home&lang=en#top');
  const parsed = useMemo(() => {
    try { return { url: new URL(input.trim()), error: '' }; }
    catch { return { url: null, error: input.trim() ? 'Not a valid absolute URL — include the scheme, e.g. https://example.com/path?x=1' : '' }; }
  }, [input]);
  const u = parsed.url;
  const params = u ? [...u.searchParams.entries()] : [];
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <Field label="URL">
          <input aria-label="URL" className="input font-mono" value={input} onChange={(e) => setInput(e.target.value)} />
        </Field>
        <ErrorBox message={parsed.error} />
      </div>
      {u && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Stat label="Protocol" value={u.protocol} />
            <Stat label="Hostname" value={u.hostname} />
            <Stat label="Port" value={u.port || '(default)'} />
            <Stat label="Path" value={u.pathname} />
            <Stat label="Origin" value={u.origin} />
            <Stat label="Hash" value={u.hash || '(none)'} />
            {u.username && <Stat label="Username" value={decodeURIComponent(u.username)} />}
            <Stat label="Query string" value={u.search || '(none)'} />
          </div>
          <div className="panel">
            <span className="label">Query parameters ({params.length})</span>
            {params.length ? (
              <table className="w-full text-left font-mono text-sm">
                <thead><tr><th className="py-1 pr-4">Key</th><th className="py-1">Value (decoded)</th></tr></thead>
                <tbody>{params.map(([k, v], i) => (
                  <tr key={i} className="border-t border-neutral-200 dark:border-neutral-800">
                    <td className="py-2 pr-4 font-semibold">{k}</td><td className="break-all py-2">{v}</td>
                  </tr>))}
                </tbody>
              </table>
            ) : <p className="text-sm opacity-70">No query parameters.</p>}
          </div>
        </>
      )}
    </div>
  );
}
