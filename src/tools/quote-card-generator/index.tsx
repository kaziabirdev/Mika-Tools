import { useState } from 'react';
import {
  AreaField, CanvasTool, ColorField, drawCover, fillGradient, FONT_STACKS, GradientPicker,
  GRADIENTS, ImageField, RangeField, TextField, useBgImage, wrapLines, type FontKey, type Gradient,
} from '../../components/socialtool';
import { SelectField } from '../../components/calc';

export default function QuoteCardGenerator() {
  const [quote, setQuote] = useState('The best way to predict the future is to invent it.');
  const [author, setAuthor] = useState('Alan Kay');
  const [font, setFont] = useState<FontKey>('serif');
  const [gradient, setGradient] = useState<Gradient>(GRADIENTS[4]);
  const [textColor, setTextColor] = useState('#ffffff');
  const [size, setSize] = useState(72);
  const [overlay, setOverlay] = useState(45);
  const bg = useBgImage();

  const draw = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    if (bg.img) drawCover(ctx, bg.img, w, h, overlay / 100);
    else fillGradient(ctx, w, h, gradient);
    ctx.fillStyle = textColor; ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 4;
    ctx.font = `400 180px ${FONT_STACKS.serif}`;
    ctx.fillText('“', w / 2, 260);
    ctx.font = `${font === 'serif' ? 'italic ' : ''}600 ${size}px ${FONT_STACKS[font]}`;
    const lines = wrapLines(ctx, quote, w - 220).slice(0, 6);
    const startY = h / 2 - (lines.length * size * 1.3) / 2 + size;
    lines.forEach((l, i) => ctx.fillText(l, w / 2, startY + i * size * 1.3));
    const authorY = startY + lines.length * size * 1.3 + 70;
    ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    ctx.fillRect(w / 2 - 60, authorY - 52, 120, 5);
    ctx.font = `600 42px ${FONT_STACKS.sans}`;
    ctx.fillText(author ? `— ${author}` : '', w / 2, authorY + 30);
  };

  return (
    <CanvasTool width={1080} height={1080} filename="quote-card.png" draw={draw}
      deps={[quote, author, font, gradient, textColor, size, overlay, bg.img]}
      note="1080×1080 — fits Instagram, X and Facebook."
      controls={<>
        <AreaField label="Quote" value={quote} onChange={setQuote} rows={4} />
        <TextField label="Author" value={author} onChange={setAuthor} />
        <SelectField label="Font" value={font} onChange={setFont} options={[
          { value: 'serif', label: 'Serif (classic)' }, { value: 'sans', label: 'Sans (modern)' },
          { value: 'display', label: 'Display (bold)' }, { value: 'mono', label: 'Monospace' },
        ]} />
        <GradientPicker value={gradient} onChange={setGradient} />
        <ImageField label="Background photo (optional)" name={bg.name} onFile={bg.load} onClear={bg.clear} />
        {bg.img && <RangeField label="Dark overlay" value={overlay} onChange={setOverlay} min={0} max={85} suffix="%" />}
        <RangeField label="Quote size" value={size} onChange={setSize} min={40} max={120} suffix="px" />
        <ColorField label="Text color" value={textColor} onChange={setTextColor} />
      </>} />
  );
}
