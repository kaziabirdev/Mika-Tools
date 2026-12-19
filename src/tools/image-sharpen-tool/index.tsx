import { useState } from 'react';
import { PixelTool, Slider, pixelsOf } from '../../components/imagetool';

export default function ImageSharpenTool() {
  const [amount, setAmount] = useState(80);
  return (
    <PixelTool suffix="sharpened" note="3×3 convolution sharpening (centre weight 1+4a, neighbours −a). Too much creates halos around edges; it cannot recover detail that was never captured."
      draw={(canvas, img) => {
        const { ctx, imageData } = pixelsOf(canvas, img);
        const { width: w, height: h } = canvas;
        const src = new Uint8ClampedArray(imageData.data);
        const d = imageData.data; const a = amount / 100;
        for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
          const i = (y * w + x) * 4;
          for (let c = 0; c < 3; c++) {
            d[i + c] = src[i + c] * (1 + 4 * a)
              - a * (src[i - 4 + c] + src[i + 4 + c] + src[i - w * 4 + c] + src[i + w * 4 + c]);
          }
        }
        ctx.putImageData(imageData, 0, 0);
      }}>
      <Slider id="sharpen-amount" label="Sharpen amount" value={amount} min={0} max={300} unit="%" onChange={setAmount} />
    </PixelTool>
  );
}
