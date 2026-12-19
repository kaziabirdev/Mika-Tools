import { useEffect, useRef, useState } from 'react';
import { CanvasPreview, ImageUpload, Slider, useLoadedImage } from '../../components/imagetool';

export default function RoundCornersImage() {
  const { data, error, load, loadSample } = useLoadedImage();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [radius, setRadius] = useState(60);
  const [each, setEach] = useState(false);
  const [tl, setTl] = useState(60);
  const [tr, setTr] = useState(60);
  const [br, setBr] = useState(60);
  const [bl, setBl] = useState(60);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!data || !canvas) return;
    canvas.width = data.width; canvas.height = data.height;
    const ctx = canvas.getContext('2d')!;
    const maxR = Math.min(data.width, data.height) / 2;
    const clamp = (v: number) => Math.min(v, maxR);
    const radii = each ? [clamp(tl), clamp(tr), clamp(br), clamp(bl)] : clamp(radius);
    ctx.beginPath();
    ctx.roundRect(0, 0, data.width, data.height, radii as number | number[]);
    ctx.clip();
    ctx.drawImage(data.img, 0, 0);
  }, [data, radius, each, tl, tr, br, bl]);

  const max = data ? Math.floor(Math.min(data.width, data.height) / 2) : 200;
  return (
    <div className="space-y-5">
      <ImageUpload data={data} error={error} load={load} loadSample={loadSample} />
      {data && (
        <>
          <div className="panel space-y-4">
            <label className="flex cursor-pointer items-center gap-2 text-sm font-medium">
              <input type="checkbox" checked={each} onChange={(e) => setEach(e.target.checked)} className="h-4 w-4 accent-violet-600" />
              Different radius per corner
            </label>
            {!each ? (
              <Slider id="rc-radius" label="Corner radius" value={Math.min(radius, max)} min={0} max={max} unit="px" onChange={setRadius} />
            ) : (
              <div className="flex flex-wrap gap-4">
                <Slider id="rc-tl" label="Top-left" value={Math.min(tl, max)} min={0} max={max} unit="px" onChange={setTl} />
                <Slider id="rc-tr" label="Top-right" value={Math.min(tr, max)} min={0} max={max} unit="px" onChange={setTr} />
                <Slider id="rc-br" label="Bottom-right" value={Math.min(br, max)} min={0} max={max} unit="px" onChange={setBr} />
                <Slider id="rc-bl" label="Bottom-left" value={Math.min(bl, max)} min={0} max={max} unit="px" onChange={setBl} />
              </div>
            )}
            <p className="text-sm opacity-60">Corners become transparent — download as PNG or WebP to keep the transparency.</p>
          </div>
          <CanvasPreview canvasRef={canvasRef} fileName={data.file.name} suffix="rounded" transparent />
        </>
      )}
    </div>
  );
}
