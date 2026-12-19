import { useState } from 'react';
import {
  AreaField, CanvasTool, ColorField, drawCover, fillGradient, FONT_STACKS, GradientPicker,
  GRADIENTS, ImageField, RangeField, TextField, useBgImage, wrapLines, type Gradient,
} from '../../components/socialtool';

export default function FacebookCoverMaker() {
  const [title, setTitle] = useState('Mika Tools');
  const [subtitle, setSubtitle] = useState('Free private browser tools — no uploads, no sign-up');
  const [gradient, setGradient] = useState<Gradient>(GRADIENTS[1]);
  const [textColor, setTextColor] = useState('#ffffff');
  const [size, setSize] = useState(150);
  const [overlay, setOverlay] = useState(35);
  const bg = useBgImage();

  const draw = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    if (bg.img) drawCover(ctx, bg.img, w, h, overlay / 100);
    else fillGradient(ctx, w, h, gradient);
    ctx.fillStyle = textColor; ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 6;
    ctx.font = `900 ${size}px ${FONT_STACKS.sans}`;
    const lines = wrapLines(ctx, title, w - 320).slice(0, 2);
    const startY = h / 2 - (lines.length * size * 1.12) / 2 + size * 0.85;
    lines.forEach((l, i) => ctx.fillText(l, w / 2, startY + i * size * 1.12));
    ctx.font = `500 52px ${FONT_STACKS.sans}`;
    wrapLines(ctx, subtitle, w - 420).slice(0, 2)
      .forEach((l, i) => ctx.fillText(l, w / 2, startY + lines.length * size * 1.12 + 70 + i * 66));
  };

  return (
    <CanvasTool width={1640} height={924} filename="facebook-cover.png" draw={draw}
      deps={[title, subtitle, gradient, textColor, size, overlay, bg.img]}
      note="1640×924 (2× the 820×462 display size) for a sharp cover."
      controls={<>
        <AreaField label="Title" value={title} onChange={setTitle} rows={2} />
        <TextField label="Subtitle" value={subtitle} onChange={setSubtitle} />
        <GradientPicker value={gradient} onChange={setGradient} />
        <ImageField label="Background image (optional)" name={bg.name} onFile={bg.load} onClear={bg.clear} />
        {bg.img && <RangeField label="Dark overlay" value={overlay} onChange={setOverlay} min={0} max={80} suffix="%" />}
        <RangeField label="Title size" value={size} onChange={setSize} min={70} max={240} suffix="px" />
        <ColorField label="Text color" value={textColor} onChange={setTextColor} />
      </>} />
  );
}
