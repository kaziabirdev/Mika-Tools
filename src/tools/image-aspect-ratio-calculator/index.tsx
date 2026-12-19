import { useMemo, useState } from 'react';
import { CopyButton } from '../../components/ui/primitives';
import { ImageUpload, useLoadedImage } from '../../components/imagetool';

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
const COMMON: [string, number, number][] = [
  ['1:1', 1, 1], ['4:3', 4, 3], ['3:2', 3, 2], ['16:9', 16, 9], ['16:10', 16, 10],
  ['21:9', 21, 9], ['9:16', 9, 16], ['4:5', 4, 5], ['3:4', 3, 4], ['2:3', 2, 3],
];

export default function ImageAspectRatioCalculator() {
  const { data, error, load, loadSample } = useLoadedImage();
  const [w, setW] = useState(1920);
  const [h, setH] = useState(1080);
  const [newW, setNewW] = useState(1280);
  const [newH, setNewH] = useState(720);

  const effW = data ? data.width : w;
  const effH = data ? data.height : h;
  const valid = effW > 0 && effH > 0;

  const info = useMemo(() => {
    if (!valid) return null;
    const g = gcd(Math.round(effW), Math.round(effH));
    const ratio = effW / effH;
    const nearest = COMMON.map(([label, a, b]) => ({ label, diff: Math.abs(a / b - ratio) }))
      .sort((a, b) => a.diff - b.diff)[0];
    return {
      simplified: `${Math.round(effW) / g}:${Math.round(effH) / g}`,
      decimal: ratio.toFixed(4),
      nearest: nearest.label,
      exact: nearest.diff < 0.0001,
      megapixels: ((effW * effH) / 1e6).toFixed(2),
    };
  }, [effW, effH, valid]);

  const setFromWidth = (v: number) => { setNewW(v); if (valid) setNewH(Math.round((v * effH) / effW)); };
  const setFromHeight = (v: number) => { setNewH(v); if (valid) setNewW(Math.round((v * effW) / effH)); };

  return (
    <div className="space-y-5">
      <ImageUpload data={data} error={error} load={load} loadSample={loadSample}
        hint="Optional: drop an image to read its size, or type dimensions below." />
      <div className="panel space-y-4">
        <div className="flex flex-wrap items-end gap-4">
          <div className="w-36">
            <label className="label" htmlFor="ar-w">Width (px)</label>
            <input id="ar-w" type="number" className="input" value={effW} min={1}
              onChange={(e) => setW(Number(e.target.value))} disabled={!!data} />
          </div>
          <div className="w-36">
            <label className="label" htmlFor="ar-h">Height (px)</label>
            <input id="ar-h" type="number" className="input" value={effH} min={1}
              onChange={(e) => setH(Number(e.target.value))} disabled={!!data} />
          </div>
          {data && <span className="pb-2 text-sm opacity-60">Using uploaded image size</span>}
        </div>
        {info ? (
          <div className="grid gap-3 sm:grid-cols-4" aria-live="polite">
            {[
              ['Aspect ratio', info.simplified],
              ['Decimal', `${info.decimal} : 1`],
              ['Closest standard', info.exact ? `${info.nearest} (exact)` : info.nearest],
              ['Megapixels', `${info.megapixels} MP`],
            ].map(([k, v]) => (
              <div key={k} className="rounded-xl bg-neutral-100 p-3 text-center dark:bg-neutral-800">
                <p className="text-xs uppercase tracking-wide opacity-60">{k}</p>
                <p className="mt-1 text-lg font-bold">{v}</p>
              </div>
            ))}
          </div>
        ) : <p className="text-sm text-red-600 dark:text-red-400">Enter positive width and height.</p>}
        <div className="border-t border-neutral-200 pt-4 dark:border-neutral-800">
          <h3 className="mb-3 font-semibold">Resize keeping the ratio</h3>
          <div className="flex flex-wrap items-end gap-4">
            <div className="w-36">
              <label className="label" htmlFor="ar-nw">New width (px)</label>
              <input id="ar-nw" type="number" className="input" value={newW} min={1} onChange={(e) => setFromWidth(Number(e.target.value))} />
            </div>
            <div className="w-36">
              <label className="label" htmlFor="ar-nh">New height (px)</label>
              <input id="ar-nh" type="number" className="input" value={newH} min={1} onChange={(e) => setFromHeight(Number(e.target.value))} />
            </div>
            <CopyButton text={`${newW} × ${newH}`} label="Copy size" />
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {[320, 640, 800, 1024, 1280, 1920, 2560, 3840].map((preset) => (
              <button key={preset} type="button" className="chip" onClick={() => setFromWidth(preset)}>{preset}px wide</button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
