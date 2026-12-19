import { useState } from 'react';
import { PixelTool, Slider, pixelsOf } from '../../components/imagetool';
import { Segmented } from '../../components/csstool';

export default function ImageEdgeDetector() {
  const [sensitivity, setSensitivity] = useState(160);
  const [style, setStyle] = useState<'white' | 'black'>('white');
  return (
    <PixelTool suffix="edges" note="Sobel gradient magnitude on luminance. Higher sensitivity brightens weaker edges; flat areas stay blank."
      draw={(canvas, img) => {
        const { ctx, imageData } = pixelsOf(canvas, img);
        const { width: w, height: h } = canvas;
        const src = imageData.data;
        const gray = new Float32Array(w * h);
        for (let p = 0; p < w * h; p++)
          gray[p] = 0.2126 * src[p * 4] + 0.7152 * src[p * 4 + 1] + 0.0722 * src[p * 4 + 2];
        const d = imageData.data; const k = sensitivity / 100;
        for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
          const i = y * w + x;
          const gx = -gray[i - w - 1] - 2 * gray[i - 1] - gray[i + w - 1]
                     + gray[i - w + 1] + 2 * gray[i + 1] + gray[i + w + 1];
          const gy = -gray[i - w - 1] - 2 * gray[i - w] - gray[i - w + 1]
                     + gray[i + w - 1] + 2 * gray[i + w] + gray[i + w + 1];
          let mag = Math.min(255, Math.hypot(gx, gy) * k);
          if (style === 'black') mag = 255 - mag;
          const o = i * 4;
          d[o] = d[o + 1] = d[o + 2] = mag; d[o + 3] = 255;
        }
        // Border pixels: set to background
        ctx.putImageData(imageData, 0, 0);
      }}>
      <Segmented label="Style" value={style} onChange={setStyle}
        options={[{ value: 'white', label: 'White edges on black' }, { value: 'black', label: 'Black edges on white' }]} />
      <Slider id="edge-sens" label="Sensitivity" value={sensitivity} min={20} max={400} unit="%" onChange={setSensitivity} />
    </PixelTool>
  );
}
