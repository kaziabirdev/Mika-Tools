import { useEffect, useRef, useState } from 'react';
import { CanvasPreview, ImageUpload, Slider, useLoadedImage } from '../../components/imagetool';

type Frame = 'browser' | 'phone' | 'laptop' | 'plain';

export default function ScreenshotFrameGenerator() {
  const { data, error, load, loadSample } = useLoadedImage();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [frame, setFrame] = useState<Frame>('browser');
  const [url, setUrl] = useState('mika-tools.example.com');
  const [pad, setPad] = useState(48);
  const [bg1, setBg1] = useState('#ff0080');
  const [bg2, setBg2] = useState('#7928ca');
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!data || !canvas) return;
    const barH = frame === 'browser' ? Math.max(36, data.width * 0.045) : 0;
    const bezel = frame === 'phone' ? Math.max(14, data.width * 0.03)
      : frame === 'laptop' ? Math.max(16, data.width * 0.025) : 0;
    const baseH = frame === 'laptop' ? Math.max(18, data.width * 0.03) : 0;
    const innerW = data.width, innerH = data.height + barH;
    const w = innerW + bezel * 2 + pad * 2;
    const h = innerH + bezel * 2 + baseH + pad * 2;
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext('2d')!;
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, bg1); g.addColorStop(1, bg2);
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);

    const fx = pad, fy = pad;
    const frameColor = dark ? '#1f2937' : '#f3f4f6';
    const radius = frame === 'phone' ? bezel * 2.2 : Math.max(10, data.width * 0.015);
    // shadow
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.35)';
    ctx.shadowBlur = Math.max(16, pad * 0.7);
    ctx.shadowOffsetY = Math.max(8, pad * 0.3);
    ctx.beginPath();
    ctx.roundRect(fx, fy, innerW + bezel * 2, innerH + bezel * 2, radius);
    ctx.fillStyle = frame === 'plain' ? '#ffffff' : frameColor;
    ctx.fill();
    ctx.restore();

    // clip inner area
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(fx + bezel, fy + bezel, innerW, innerH, Math.max(4, radius - bezel / 2));
    ctx.clip();
    if (frame === 'browser') {
      ctx.fillStyle = dark ? '#111827' : '#e5e7eb';
      ctx.fillRect(fx, fy, innerW, barH);
      const dotR = barH * 0.16;
      ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => {
        ctx.beginPath();
        ctx.arc(fx + barH * 0.55 + i * dotR * 2.8, fy + barH / 2, dotR, 0, Math.PI * 2);
        ctx.fillStyle = c; ctx.fill();
      });
      const pillX = fx + barH * 2.1, pillW = innerW - barH * 2.6;
      ctx.beginPath();
      ctx.roundRect(pillX, fy + barH * 0.2, pillW, barH * 0.6, barH * 0.3);
      ctx.fillStyle = dark ? '#1f2937' : '#ffffff';
      ctx.fill();
      ctx.fillStyle = dark ? '#d1d5db' : '#374151';
      ctx.font = `${Math.round(barH * 0.34)}px system-ui, sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(url.trim() || 'example.com', pillX + pillW / 2, fy + barH / 2 + 1, pillW * 0.92);
    }
    ctx.drawImage(data.img, fx + bezel, fy + bezel + barH);
    ctx.restore();

    if (frame === 'phone') {
      // notch pill
      const nw = innerW * 0.32, nh = Math.max(14, bezel * 0.9);
      ctx.beginPath();
      ctx.roundRect(fx + bezel + (innerW - nw) / 2, fy + bezel + nh * 0.35, nw, nh, nh / 2);
      ctx.fillStyle = '#111827'; ctx.fill();
    }
    if (frame === 'laptop') {
      const bw = (innerW + bezel * 2) * 1.08;
      ctx.beginPath();
      ctx.roundRect(fx + (innerW + bezel * 2 - bw) / 2, fy + innerH + bezel * 2, bw, baseH, baseH / 2);
      ctx.fillStyle = dark ? '#374151' : '#d1d5db';
      ctx.fill();
    }
  }, [data, frame, url, pad, bg1, bg2, dark]);

  return (
    <div className="space-y-5">
      <ImageUpload data={data} error={error} load={load} loadSample={loadSample}
        hint="Drop a screenshot to frame it for presentations and social posts." />
      {data && (
        <>
          <div className="panel space-y-4">
            <div>
              <span className="label">Frame</span>
              <div className="flex flex-wrap gap-2">
                {(['browser', 'phone', 'laptop', 'plain'] as Frame[]).map((f) => (
                  <button key={f} type="button" aria-pressed={frame === f}
                    className={`chip capitalize ${frame === f ? 'chip-active' : ''}`} onClick={() => setFrame(f)}>{f}</button>
                ))}
              </div>
            </div>
            {frame === 'browser' && (
              <div>
                <label className="label" htmlFor="sf-url">Address bar text</label>
                <input id="sf-url" className="input" value={url} maxLength={80} onChange={(e) => setUrl(e.target.value)} />
              </div>
            )}
            <div className="flex flex-wrap items-end gap-4">
              <Slider id="sf-pad" label="Background padding" value={pad} min={0} max={160} unit="px" onChange={setPad} />
              <div>
                <label className="label" htmlFor="sf-bg1">Backdrop start</label>
                <input id="sf-bg1" type="color" value={bg1} onChange={(e) => setBg1(e.target.value)} />
              </div>
              <div>
                <label className="label" htmlFor="sf-bg2">Backdrop end</label>
                <input id="sf-bg2" type="color" value={bg2} onChange={(e) => setBg2(e.target.value)} />
              </div>
              {frame !== 'plain' && (
                <label className="flex cursor-pointer items-center gap-2 pb-2 text-sm font-medium">
                  <input type="checkbox" checked={dark} onChange={(e) => setDark(e.target.checked)} className="h-4 w-4 accent-violet-600" />
                  Dark frame
                </label>
              )}
            </div>
          </div>
          <CanvasPreview canvasRef={canvasRef} fileName={data.file.name} suffix={`${frame}-frame`} />
        </>
      )}
    </div>
  );
}
