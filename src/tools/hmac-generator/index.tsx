import { useEffect, useState } from 'react';
import { Chips } from '../../components/texttool';
import { ErrorBox, Field, OutputPanel } from '../../components/devtool';

type Algo = 'SHA-1' | 'SHA-256' | 'SHA-384' | 'SHA-512';
const hex = (buf: ArrayBuffer) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
const b64 = (buf: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(buf)));

export default function HmacGenerator() {
  const [msg, setMsg] = useState('The quick brown fox jumps over the lazy dog');
  const [key, setKey] = useState('key');
  const [algo, setAlgo] = useState<Algo>('SHA-256');
  const [out, setOut] = useState('');
  const [outB64, setOutB64] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    let live = true;
    (async () => {
      try {
        if (!key) { setOut(''); setOutB64(''); setError('Enter a secret key.'); return; }
        const enc = new TextEncoder();
        const k = await crypto.subtle.importKey('raw', enc.encode(key), { name: 'HMAC', hash: algo }, false, ['sign']);
        const sig = await crypto.subtle.sign('HMAC', k, enc.encode(msg));
        if (!live) return;
        setOut(hex(sig)); setOutB64(b64(sig)); setError('');
      } catch (e) { if (live) setError(e instanceof Error ? e.message : 'HMAC failed'); }
    })();
    return () => { live = false; };
  }, [msg, key, algo]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <Chips label="Algorithm" value={algo} onChange={setAlgo}
          options={(['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512'] as Algo[]).map((a) => ({ id: a, label: a }))} />
        <div className="grid gap-4 lg:grid-cols-2">
          <Field label="Message">
            <textarea aria-label="Message" className="input min-h-28 resize-y" value={msg} onChange={(e) => setMsg(e.target.value)} />
          </Field>
          <Field label="Secret key" hint="Never leaves your browser.">
            <input aria-label="Secret key" className="input font-mono" value={key} onChange={(e) => setKey(e.target.value)} />
          </Field>
        </div>
        <ErrorBox message={error} />
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <OutputPanel label="HMAC (hex)" value={out} downloadName="hmac.txt" />
        <OutputPanel label="HMAC (Base64)" value={outB64} downloadName="hmac-base64.txt" />
      </div>
    </div>
  );
}
