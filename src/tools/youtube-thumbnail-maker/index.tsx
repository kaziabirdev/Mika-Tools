import { useState } from 'react';
import {
  AreaField, CanvasTool, ColorField, drawCover, fillGradient, FONT_STACKS, GradientPicker,
  GRADIENTS, ImageField, RangeField, TextField, useBgImage, wrapLines, type Gradient,
} from '../../components/socialtool';

export default function YoutubeThumbnailMaker() {
  const [title, setTitle] = useState('I BUILT 600 FREE TOOLS!');
  const [subtitle, setSubtitle] = useState('100% in your browser — no uploads');
  const [channel, setChannel] = useState('Mika Tools');
  const [gradient, setGradient] = useState<Gradient>(GRADIENTS[0]);
  const [textColor, setTextColor] = useState('#ffffff');
  const [size, setSize] = useState(120);
  const [overlay, setOverlay] = useState(35);
  const bg = useBgImage();

  const draw = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    if (bg.img) drawCover(ctx, bg.img, w, h, overlay / 100);
    else fillGradient(ctx, w, h, gradient);
    // accent bar
    ctx.fillStyle = '#ff0000';
    ctx.fillRect(64, 84, 120, 16);
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = textColor;
    ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
    ctx.font = `900 ${size}px ${FONT_STACKS.display}`;
    const lines = wrapLines(ctx, title.toUpperCase(), w - 160).slice(0, 3);
    lines.forEach((l, i) => ctx.fillText(l, 64, 84 + 60 + size + i * size * 1.08));
    const subY = 84 + 60 + size + lines.length * size * 1.08 + 30;
    ctx.font = `600 44px ${FONT_STACKS.sans}`;
    wrapLines(ctx, subtitle, w - 160).slice(0, 2).forEach((l, i) => ctx.fillText(l, 64, subY + i * 56));
    ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    // channel pill
    ctx.font = `700 36px ${FONT_STACKS.sans}`;
    const tw = ctx.measureText(channel).width;
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.beginPath(); ctx.roundRect(64, h - 108, tw + 56, 64, 32); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillText(channel, 92, h - 64);
    // play badge
    ctx.beginPath(); ctx.arc(w - 130, h - 130, 62, 0, Math.PI * 2);
    ctx.fillStyle = '#ff0000'; ctx.fill();
    ctx.beginPath();
    ctx.moveTo(w - 148, h - 162); ctx.lineTo(w - 148, h - 98); ctx.lineTo(w - 96, h - 130);
    ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill();
  };

  return (
    <CanvasTool width={1280} height={720} filename="youtube-thumbnail.png" draw={draw}
      deps={[title, subtitle, channel, gradient, textColor, size, overlay, bg.img]}
      note="Exact YouTube size 1280×720 (16:9)."
      controls={<>
        <AreaField label="Title" value={title} onChange={setTitle} rows={2} />
        <TextField label="Subtitle" value={subtitle} onChange={setSubtitle} />
        <TextField label="Channel name" value={channel} onChange={setChannel} />
        <GradientPicker value={gradient} onChange={setGradient} />
        <ImageField label="Background image (optional)" name={bg.name} onFile={bg.load} onClear={bg.clear} />
        {bg.img && <RangeField label="Dark overlay" value={overlay} onChange={setOverlay} min={0} max={80} suffix="%" />}
        <RangeField label="Title size" value={size} onChange={setSize} min={60} max={180} suffix="px" />
        <ColorField label="Text color" value={textColor} onChange={setTextColor} />
      </>} />
  );
}
