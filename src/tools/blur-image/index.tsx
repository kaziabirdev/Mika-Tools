import { useEffect, useRef, useState } from 'react';
import { CanvasPreview, ImageUpload, Slider, makeCanvas, useLoadedImage } from '../../components/imagetool';

export default function BlurImage() {
  const { data, error, load, loadSample } = useLoadedImage();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [strength, setStrength] = useState(12);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!data || !canvas) return;
    canvas.width = data.width; canvas.height = data.height;
    const ctx = canvas.getContext('2d')!;
    if (strength === 0 || typeof ctx.filter !== 'string') {
      ctx.drawImage(data.img, 0, 0);
      if (strength > 0 && typeof ctx.filter !== 'string') {
        // Fallback: repeated downscale/upscale smoothing
        let [src] = makeCanvas(data.width, data.height);
        src.getContext('2d')!.drawImage(data.img, 0, 0);
        for (let i = 0; i < 3; i++) {
          const f = Math.max(2, strength);
          const [small, sctx] = makeCanvas(Math.max(1, data.width / f), Math.max(1, data.height / f));
          sctx.drawImage(src, 0, 0, small.width, small.height);
          const [back, bctx] = makeCanvas(data.width, data.height);
          bctx.imageSmoothingEnabled = true;
          bctx.drawImage(small, 0, 0, data.width, data.height);
          src = back;
        }
        ctx.drawImage(src, 0, 0);
      }
      return;
    }
    // Draw slightly oversized so blur does not fade the edges to transparent.
    const pad = strength * 2;
    ctx.filter = `blur(${strength}px)`;
    ctx.drawImage(data.img, -pad, -pad, data.width + pad * 2, data.height + pad * 2);
    ctx.filter = 'none';
  }, [data, strength]);

  return (
    <div className="space-y-5">
      <ImageUpload data={data} error={error} load={load} loadSample={loadSample} />
      {data && (
        <>
          <div className="panel">
            <Slider id="blur-strength" label="Blur strength" value={strength} min={0} max={60} unit="px" onChange={setStrength} />
            <p className="mt-2 text-sm opacity-60">Whole-image Gaussian blur. For hiding only part of an image (faces, plates), use Image Filters &amp; Censor.</p>
          </div>
          <CanvasPreview canvasRef={canvasRef} fileName={data.file.name} suffix="blurred" />
        </>
      )}
    </div>
  );
}
