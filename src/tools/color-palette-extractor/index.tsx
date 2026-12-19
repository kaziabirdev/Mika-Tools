import { useEffect, useMemo, useState } from 'react';
import { CopyButton } from '../../components/ui/primitives';
import { ImageUpload, Slider, makeCanvas, rgbToHex, rgbToHsl, useLoadedImage } from '../../components/imagetool';
import { downloadText } from '../../lib/utils';

interface Swatch { hex: string; rgb: string; hsl: string; share: number }

/** Median-cut quantization over sampled pixels. */
function extract(img: HTMLImageElement, count: number): Swatch[] {
  const scale = Math.min(1, 160 / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));
  const [, ctx] = makeCanvas(w, h);
  ctx.drawImage(img, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h).data;
  type Px = [number, number, number];
  let pixels: Px[] = [];
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 200) continue;
    pixels.push([data[i], data[i + 1], data[i + 2]]);
  }
  if (!pixels.length) return [];
  const total = pixels.length;
  let boxes: Px[][] = [pixels];
  while (boxes.length < count) {
    let bi = -1, bestRange = -1, bestCh = 0;
    boxes.forEach((box, i) => {
      if (box.length < 2) return;
      for (let ch = 0; ch < 3; ch++) {
        let mn = 255, mx = 0;
        for (const p of box) { if (p[ch] < mn) mn = p[ch]; if (p[ch] > mx) mx = p[ch]; }
        if (mx - mn > bestRange) { bestRange = mx - mn; bi = i; bestCh = ch; }
      }
    });
    if (bi < 0 || bestRange === 0) break;
    const box = boxes[bi].slice().sort((a, b) => a[bestCh] - b[bestCh]);
    const mid = Math.floor(box.length / 2);
    boxes.splice(bi, 1, box.slice(0, mid), box.slice(mid));
  }
  return boxes
    .map((box) => {
      const avg = [0, 1, 2].map((ch) => Math.round(box.reduce((s, p) => s + p[ch], 0) / box.length));
      const [hh, ss, ll] = rgbToHsl(avg[0], avg[1], avg[2]);
      return {
        hex: rgbToHex(avg[0], avg[1], avg[2]),
        rgb: `rgb(${avg[0]}, ${avg[1]}, ${avg[2]})`,
        hsl: `hsl(${hh}, ${ss}%, ${ll}%)`,
        share: (box.length / total) * 100,
      };
    })
    .sort((a, b) => b.share - a.share);
}

export default function ColorPaletteExtractor() {
  const { data, error, load, loadSample } = useLoadedImage();
  const [count, setCount] = useState(6);
  const [swatches, setSwatches] = useState<Swatch[]>([]);

  useEffect(() => { if (data) setSwatches(extract(data.img, count)); }, [data, count]);
  const css = useMemo(() => swatches.map((s, i) => `--color-${i + 1}: ${s.hex};`).join('\n'), [swatches]);

  return (
    <div className="space-y-5">
      <ImageUpload data={data} error={error} load={load} loadSample={loadSample} />
      {data && (
        <div className="panel space-y-4">
          <Slider id="cpe-count" label="Palette size" value={count} min={3} max={12} unit=" colors" onChange={setCount} />
          <div className="flex h-16 overflow-hidden rounded-xl" aria-label="Extracted palette">
            {swatches.map((s) => (
              <div key={s.hex} style={{ background: s.hex, width: `${s.share}%` }} title={`${s.hex} · ${s.share.toFixed(1)}%`} />
            ))}
          </div>
          <ul className="grid gap-2 sm:grid-cols-2">
            {swatches.map((s) => (
              <li key={s.hex} className="flex items-center gap-3 rounded-xl border border-neutral-200 p-2.5 dark:border-neutral-800">
                <span className="h-9 w-9 shrink-0 rounded-lg border border-neutral-300 dark:border-neutral-700" style={{ background: s.hex }} />
                <span className="min-w-0 flex-1 font-mono text-xs">{s.hex} · {s.share.toFixed(1)}%<br />{s.rgb}<br />{s.hsl}</span>
                <CopyButton text={s.hex} label="Copy" />
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2">
            <CopyButton text={swatches.map((s) => s.hex).join(', ')} label="Copy HEX list" />
            <CopyButton text={css} label="Copy CSS variables" />
            <button type="button" className="btn-secondary"
              onClick={() => downloadText(JSON.stringify(swatches, null, 2), 'palette.json', 'application/json')}>
              Download JSON
            </button>
          </div>
          <p className="text-sm opacity-60">Colors are averaged from image regions (median-cut quantization) — shares show how much of the image each color covers.</p>
        </div>
      )}
    </div>
  );
}
