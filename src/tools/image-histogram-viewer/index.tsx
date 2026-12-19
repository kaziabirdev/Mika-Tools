import { useEffect, useMemo, useRef } from 'react';
import { ImageUpload, makeCanvas, useLoadedImage } from '../../components/imagetool';
import { DownloadButton } from '../../components/ui/primitives';
import { baseName, canvasToBlob, downloadBlob } from '../../lib/utils';

export default function ImageHistogramViewer() {
  const { data, error, load, loadSample } = useLoadedImage();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const stats = useMemo(() => {
    if (!data) return null;
    const [c, ctx] = makeCanvas(data.width, data.height);
    ctx.drawImage(data.img, 0, 0);
    const d = ctx.getImageData(0, 0, c.width, c.height).data;
    const hist = [new Uint32Array(256), new Uint32Array(256), new Uint32Array(256)];
    const sums = [0, 0, 0];
    const pixels = data.width * data.height;
    for (let i = 0; i < d.length; i += 4)
      for (let ch = 0; ch < 3; ch++) { hist[ch][d[i + ch]]++; sums[ch] += d[i + ch]; }
    const median = (ch: number) => {
      let acc = 0;
      for (let v = 0; v < 256; v++) { acc += hist[ch][v]; if (acc >= pixels / 2) return v; }
      return 255;
    };
    return {
      hist, pixels,
      mean: sums.map((s) => s / pixels),
      median: [median(0), median(1), median(2)],
      blackClip: ((hist[0][0] + hist[1][0] + hist[2][0]) / (pixels * 3)) * 100,
      whiteClip: ((hist[0][255] + hist[1][255] + hist[2][255]) / (pixels * 3)) * 100,
    };
  }, [data]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !stats) return;
    const W = 768, H = 300;
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#111827'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo((W / 4) * i, 0); ctx.lineTo((W / 4) * i, H); ctx.stroke(); }
    const max = Math.max(...stats.hist.map((h) => Math.max(...h)));
    const colors = ['rgba(239,68,68,0.75)', 'rgba(34,197,94,0.65)', 'rgba(59,130,246,0.75)'];
    ctx.globalCompositeOperation = 'lighter';
    stats.hist.forEach((h, ch) => {
      ctx.fillStyle = colors[ch];
      for (let v = 0; v < 256; v++) {
        const bh = (Math.sqrt(h[v] / max)) * (H - 8); // sqrt scale keeps small peaks visible
        ctx.fillRect(v * 3, H - bh, 3, bh);
      }
    });
    ctx.globalCompositeOperation = 'source-over';
  }, [stats]);

  const names = ['Red', 'Green', 'Blue'];
  return (
    <div className="space-y-5">
      <ImageUpload data={data} error={error} load={load} loadSample={loadSample} />
      {data && stats && (
        <>
          <div className="panel space-y-4">
            <canvas ref={canvasRef} aria-label="RGB histogram" className="h-auto w-full rounded-xl" />
            <p className="text-sm opacity-60">
              Square-root vertical scale so small peaks stay visible. Left = shadows (0), right = highlights (255).
              Spikes hard against either edge mean clipped detail.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="text-left opacity-60"><th className="py-1 pr-4">Channel</th><th className="pr-4">Mean</th><th>Median</th></tr></thead>
                <tbody>
                  {names.map((n, ch) => (
                    <tr key={n} className="border-t border-neutral-200 dark:border-neutral-800">
                      <td className="py-1.5 pr-4 font-medium">{n}</td>
                      <td className="pr-4 tabular-nums">{stats.mean[ch].toFixed(1)}</td>
                      <td className="tabular-nums">{stats.median[ch]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-sm">
              {stats.pixels.toLocaleString()} pixels · clipped blacks {stats.blackClip.toFixed(2)}% · clipped whites {stats.whiteClip.toFixed(2)}%
            </p>
            <DownloadButton label="Download histogram PNG" onClick={async () => {
              if (!canvasRef.current) return;
              downloadBlob(await canvasToBlob(canvasRef.current, 'image/png'), `${baseName(data.file.name)}-histogram.png`);
            }} />
          </div>
        </>
      )}
    </div>
  );
}
