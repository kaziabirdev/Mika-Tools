import { useState } from 'react';
import { PixelTool, Slider, pixelsOf } from '../../components/imagetool';
import { Segmented } from '../../components/csstool';

export default function ImageNoiseAdder() {
  const [amount, setAmount] = useState(35);
  const [kind, setKind] = useState<'mono' | 'color'>('mono');
  const [seed, setSeed] = useState(7);
  return (
    <PixelTool suffix="grain" note="Deterministic film grain: the same seed always gives the same pattern, so downloads match the preview exactly. Amount is the ± brightness swing per pixel."
      draw={(canvas, img) => {
        const { ctx, imageData } = pixelsOf(canvas, img);
        const d = imageData.data;
        let s = seed * 2654435761 >>> 0;
        const rnd = () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
        for (let i = 0; i < d.length; i += 4) {
          if (kind === 'mono') {
            const n = (rnd() * 2 - 1) * amount;
            d[i] += n; d[i + 1] += n; d[i + 2] += n;
          } else {
            d[i] += (rnd() * 2 - 1) * amount;
            d[i + 1] += (rnd() * 2 - 1) * amount;
            d[i + 2] += (rnd() * 2 - 1) * amount;
          }
        }
        ctx.putImageData(imageData, 0, 0);
      }}>
      <Segmented label="Grain type" value={kind} onChange={setKind}
        options={[{ value: 'mono', label: 'Monochrome (film)' }, { value: 'color', label: 'Colour noise' }]} />
      <Slider id="noise-amount" label="Amount" value={amount} min={0} max={120} onChange={setAmount} />
      <button type="button" className="btn-secondary" onClick={() => setSeed((v) => v + 1)}>
        New grain pattern (seed {seed})
      </button>
    </PixelTool>
  );
}
