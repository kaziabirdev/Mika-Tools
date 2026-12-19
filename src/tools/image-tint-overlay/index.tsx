import { useState } from 'react';
import { PixelTool, Slider, hexRgb, pixelsOf } from '../../components/imagetool';
import { ColorField, Segmented } from '../../components/csstool';

export default function ImageTintOverlay() {
  const [mode, setMode] = useState<'tint' | 'duotone'>('tint');
  const [color, setColor] = useState('#7928ca');
  const [shadow, setShadow] = useState('#1a0533');
  const [highlight, setHighlight] = useState('#ffd6f2');
  const [strength, setStrength] = useState(60);
  return (
    <PixelTool suffix="tinted" note="Tint blends a colour over the photo; duotone maps shadows→highlights between two colours by luminance. Original colours are not recoverable from the download."
      draw={(canvas, img) => {
        const { ctx, imageData } = pixelsOf(canvas, img);
        const d = imageData.data; const k = strength / 100;
        const [tr, tg, tb] = hexRgb(color); const [sr, sg, sb] = hexRgb(shadow); const [hr, hg, hb] = hexRgb(highlight);
        for (let i = 0; i < d.length; i += 4) {
          const lum = (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255;
          let r: number, g: number, b: number;
          if (mode === 'tint') {
            // Colourise: keep luminance, take hue from tint colour, blend by strength.
            r = d[i] + (tr * (0.25 + lum) - d[i]) * k;
            g = d[i + 1] + (tg * (0.25 + lum) - d[i + 1]) * k;
            b = d[i + 2] + (tb * (0.25 + lum) - d[i + 2]) * k;
          } else {
            r = d[i] + (sr + (hr - sr) * lum - d[i]) * k;
            g = d[i + 1] + (sg + (hg - sg) * lum - d[i + 1]) * k;
            b = d[i + 2] + (sb + (hb - sb) * lum - d[i + 2]) * k;
          }
          d[i] = r; d[i + 1] = g; d[i + 2] = b;
        }
        ctx.putImageData(imageData, 0, 0);
      }}>
      <Segmented label="Mode" value={mode} onChange={setMode}
        options={[{ value: 'tint', label: 'Colour tint' }, { value: 'duotone', label: 'Duotone' }]} />
      <div className="grid gap-4 sm:grid-cols-3">
        {mode === 'tint'
          ? <ColorField label="Tint colour" value={color} onChange={setColor} />
          : <><ColorField label="Shadow colour" value={shadow} onChange={setShadow} />
              <ColorField label="Highlight colour" value={highlight} onChange={setHighlight} /></>}
      </div>
      <Slider id="tint-strength" label="Strength" value={strength} min={0} max={100} unit="%" onChange={setStrength} />
    </PixelTool>
  );
}
