import { useState } from 'react';
import { PixelTool, pixelsOf } from '../../components/imagetool';

export default function ImageColorInverter() {
  const [ch, setCh] = useState({ r: true, g: true, b: true, a: false });
  const toggle = (k: keyof typeof ch) => setCh((v) => ({ ...v, [k]: !v[k] }));
  return (
    <PixelTool suffix="inverted" note="Each selected channel becomes 255 − value. Inverting all three colours gives a photographic negative; inverting alpha flips transparent ↔ opaque."
      draw={(canvas, img) => {
        const { ctx, imageData } = pixelsOf(canvas, img);
        const d = imageData.data;
        for (let i = 0; i < d.length; i += 4) {
          if (ch.r) d[i] = 255 - d[i];
          if (ch.g) d[i + 1] = 255 - d[i + 1];
          if (ch.b) d[i + 2] = 255 - d[i + 2];
          if (ch.a) d[i + 3] = 255 - d[i + 3];
        }
        ctx.putImageData(imageData, 0, 0);
      }}>
      <span className="label">Channels to invert</span>
      <div className="flex flex-wrap gap-2">
        {([['r', 'Red'], ['g', 'Green'], ['b', 'Blue'], ['a', 'Alpha (transparency)']] as const).map(([k, label]) => (
          <button key={k} type="button" aria-pressed={ch[k]} onClick={() => toggle(k)}
            className={`chip ${ch[k] ? 'chip-active' : ''}`}>{label}</button>
        ))}
      </div>
      {!ch.r && !ch.g && !ch.b && !ch.a && <p className="text-sm opacity-60">No channel selected — the image is unchanged.</p>}
    </PixelTool>
  );
}
