import { useState } from 'react';
import { Chips } from '../../components/texttool';
import {
  CanvasTool, GradientPicker, GRADIENTS, TextField, fillGradient, wrapLines, FONT_STACKS,
  useBgImage, ImageField, drawCover, type Gradient,
} from '../../components/socialtool';

export default function AlbumCoverMaker() {
  const [title, setTitle] = useState('Midnight City Lights');
  const [artist, setArtist] = useState('The Mika Band');
  const [style, setStyle] = useState('bold');
  const [grad, setGrad] = useState<Gradient>(GRADIENTS[0]);
  const bg = useBgImage();

  const draw = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    if (bg.img) drawCover(ctx, bg.img, w, h, 0.35);
    else fillGradient(ctx, w, h, grad);
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    if (style === 'circles') {
      for (const [x, y, r] of [[820, 180, 260], [150, 850, 200], [880, 880, 120]] as const) {
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      }
    } else if (style === 'vinyl') {
      ctx.fillStyle = 'rgba(0,0,0,0.85)';
      ctx.beginPath(); ctx.arc(w / 2, 400, 250, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 3;
      for (const r of [220, 190, 160]) { ctx.beginPath(); ctx.arc(w / 2, 400, r, 0, Math.PI * 2); ctx.stroke(); }
      ctx.fillStyle = grad.from;
      ctx.beginPath(); ctx.arc(w / 2, 400, 78, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(w / 2, 400, 14, 0, Math.PI * 2); ctx.fill();
    } else if (style === 'stripes') {
      ctx.save(); ctx.translate(w / 2, h / 2); ctx.rotate(-0.5);
      for (let x = -w; x < w; x += 90) ctx.fillRect(x, -h, 42, h * 2);
      ctx.restore();
    }
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 4;
    const titleY = style === 'vinyl' ? 790 : 430;
    ctx.font = `800 92px ${FONT_STACKS.display}`;
    const lines = wrapLines(ctx, title || 'Album Title', w - 160).slice(0, 3);
    lines.forEach((line, i) => ctx.fillText(line, w / 2, titleY + i * 104));
    ctx.font = `600 44px ${FONT_STACKS.sans}`;
    ctx.fillText((artist || 'Artist Name').toUpperCase(), w / 2, titleY + lines.length * 104 + 56);
    ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  };

  return (
    <CanvasTool width={1000} height={1000} filename="album-cover.png" draw={draw}
      deps={[title, artist, style, grad, bg.img]}
      note="Square 1000×1000 PNG — streaming platforms usually want at least 3000×3000 for release; this size suits demos and social posts."
      controls={<>
        <TextField label="Album title" value={title} onChange={setTitle} />
        <TextField label="Artist name" value={artist} onChange={setArtist} />
        <Chips label="Art style" value={style} onChange={setStyle} options={[
          { id: 'bold', label: 'Bold type' }, { id: 'vinyl', label: 'Vinyl record' },
          { id: 'circles', label: 'Circles' }, { id: 'stripes', label: 'Stripes' }]} />
        <GradientPicker value={grad} onChange={setGrad} />
        <ImageField label="Or use a photo background" name={bg.name} onFile={bg.load} onClear={bg.clear} />
      </>} />
  );
}
