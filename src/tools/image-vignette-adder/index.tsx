import { useState } from 'react';
import { PixelTool, Slider, hexRgb } from '../../components/imagetool';
import { ColorField } from '../../components/csstool';

export default function ImageVignetteAdder() {
  const [strength, setStrength] = useState(85);
  const [size, setSize] = useState(45);
  const [color, setColor] = useState('#000000');
  return (
    <PixelTool suffix="vignette" note="A radial gradient darkens (or lightens, with a pale colour) the edges and corners, drawing the eye to the centre."
      draw={(canvas, img) => {
        canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(img, 0, 0);
        const [r, g, b] = hexRgb(color);
        const cx = canvas.width / 2, cy = canvas.height / 2;
        const inner = Math.min(canvas.width, canvas.height) * (size / 100) * 0.5;
        const outer = Math.hypot(cx, cy);
        const grad = ctx.createRadialGradient(cx, cy, inner, cx, cy, outer);
        grad.addColorStop(0, `rgba(${r},${g},${b},0)`);
        grad.addColorStop(1, `rgba(${r},${g},${b},${strength / 100})`);
        ctx.fillStyle = grad; ctx.fillRect(0, 0, canvas.width, canvas.height);
      }}>
      <div className="grid gap-4 sm:grid-cols-3">
        <ColorField label="Vignette colour" value={color} onChange={setColor} />
      </div>
      <div className="flex flex-wrap gap-4">
        <Slider id="vig-strength" label="Strength" value={strength} min={0} max={100} unit="%" onChange={setStrength} />
        <Slider id="vig-size" label="Clear centre size" value={size} min={0} max={100} unit="%" onChange={setSize} />
      </div>
    </PixelTool>
  );
}
