import { useEffect, useMemo, useRef, useState } from 'react';
import JSZip from 'jszip';
import { Archive } from 'lucide-react';
import { DownloadButton, useToast } from '../../components/ui/primitives';
import { ImageUpload, Slider, makeCanvas, useLoadedImage } from '../../components/imagetool';
import { baseName, canvasToBlob, downloadBlob } from '../../lib/utils';

export default function ImageSplitter() {
  const { data, error, load, loadSample } = useLoadedImage();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const toast = useToast();
  const [rows, setRows] = useState(3);
  const [cols, setCols] = useState(3);
  const [busy, setBusy] = useState(false);

  const tiles = useMemo(() => {
    if (!data) return [];
    const out: { x: number; y: number; w: number; h: number; name: string }[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = Math.round((c * data.width) / cols);
        const y = Math.round((r * data.height) / rows);
        const w = Math.round(((c + 1) * data.width) / cols) - x;
        const h = Math.round(((r + 1) * data.height) / rows) - y;
        out.push({ x, y, w, h, name: `${baseName(data.file.name)}-r${r + 1}c${c + 1}.png` });
      }
    }
    return out;
  }, [data, rows, cols]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!data || !canvas) return;
    const scale = Math.min(1, 900 / data.width);
    canvas.width = Math.round(data.width * scale);
    canvas.height = Math.round(data.height * scale);
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(data.img, 0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#ec4899';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    for (let c = 1; c < cols; c++) {
      const x = (c * canvas.width) / cols;
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
    }
    for (let r = 1; r < rows; r++) {
      const y = (r * canvas.height) / rows;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
    }
  }, [data, rows, cols]);

  const downloadZip = async () => {
    if (!data) return;
    setBusy(true);
    try {
      const zip = new JSZip();
      for (const t of tiles) {
        const [c, ctx] = makeCanvas(t.w, t.h);
        ctx.drawImage(data.img, t.x, t.y, t.w, t.h, 0, 0, t.w, t.h);
        zip.file(t.name, await canvasToBlob(c, 'image/png'));
      }
      downloadBlob(await zip.generateAsync({ type: 'blob' }), `${baseName(data.file.name)}-tiles-${rows}x${cols}.zip`);
      toast(`Downloaded ${tiles.length} tiles as ZIP`);
    } catch { toast('Could not create the ZIP'); }
    finally { setBusy(false); }
  };

  return (
    <div className="space-y-5">
      <ImageUpload data={data} error={error} load={load} loadSample={loadSample}
        hint="Great for Instagram grid posts. Processed locally." />
      {data && (
        <>
          <div className="panel flex flex-wrap items-end gap-4">
            <Slider id="split-rows" label="Rows" value={rows} min={1} max={10} onChange={setRows} />
            <Slider id="split-cols" label="Columns" value={cols} min={1} max={10} onChange={setCols} />
            <p className="w-full text-sm opacity-70" aria-live="polite">
              {tiles.length} tiles, each about {tiles[0]?.w} × {tiles[0]?.h} px (edge tiles absorb rounding so no pixels are lost).
            </p>
          </div>
          <div className="panel space-y-4">
            <div className="flex justify-center overflow-hidden rounded-xl bg-neutral-100 dark:bg-neutral-800">
              <canvas ref={canvasRef} aria-label="Split preview with grid lines" className="h-auto max-h-[520px] w-auto max-w-full" />
            </div>
            <DownloadButton label={busy ? 'Zipping…' : `Download ${tiles.length} tiles (ZIP)`} disabled={busy} onClick={downloadZip} />
            <span className="sr-only"><Archive className="h-4 w-4" /></span>
          </div>
        </>
      )}
    </div>
  );
}
