import { useEffect, useRef, useState } from 'react';
import JSZip from 'jszip';
import { Archive } from 'lucide-react';
import { DownloadButton, useToast } from '../../components/ui/primitives';
import { ImageUpload, Slider, makeCanvas, useLoadedImage } from '../../components/imagetool';
import { canvasToBlob, downloadBlob } from '../../lib/utils';

const SIZES = [16, 32, 48, 64, 128, 180, 192, 256, 512];

/** Build a valid multi-size .ico containing PNG entries (Vista+ format). */
async function buildIco(pngs: { size: number; blob: Blob }[]): Promise<Blob> {
  const bufs = await Promise.all(pngs.map(async (p) => new Uint8Array(await p.blob.arrayBuffer())));
  const header = 6 + pngs.length * 16;
  const total = header + bufs.reduce((s, b) => s + b.length, 0);
  const out = new Uint8Array(total);
  const dv = new DataView(out.buffer);
  dv.setUint16(0, 0, true); dv.setUint16(2, 1, true); dv.setUint16(4, pngs.length, true);
  let offset = header;
  pngs.forEach((p, i) => {
    const e = 6 + i * 16;
    out[e] = p.size >= 256 ? 0 : p.size;
    out[e + 1] = p.size >= 256 ? 0 : p.size;
    out[e + 2] = 0; out[e + 3] = 0;
    dv.setUint16(e + 4, 1, true);
    dv.setUint16(e + 6, 32, true);
    dv.setUint32(e + 8, bufs[i].length, true);
    dv.setUint32(e + 12, offset, true);
    out.set(bufs[i], offset);
    offset += bufs[i].length;
  });
  return new Blob([out], { type: 'image/x-icon' });
}

export default function FaviconGenerator() {
  const { data, error, load, loadSample } = useLoadedImage();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const toast = useToast();
  const [mode, setMode] = useState<'image' | 'letter'>('letter');
  const [letter, setLetter] = useState('M');
  const [bg1, setBg1] = useState('#ff0080');
  const [bg2, setBg2] = useState('#7928ca');
  const [radius, setRadius] = useState(22);
  const [busy, setBusy] = useState(false);

  const draw = (size: number): HTMLCanvasElement => {
    const [c, ctx] = makeCanvas(size, size);
    const r = (size * radius) / 100;
    ctx.beginPath();
    ctx.roundRect(0, 0, size, size, r);
    ctx.clip();
    if (mode === 'image' && data) {
      const s = Math.max(size / data.width, size / data.height);
      const w = data.width * s, h = data.height * s;
      ctx.drawImage(data.img, (size - w) / 2, (size - h) / 2, w, h);
    } else {
      const g = ctx.createLinearGradient(0, 0, size, size);
      g.addColorStop(0, bg1); g.addColorStop(1, bg2);
      ctx.fillStyle = g; ctx.fillRect(0, 0, size, size);
      ctx.fillStyle = '#ffffff';
      ctx.font = `800 ${Math.round(size * 0.62)}px system-ui, sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText((letter.trim() || 'M').slice(0, 2), size / 2, size / 2 + size * 0.03);
    }
    return c;
  };

  useEffect(() => {
    const view = canvasRef.current;
    if (!view) return;
    const src = draw(256);
    view.width = 256; view.height = 256;
    view.getContext('2d')!.drawImage(src, 0, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, mode, letter, bg1, bg2, radius]);

  const ready = mode === 'letter' || !!data;

  const downloadZip = async () => {
    setBusy(true);
    try {
      const zip = new JSZip();
      const icoPngs: { size: number; blob: Blob }[] = [];
      for (const size of SIZES) {
        const blob = await canvasToBlob(draw(size), 'image/png');
        zip.file(size === 180 ? 'apple-touch-icon.png' : `favicon-${size}x${size}.png`, blob);
        if ([16, 32, 48].includes(size)) icoPngs.push({ size, blob });
      }
      zip.file('favicon.ico', await buildIco(icoPngs));
      zip.file('site.webmanifest', JSON.stringify({
        name: 'My App', short_name: 'App',
        icons: [
          { src: '/favicon-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: '/favicon-512x512.png', sizes: '512x512', type: 'image/png' },
        ],
        display: 'standalone',
      }, null, 2));
      zip.file('README.txt',
        'Add to your <head>:\n' +
        '<link rel="icon" href="/favicon.ico" sizes="48x48">\n' +
        '<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">\n' +
        '<link rel="apple-touch-icon" href="/apple-touch-icon.png">\n' +
        '<link rel="manifest" href="/site.webmanifest">\n');
      downloadBlob(await zip.generateAsync({ type: 'blob' }), 'favicons.zip');
      toast('Favicon pack downloaded');
    } catch { toast('Could not build the favicon pack'); }
    finally { setBusy(false); }
  };

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div>
          <span className="label">Source</span>
          <div className="flex gap-2">
            <button type="button" aria-pressed={mode === 'letter'} className={`chip ${mode === 'letter' ? 'chip-active' : ''}`} onClick={() => setMode('letter')}>Letter + gradient</button>
            <button type="button" aria-pressed={mode === 'image'} className={`chip ${mode === 'image' ? 'chip-active' : ''}`} onClick={() => setMode('image')}>From image</button>
          </div>
        </div>
        {mode === 'letter' ? (
          <div className="flex flex-wrap items-end gap-4">
            <div className="w-28">
              <label className="label" htmlFor="fav-letter">Letter(s)</label>
              <input id="fav-letter" className="input text-center text-lg font-bold" value={letter} maxLength={2} onChange={(e) => setLetter(e.target.value)} />
            </div>
            <div>
              <label className="label" htmlFor="fav-bg1">Gradient start</label>
              <input id="fav-bg1" type="color" value={bg1} onChange={(e) => setBg1(e.target.value)} />
            </div>
            <div>
              <label className="label" htmlFor="fav-bg2">Gradient end</label>
              <input id="fav-bg2" type="color" value={bg2} onChange={(e) => setBg2(e.target.value)} />
            </div>
          </div>
        ) : (
          <ImageUpload data={data} error={error} load={load} loadSample={loadSample}
            hint="Square images work best; others are center-cropped." />
        )}
        <Slider id="fav-radius" label="Corner radius" value={radius} min={0} max={50} unit="%" onChange={setRadius} />
      </div>
      <div className="panel space-y-4">
        <div className="flex flex-wrap items-end gap-6">
          <canvas ref={canvasRef} aria-label="Favicon preview 256px" className="h-32 w-32" />
          <div className="flex items-end gap-3" aria-hidden="true">
            {[48, 32, 16].map((s) => (
              <span key={s} className="text-center text-xs opacity-60">
                <canvas width={s} height={s} className="mb-1 block"
                  ref={(el) => { if (el && ready) el.getContext('2d')!.drawImage(draw(s), 0, 0); }} />
                {s}px
              </span>
            ))}
          </div>
        </div>
        <p className="text-sm opacity-70">
          ZIP includes PNGs at {SIZES.join(', ')} px, a real multi-size favicon.ico (16/32/48), apple-touch-icon, web manifest and install snippet.
        </p>
        <DownloadButton label={busy ? 'Building…' : 'Download favicon pack (ZIP)'} disabled={!ready || busy} onClick={downloadZip} />
        <span className="sr-only"><Archive className="h-4 w-4" /></span>
      </div>
    </div>
  );
}
