import { useState } from 'react';
import {
  AreaField, CanvasTool, ColorField, drawCover, fillGradient, FONT_STACKS, GradientPicker,
  GRADIENTS, ImageField, RangeField, roundRect, TextField, useBgImage, wrapLines, type Gradient,
} from '../../components/socialtool';

export default function OgImageGenerator() {
  const [title, setTitle] = useState('Mika Tools — Free Browser Tools');
  const [subtitle, setSubtitle] = useState('Private by design. Your files never leave your device.');
  const [site, setSite] = useState('kaziabirdev.github.io/Mika-Tools');
  const [logo, setLogo] = useState('M');
  const [gradient, setGradient] = useState<Gradient>(GRADIENTS[0]);
  const [textColor, setTextColor] = useState('#ffffff');
  const [overlay, setOverlay] = useState(40);
  const bg = useBgImage();

  const draw = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    if (bg.img) drawCover(ctx, bg.img, w, h, overlay / 100);
    else fillGradient(ctx, w, h, gradient);
    const x = 80;
    // logo badge
    roundRect(ctx, x, 72, 96, 96, 24);
    ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = textColor; ctx.textAlign = 'center';
    ctx.font = `900 58px ${FONT_STACKS.sans}`;
    ctx.fillText((logo.trim() || 'M').slice(0, 2).toUpperCase(), x + 48, 140);
    ctx.textAlign = 'left';
    ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 4;
    ctx.font = `800 76px ${FONT_STACKS.sans}`;
    const lines = wrapLines(ctx, title, w - 160).slice(0, 3);
    lines.forEach((l, i) => ctx.fillText(l, x, 300 + i * 94));
    ctx.font = `500 40px ${FONT_STACKS.sans}`;
    ctx.globalAlpha = 0.92;
    wrapLines(ctx, subtitle, w - 160).slice(0, 2)
      .forEach((l, i) => ctx.fillText(l, x, 300 + lines.length * 94 + 26 + i * 54));
    ctx.globalAlpha = 1; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    ctx.font = `600 34px ${FONT_STACKS.mono}`;
    ctx.fillText(site, x, h - 56);
  };

  return (
    <CanvasTool width={1200} height={630} filename="og-image.png" draw={draw}
      deps={[title, subtitle, site, logo, gradient, textColor, overlay, bg.img]}
      note="1200×630 — the standard og:image / Twitter card size."
      controls={<>
        <AreaField label="Title" value={title} onChange={setTitle} rows={2} />
        <TextField label="Subtitle" value={subtitle} onChange={setSubtitle} />
        <div className="grid grid-cols-[1fr_auto] gap-3">
          <TextField label="Site / domain" value={site} onChange={setSite} />
          <TextField label="Logo text" value={logo} onChange={setLogo} />
        </div>
        <GradientPicker value={gradient} onChange={setGradient} />
        <ImageField label="Background image (optional)" name={bg.name} onFile={bg.load} onClear={bg.clear} />
        {bg.img && <RangeField label="Dark overlay" value={overlay} onChange={setOverlay} min={0} max={80} suffix="%" />}
        <ColorField label="Text color" value={textColor} onChange={setTextColor} />
      </>} />
  );
}
