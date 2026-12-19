import { useMemo, useState } from 'react';
import { DownloadButton, useToast } from '../../components/ui/primitives';
import { downloadBlob, formatBytes, loadImage } from '../../lib/utils';

const SAMPLE = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==';

export default function Base64ToImage() {
  const [input, setInput] = useState('');
  const [info, setInfo] = useState('');
  const [error, setError] = useState('');
  const toast = useToast();

  type Parsed = { error: string } | { blob: Blob; url: string; mime: string; size: number };
  const parsed = useMemo((): Parsed | null => {
    const raw = input.trim();
    if (!raw) return null;
    const m = raw.match(/^data:([^;,]+)?(;base64)?,([\s\S]*)$/);
    const mime = m?.[1] || 'image/png';
    const b64 = (m ? m[3] : raw).replace(/\s/g, '');
    if (!/^[A-Za-z0-9+/]+={0,2}$/.test(b64) || b64.length % 4 === 1) return { error: 'That does not look like valid Base64.' };
    try {
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      // Sniff real format from magic bytes
      let detected = mime;
      if (bytes[0] === 0x89 && bytes[1] === 0x50) detected = 'image/png';
      else if (bytes[0] === 0xff && bytes[1] === 0xd8) detected = 'image/jpeg';
      else if (bytes[0] === 0x47 && bytes[1] === 0x49) detected = 'image/gif';
      else if (bytes[8] === 0x57 && bytes[9] === 0x45) detected = 'image/webp';
      const blob = new Blob([bytes], { type: detected });
      return { blob, url: URL.createObjectURL(blob), mime: detected, size: bytes.length };
    } catch {
      return { error: 'Base64 decoding failed — check for missing or extra characters.' };
    }
  }, [input]);

  const ext = parsed && 'mime' in parsed ? (parsed.mime.split('/')[1] || 'png').replace('jpeg', 'jpg') : 'png';

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div>
          <label className="label" htmlFor="b2i-input">Base64 string or data URI</label>
          <textarea id="b2i-input" className="input font-mono text-xs" rows={6} value={input}
            placeholder="data:image/png;base64,iVBORw0KGgo…  (or raw Base64)"
            onChange={(e) => { setInput(e.target.value); setInfo(''); setError(''); }} />
        </div>
        <button type="button" className="btn-secondary" onClick={() => setInput(SAMPLE)}>Load sample (1×1 PNG)</button>
        {parsed && 'error' in parsed && <p className="text-sm text-red-600 dark:text-red-400">{parsed.error}</p>}
        {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
      </div>
      {parsed && 'url' in parsed && (
        <div className="panel space-y-4">
          <div className="checkerboard flex justify-center overflow-hidden rounded-xl p-4">
            <img src={parsed.url} alt="Decoded from Base64" className="max-h-[440px] w-auto max-w-full"
              onLoad={async (e) => {
                const el = e.currentTarget;
                setInfo(`${parsed.mime} · ${el.naturalWidth} × ${el.naturalHeight} px · ${formatBytes(parsed.size)}`);
                try { await loadImage(parsed.blob); } catch { setError('Decoded bytes are not a readable image.'); }
              }}
              onError={() => setError('Decoded bytes are not a readable image.')} />
          </div>
          {info && <p className="text-sm opacity-70" aria-live="polite">{info}</p>}
          <DownloadButton label={`Download image (.${ext})`} onClick={() => { downloadBlob(parsed.blob, `decoded-image.${ext}`); toast('Download started'); }} />
        </div>
      )}
    </div>
  );
}
