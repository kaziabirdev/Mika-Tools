import { useState } from 'react';
import {
  AreaField, CanvasTool, ColorField, drawCover, fillGradient, FONT_STACKS, GradientPicker,
  GRADIENTS, ImageField, RangeField, roundRect, TextField, useBgImage, wrapLines, type Gradient,
} from '../../components/socialtool';
import { ModeTabs } from '../../components/calc';

type Template = 'center' | 'bottom' | 'badge';

export default function InstagramPostMaker() {
  const [headline, setHeadline] = useState('Your files never leave your device');
  const [caption, setCaption] = useState('Free browser tools · No uploads · No sign-up');
  const [handle, setHandle] = useState('@mika.tools');
  const [template, setTemplate] = useState<Template>('center');
  const [gradient, setGradient] = useState<Gradient>(GRADIENTS[5]);
  const [textColor, setTextColor] = useState('#ffffff');
  const [size, setSize] = useState(84);
  const [overlay, setOverlay] = useState(30);
  const bg = useBgImage();

  const draw = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    if (bg.img) drawCover(ctx, bg.img, w, h, overlay / 100);
    else fillGradient(ctx, w, h, gradient);
    ctx.fillStyle = textColor;
    ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 4;
    ctx.font = `800 ${size}px ${FONT_STACKS.sans}`;
    const lines = wrapLines(ctx, headline, w - 180).slice(0, 5);
    const blockH = lines.length * size * 1.18;
    if (template === 'center') {
      ctx.textAlign = 'center';
      lines.forEach((l, i) => ctx.fillText(l, w / 2, h / 2 - blockH / 2 + size + i * size * 1.18));
      ctx.font = `500 40px ${FONT_STACKS.sans}`;
      ctx.fillText(caption, w / 2, h / 2 + blockH / 2 + 80);
    } else if (template === 'bottom') {
      ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.fillRect(0, h - blockH - 260, w, blockH + 260);
      ctx.fillStyle = textColor; ctx.textAlign = 'left';
      lines.forEach((l, i) => ctx.fillText(l, 80, h - blockH - 160 + size + i * size * 1.18));
      ctx.font = `500 40px ${FONT_STACKS.sans}`;
      ctx.fillText(caption, 80, h - 90);
    } else {
      ctx.textAlign = 'left';
      lines.forEach((l, i) => ctx.fillText(l, 80, 200 + size + i * size * 1.18));
      ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
      ctx.font = `600 40px ${FONT_STACKS.sans}`;
      const tw = ctx.measureText(caption).width;
      roundRect(ctx, 80, h - 190, Math.min(tw + 64, w - 160), 84, 42);
      ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.fill();
      ctx.fillStyle = '#111827';
      ctx.fillText(caption, 112, h - 136);
    }
    ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    ctx.font = `600 38px ${FONT_STACKS.sans}`;
    ctx.fillStyle = textColor; ctx.textAlign = 'right';
    if (template !== 'bottom') ctx.fillText(handle, w - 64, h - 56);
    else ctx.fillText(handle, w - 64, 84);
  };

  return (
    <CanvasTool width={1080} height={1080} filename="instagram-post.png" draw={draw}
      deps={[headline, caption, handle, template, gradient, textColor, size, overlay, bg.img]}
      note="Exact Instagram square size 1080×1080."
      controls={<>
        <ModeTabs value={template} onChange={setTemplate} options={[
          { value: 'center', label: 'Centered' }, { value: 'bottom', label: 'Bottom bar' }, { value: 'badge', label: 'Badge' },
        ]} />
        <AreaField label="Headline" value={headline} onChange={setHeadline} rows={3} />
        <TextField label="Caption line" value={caption} onChange={setCaption} />
        <TextField label="Handle" value={handle} onChange={setHandle} />
        <GradientPicker value={gradient} onChange={setGradient} />
        <ImageField label="Background photo (optional)" name={bg.name} onFile={bg.load} onClear={bg.clear} />
        {bg.img && <RangeField label="Dark overlay" value={overlay} onChange={setOverlay} min={0} max={80} suffix="%" />}
        <RangeField label="Headline size" value={size} onChange={setSize} min={44} max={140} suffix="px" />
        <ColorField label="Text color" value={textColor} onChange={setTextColor} />
      </>} />
  );
}
