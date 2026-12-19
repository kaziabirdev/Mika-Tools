import { useState } from 'react';
import { AreaField, CanvasTool, FONT_STACKS, roundRect, TextField, wrapLines } from '../../components/socialtool';
import { ModeTabs } from '../../components/calc';

const fmtCount = (s: string) => {
  const n = Number(s.replace(/[^0-9.]/g, ''));
  if (!Number.isFinite(n) || s.trim() === '') return s;
  if (n >= 1e6) return `${(n / 1e6).toFixed(1).replace(/\.0$/, '')}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(1).replace(/\.0$/, '')}K`;
  return String(Math.round(n));
};

export default function TweetCardGenerator() {
  const [name, setName] = useState('Kazi Abir');
  const [handle, setHandle] = useState('kaziabirdev');
  const [text, setText] = useState('Building free, private tools that run 100% in your browser. No uploads, no sign-up — your files never leave your device. 🚀');
  const [likes, setLikes] = useState('1284');
  const [reposts, setReposts] = useState('342');
  const [replies, setReplies] = useState('96');
  const [time, setTime] = useState('10:24 AM · Dec 19, 2026');
  const [mode, setMode] = useState<'light' | 'dark'>('dark');
  const [verified, setVerified] = useState(true);

  const draw = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    const dark = mode === 'dark';
    const bg = dark ? '#000000' : '#ffffff';
    const fg = dark ? '#e7e9ea' : '#0f1419';
    const sub = dark ? '#71767b' : '#536471';
    const line = dark ? '#2f3336' : '#eff3f4';
    ctx.fillStyle = dark ? '#15202b' : '#e8f5fe';
    ctx.fillRect(0, 0, w, h);
    const pad = 70, cardX = pad, cardY = 60, cardW = w - pad * 2, cardH = h - 120;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.25)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 12;
    roundRect(ctx, cardX, cardY, cardW, cardH, 36);
    ctx.fillStyle = bg; ctx.fill();
    ctx.restore();
    const x = cardX + 56;
    // avatar
    const grad = ctx.createLinearGradient(x, cardY + 48, x + 96, cardY + 144);
    grad.addColorStop(0, '#ff0080'); grad.addColorStop(1, '#7928ca');
    ctx.beginPath(); ctx.arc(x + 48, cardY + 96, 48, 0, Math.PI * 2);
    ctx.fillStyle = grad; ctx.fill();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `700 44px ${FONT_STACKS.sans}`;
    ctx.fillText((name.trim().charAt(0) || '?').toUpperCase(), x + 48, cardY + 98);
    // name / handle
    ctx.textAlign = 'left';
    ctx.fillStyle = fg; ctx.font = `700 40px ${FONT_STACKS.sans}`;
    ctx.fillText(name || 'Your Name', x + 124, cardY + 78);
    if (verified) {
      const nw = ctx.measureText(name || 'Your Name').width;
      ctx.beginPath(); ctx.arc(x + 124 + nw + 30, cardY + 78, 17, 0, Math.PI * 2);
      ctx.fillStyle = '#1d9bf0'; ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(x + 124 + nw + 22, cardY + 78); ctx.lineTo(x + 124 + nw + 28, cardY + 84); ctx.lineTo(x + 124 + nw + 39, cardY + 70);
      ctx.stroke();
    }
    ctx.fillStyle = sub; ctx.font = `400 34px ${FONT_STACKS.sans}`;
    ctx.fillText(`@${handle.replace(/^@/, '') || 'handle'}`, x + 124, cardY + 124);
    // body text
    ctx.fillStyle = fg; ctx.font = `400 46px ${FONT_STACKS.sans}`;
    const lines = wrapLines(ctx, text, cardW - 112).slice(0, 5);
    lines.forEach((l, i) => ctx.fillText(l, x, cardY + 216 + i * 62));
    const timeY = cardY + cardH - 150;
    ctx.fillStyle = sub; ctx.font = `400 32px ${FONT_STACKS.sans}`;
    ctx.fillText(time, x, timeY);
    ctx.strokeStyle = line; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, timeY + 44); ctx.lineTo(cardX + cardW - 56, timeY + 44); ctx.stroke();
    // stats row
    ctx.font = `400 34px ${FONT_STACKS.sans}`;
    const stats: [string, string][] = [['💬', fmtCount(replies)], ['🔁', fmtCount(reposts)], ['❤️', fmtCount(likes)], ['📊', fmtCount(String(Number(likes.replace(/[^0-9]/g, '')) * 18 || ''))]];
    stats.forEach(([icon, val], i) => {
      const sx = x + i * ((cardW - 112) / 4);
      ctx.fillStyle = fg; ctx.fillText(`${icon} ${val}`, sx, timeY + 104);
    });
  };

  return (
    <CanvasTool width={1200} height={800} filename="tweet-card.png" draw={draw}
      deps={[name, handle, text, likes, reposts, replies, time, mode, verified]}
      note="Mockup for design/sharing — not an official X screenshot."
      controls={<>
        <ModeTabs value={mode} onChange={setMode} options={[{ value: 'dark', label: 'Dark' }, { value: 'light', label: 'Light' }]} />
        <TextField label="Display name" value={name} onChange={setName} />
        <TextField label="Handle" value={handle} onChange={setHandle} placeholder="username" />
        <AreaField label="Post text" value={text} onChange={setText} rows={4} />
        <div className="grid grid-cols-3 gap-3">
          <TextField label="Replies" value={replies} onChange={setReplies} />
          <TextField label="Reposts" value={reposts} onChange={setReposts} />
          <TextField label="Likes" value={likes} onChange={setLikes} />
        </div>
        <TextField label="Time / date" value={time} onChange={setTime} />
        <label className="flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" checked={verified} onChange={(e) => setVerified(e.target.checked)} className="h-4 w-4 accent-pink-600" />
          Verified badge
        </label>
      </>} />
  );
}
