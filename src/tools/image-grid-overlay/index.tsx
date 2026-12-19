import { useState } from 'react';
import { PixelTool, Slider, hexRgb } from '../../components/imagetool';
import { ColorField } from '../../components/csstool';

export default function ImageGridOverlay() {
  const [cols, setCols] = useState(3);
  const [rows, setRows] = useState(3);
  const [color, setColor] = useState('#ffffff');
  const [width, setWidth] = useState(3);
  const [opacity, setOpacity] = useState(90);
  const [diagonals, setDiagonals] = useState(false);
  return (
    <PixelTool suffix="grid" note="Rule-of-thirds (3×3) by default. The grid is burned into the downloaded image — use it for composition checks, drawing reference or social posts."
      draw={(canvas, img) => {
        canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(img, 0, 0);
        const [r, g, b] = hexRgb(color);
        ctx.strokeStyle = `rgba(${r},${g},${b},${opacity / 100})`;
        ctx.lineWidth = width;
        ctx.beginPath();
        for (let i = 1; i < cols; i++) { const x = (canvas.width / cols) * i; ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); }
        for (let i = 1; i < rows; i++) { const y = (canvas.height / rows) * i; ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); }
        if (diagonals) {
          ctx.moveTo(0, 0); ctx.lineTo(canvas.width, canvas.height);
          ctx.moveTo(canvas.width, 0); ctx.lineTo(0, canvas.height);
        }
        ctx.stroke();
      }}>
      <div className="flex flex-wrap gap-4">
        <Slider id="grid-cols" label="Columns" value={cols} min={2} max={12} onChange={setCols} />
        <Slider id="grid-rows" label="Rows" value={rows} min={2} max={12} onChange={setRows} />
        <Slider id="grid-width" label="Line width" value={width} min={1} max={12} unit="px" onChange={setWidth} />
        <Slider id="grid-opacity" label="Line opacity" value={opacity} min={10} max={100} unit="%" onChange={setOpacity} />
      </div>
      <div className="grid gap-4 sm:grid-cols-3"><ColorField label="Line colour" value={color} onChange={setColor} /></div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={diagonals} onChange={(e) => setDiagonals(e.target.checked)} />
        Add diagonals
      </label>
    </PixelTool>
  );
}
