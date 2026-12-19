import { useState } from 'react';
import {
  CanvasTool, ColorField, drawCover, fillGradient, FONT_STACKS, GradientPicker, GRADIENTS,
  ImageField, RangeField, TextField, useBgImage, wrapLines, type Gradient,
} from '../../components/socialtool';

export default function LinkedinBannerMaker() {
  const [name, setName] = useState('Kazi Abir');
  const [headline, setHeadline] = useState('Building offline, CPU-first AI software');
  const [sub, setSub] = useState('Creator of Mika AI · LipiVoice Pro · Mika Tools');
  const [gradient, setGradient] = useState<Gradient>(GRADIENTS[4]);
  const [textColor, setTextColor] = useState('#ffffff');
  const [overlay, setOverlay] = useState(40);
  const bg = useBgImage();

  const draw = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    if (bg.img) drawCover(ctx, bg.img, w, h, overlay / 100);
    else fillGradient(ctx, w, h, gradient);
    // Text sits right of center: LinkedIn profile photo covers bottom-left.
    const x = w * 0.34;
    ctx.fillStyle = textColor; ctx.textAlign = 'left';
    ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 3;
    ctx.font = `800 84px ${FONT_STACKS.sans}`;
    ctx.fillText(name, x, 150);
    ctx.font = `600 48px ${FONT_STACKS.sans}`;
    wrapLines(ctx, headline, w - x - 90).slice(0, 2).forEach((l, i) => ctx.fillText(l, x, 228 + i * 60));
    ctx.font = `500 38px ${FONT_STACKS.sans}`;
    ctx.globalAlpha = 0.88;
    ctx.fillText(sub, x, h - 52);
    ctx.globalAlpha = 1;
  };

  return (
    <CanvasTool width={1584} height={396} filename="linkedin-banner.png" draw={draw}
      deps={[name, headline, sub, gradient, textColor, overlay, bg.img]}
      note="1584×396. Text is placed right of your profile photo area."
      controls={<>
        <TextField label="Name" value={name} onChange={setName} />
        <TextField label="Headline" value={headline} onChange={setHeadline} />
        <TextField label="Sub-line" value={sub} onChange={setSub} />
        <GradientPicker value={gradient} onChange={setGradient} />
        <ImageField label="Background image (optional)" name={bg.name} onFile={bg.load} onClear={bg.clear} />
        {bg.img && <RangeField label="Dark overlay" value={overlay} onChange={setOverlay} min={0} max={80} suffix="%" />}
        <ColorField label="Text color" value={textColor} onChange={setTextColor} />
      </>} />
  );
}
