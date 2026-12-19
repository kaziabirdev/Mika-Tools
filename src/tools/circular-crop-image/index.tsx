import { useEffect, useRef, useState } from 'react';
import { CanvasPreview, ImageUpload, Slider, useLoadedImage } from '../../components/imagetool';

export default function CircularCropImage() {
  const { data, error, load, loadSample } = useLoadedImage();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [zoom, setZoom] = useState(100);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [ring, setRing] = useState(0);
  const [ringColor, setRingColor] = useState('#7c3aed');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!data || !canvas) return;
    const size = Math.min(data.width, data.height);
    canvas.width = size; canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
    ctx.clip();
    const scale = Math.max(size / data.width, size / data.height) * (zoom / 100);
    const w = data.width * scale, h = data.height * scale;
    const x = (size - w) / 2 + (offsetX / 100) * size;
    const y = (size - h) / 2 + (offsetY / 100) * size;
    ctx.drawImage(data.img, x, y, w, h);
    if (ring > 0) {
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, size / 2 - ring / 2, 0, Math.PI * 2);
      ctx.strokeStyle = ringColor;
      ctx.lineWidth = ring;
      ctx.stroke();
    }
  }, [data, zoom, offsetX, offsetY, ring, ringColor]);

  return (
    <div className="space-y-5">
      <ImageUpload data={data} error={error} load={load} loadSample={loadSample}
        hint="Perfect for profile pictures. Processed locally — nothing is uploaded." />
      {data && (
        <>
          <div className="panel flex flex-wrap items-end gap-4">
            <Slider id="cc-zoom" label="Zoom" value={zoom} min={100} max={300} unit="%" onChange={setZoom} />
            <Slider id="cc-x" label="Move left / right" value={offsetX} min={-50} max={50} unit="%" onChange={setOffsetX} />
            <Slider id="cc-y" label="Move up / down" value={offsetY} min={-50} max={50} unit="%" onChange={setOffsetY} />
            <Slider id="cc-ring" label="Ring border" value={ring} min={0} max={40} unit="px" onChange={setRing} />
            {ring > 0 && (
              <div>
                <label className="label" htmlFor="cc-ring-color">Ring color</label>
                <input id="cc-ring-color" type="color" value={ringColor} onChange={(e) => setRingColor(e.target.value)} />
              </div>
            )}
            <p className="w-full text-sm opacity-60">Output is a {Math.min(data.width, data.height)} × {Math.min(data.width, data.height)} px circle with transparent corners — download PNG/WebP.</p>
          </div>
          <CanvasPreview canvasRef={canvasRef} fileName={data.file.name} suffix="circle" transparent />
        </>
      )}
    </div>
  );
}
