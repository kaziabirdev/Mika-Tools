import { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { Toggle } from '../../components/texttool';
import { OutputPanel, Field } from '../../components/devtool';

function uuid(): string {
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

export default function UuidGenerator() {
  const [count, setCount] = useState(5);
  const [upper, setUpper] = useState(false);
  const [hyphens, setHyphens] = useState(true);
  const [braces, setBraces] = useState(false);
  const [list, setList] = useState<string[]>([]);
  const gen = useCallback(() => {
    const n = Math.min(1000, Math.max(1, count || 1));
    setList(Array.from({ length: n }, () => {
      let u = uuid();
      if (!hyphens) u = u.replace(/-/g, '');
      if (upper) u = u.toUpperCase();
      if (braces) u = `{${u}}`;
      return u;
    }));
  }, [count, upper, hyphens, braces]);
  useEffect(() => { gen(); }, [gen]);
  return (
    <div className="space-y-5">
      <div className="panel flex flex-wrap items-end gap-5">
        <Field label="How many (1–1000)">
          <input aria-label="How many" type="number" min={1} max={1000} className="input w-32" value={count}
            onChange={(e) => setCount(Number(e.target.value))} />
        </Field>
        <Toggle label="Uppercase" checked={upper} onChange={setUpper} />
        <Toggle label="Hyphens" checked={hyphens} onChange={setHyphens} />
        <Toggle label="Braces { }" checked={braces} onChange={setBraces} />
        <button type="button" className="btn-primary" onClick={gen}><RefreshCw className="h-4 w-4" /> Generate New</button>
      </div>
      <OutputPanel label="UUID v4 values" value={list.join('\n')} downloadName="uuids.txt" />
      <p className="text-sm opacity-70">Generated with the Web Crypto API (crypto.getRandomValues) — 122 bits of randomness per UUID, entirely on your device.</p>
    </div>
  );
}
