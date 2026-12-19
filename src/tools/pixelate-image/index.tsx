import { useEffect, useRef, useState } from 'react';
import { CanvasPreview, ImageUpload, Slider, makeCanvas, useLoadedImage } from '../../components/imagetool';

export default function PixelateImage() {
  const { data, error, load, loadSample } = useLoadedImage();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [block, setBlock] = useState(16);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!data || !canvas) return;
    canvas.width = data.width; canvas.height = data.height;
    const ctx = canvas.getContext('2d')!;
    if (block <= 1) { ctx.drawImage(data.img, 0, 0); return; }
    const sw = Math.max(1, Math.ceil(data.width / block));
    const sh = Math.max(1, Math.ceil(data.height / block));
    const [small, sctx] = makeCanvas(sw, sh);
    sctx.drawImage(data.img, 0, 0, sw, sh);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(small, 0, 0, sw, sh, 0, 0, sw * block, sh * block);
  }, [data, block]);

  return (
    <div className="space-y-5">
      <ImageUpload data={data} error={error} load={load} loadSample={loadSample} />
      {data && (
        <>
          <div className="panel">
            <Slider id="pix-block" label="Pixel block size" value={block} min={2} max={80} unit="px" onChange={setBlock} />
            <p className="mt-2 text-sm opacity-60" aria-live="polite">
              Result: {Math.ceil(data.width / block)} × {Math.ceil(data.height / block)} blocks at original {data.width} × {data.height} px size.
            </p>
          </div>
          <CanvasPreview canvasRef={canvasRef} fileName={data.file.name} suffix="pixelated" />
        </>
      )}
    </div>
  );
}
