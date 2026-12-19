import { useState } from 'react';
import { PixelTool, Slider, pixelsOf } from '../../components/imagetool';

export default function ImageThresholdConverter() {
  const [level, setLevel] = useState(128);
  const [invert, setInvert] = useState(false);
  return (
    <PixelTool suffix="threshold" note="Pure black & white: pixels brighter than the level become white, the rest black. Good for scans, signatures and stencil/line-art prep."
      draw={(canvas, img) => {
        const { ctx, imageData } = pixelsOf(canvas, img);
        const d = imageData.data;
        for (let i = 0; i < d.length; i += 4) {
          const lum = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
          let v = lum >= level ? 255 : 0;
          if (invert) v = 255 - v;
          d[i] = d[i + 1] = d[i + 2] = v;
        }
        ctx.putImageData(imageData, 0, 0);
      }}>
      <Slider id="thresh-level" label="Threshold level" value={level} min={0} max={255} onChange={setLevel} />
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={invert} onChange={(e) => setInvert(e.target.checked)} />
        Invert (white on black)
      </label>
    </PixelTool>
  );
}
