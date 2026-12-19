import { useEffect, useRef, useState } from 'react';
import { Eraser, Sparkles } from 'lucide-react';
import { DownloadButton } from '../../components/ui/primitives';
import { Chips, Toggle } from '../../components/texttool';
import { canvasToBlob, downloadBlob } from '../../lib/utils';

const SAMPLE = 'Dear friend,\n\nThis note was written with Mika Tools.\nIt looks handwritten, but it is really\na handwriting-style font on paper.\n\n— Kazi Abir';

const FONTS = [
  { id: 'cursive', label: 'Cursive', stack: '"Segoe Script", "Brush Script MT", "Apple Chancery", cursive' },
  { id: 'casual', label: 'Casual', stack: '"Comic Sans MS", "Comic Neue", "Chalkboard SE", cursive' },
  { id: 'print', label: 'Neat Print', stack: '"Segoe Print", "Bradley Hand", "Comic Sans MS", cursive' },
] as const;

type FontId = (typeof FONTS)[number]['id'];

const W = 1000;
const H = 700;

export default function TextToHandwriting() {
  const [input, setInput] = useState('');
  const [font, setFont] = useState<FontId>('cursive');
  const [size, setSize] = useState(34);
  const [ink, setInk] = useState('#1e3a8a');
  const [ruled, setRuled] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#fffdf5';
    ctx.fillRect(0, 0, W, H);
    const lineHeight = size * 1.55;
    const marginX = 70;
    const marginY = 80;
    if (ruled) {
      ctx.strokeStyle = 'rgba(96, 165, 250, 0.45)';
      ctx.lineWidth = 1;
      for (let y = marginY + lineHeight * 0.82; y < H - 30; y += lineHeight) {
        ctx.beginPath();
        ctx.moveTo(30, y);
        ctx.lineTo(W - 30, y);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(248, 113, 113, 0.55)';
      ctx.beginPath();
      ctx.moveTo(55, 20);
      ctx.lineTo(55, H - 20);
      ctx.stroke();
    }
    const stack = FONTS.find((f) => f.id === font)?.stack ?? 'cursive';
    ctx.fillStyle = ink;
    ctx.font = `${size}px ${stack}`;
    ctx.textBaseline = 'alphabetic';
    const maxWidth = W - marginX - 50;
    let y = marginY + lineHeight * 0.82 - size * 0.18;
    const paragraphs = (input || 'Your handwriting will appear here…').split('\n');
    outer: for (const para of paragraphs) {
      if (para === '') { y += lineHeight; continue; }
      const words = para.split(/\s+/);
      let line = '';
      for (const word of words) {
        const trial = line ? `${line} ${word}` : word;
        if (ctx.measureText(trial).width > maxWidth && line) {
          if (y > H - 40) break outer;
          ctx.fillText(line, marginX, y);
          y += lineHeight;
          line = word;
        } else {
          line = trial;
        }
      }
      if (line) {
        if (y > H - 40) break;
        ctx.fillText(line, marginX, y);
        y += lineHeight;
      }
    }
  }, [input, font, size, ink, ruled]);

  const download = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    downloadBlob(await canvasToBlob(canvas, 'image/png'), 'handwriting.png');
  };

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className="flex flex-wrap items-end gap-6">
          <Chips label="Handwriting style" value={font} onChange={setFont}
            options={FONTS.map((f) => ({ id: f.id, label: f.label }))} />
          <div>
            <label htmlFor="hw-size" className="label">Size: {size}px</label>
            <input id="hw-size" type="range" min={20} max={56} value={size}
              onChange={(e) => setSize(parseInt(e.target.value, 10))} />
          </div>
          <div>
            <label htmlFor="hw-ink" className="label">Ink color</label>
            <input id="hw-ink" type="color" value={ink} onChange={(e) => setInk(e.target.value)} />
          </div>
          <Toggle label="Ruled paper" checked={ruled} onChange={setRuled} />
        </div>
        <p className="text-sm opacity-70">
          Honest label: this renders your text in a <strong>handwriting-style font</strong> already
          on your device — it is not real handwriting and no AI is involved. Available styles
          depend on your operating system&apos;s fonts.
        </p>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="panel">
          <label htmlFor="hw-input" className="label">Your text</label>
          <textarea
            id="hw-input"
            aria-label="Your text"
            className="input min-h-56 resize-y"
            placeholder="Write your note here…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className="btn-secondary" onClick={() => setInput(SAMPLE)}>
              <Sparkles className="h-4 w-4" /> Load Sample
            </button>
            <button type="button" className="btn-secondary" disabled={!input} onClick={() => setInput('')}>
              <Eraser className="h-4 w-4" /> Clear
            </button>
          </div>
        </div>
        <div className="panel">
          <span className="label">Paper preview</span>
          <canvas
            ref={canvasRef}
            width={W}
            height={H}
            className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700"
            aria-label="Handwriting preview"
          />
          <div className="mt-3">
            <DownloadButton label="Download PNG" disabled={!input} onClick={download} />
          </div>
        </div>
      </div>
    </div>
  );
}
