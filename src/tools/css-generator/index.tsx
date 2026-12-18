import { useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import {
  ArrowLeftRight, ArrowUp, Copy, Eye, EyeOff, Layers, Palette,
  Plus, Shuffle, Trash2, X,
} from 'lucide-react';
import { CopyButton, useToast } from '../../components/ui/primitives';

/* ---------------- color helpers ---------------- */

let uid = 1;
const nextId = () => uid++;

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const n = parseInt(full, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function rgbToHex(r: number, g: number, b: number): string {
  const c = (v: number) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0');
  return `#${c(r)}${c(g)}${c(b)}`;
}

/** Returns normalized #rrggbb, or null if the text isn't a valid hex color. */
function normalizeHex(text: string): string | null {
  const t = text.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(t)) return `#${t.split('').map((c) => c + c).join('').toLowerCase()}`;
  if (/^[0-9a-fA-F]{6}$/.test(t)) return `#${t.toLowerCase()}`;
  return null;
}

function colorCss(hex: string, opacity: number): string {
  if (opacity >= 100) return hex;
  const { r, g, b } = hexToRgb(hex);
  const a = Math.round((opacity / 100) * 100) / 100;
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

/* ---------------- shared controls ---------------- */

function SliderField({ label, value, min, max, step = 1, unit = '', onChange }: {
  label: string; value: number; min: number; max: number; step?: number; unit?: string;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <span className="label">{label}</span>
      <div className="flex items-center gap-3">
        <input
          type="range" min={min} max={max} step={step} value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="min-w-0 flex-1" aria-label={label}
        />
        <span className="flex items-center gap-1">
          <input
            type="number" min={min} max={max} step={step} value={value}
            onChange={(e) => {
              const v = Number(e.target.value);
              if (Number.isFinite(v)) onChange(clamp(v, min, max));
            }}
            className="input !w-[4.5rem] !px-2 !py-1.5 text-center tabular-nums" aria-label={`${label} value`}
          />
          {unit && <span className="w-6 text-xs opacity-55">{unit}</span>}
        </span>
      </div>
    </div>
  );
}

function ColorField({ label, value, onChange }: {
  label: string; value: string; onChange: (hex: string) => void;
}) {
  const [text, setText] = useState<string | null>(null);
  return (
    <div>
      <span className="label">{label}</span>
      <div className="flex items-center gap-2">
        <input
          type="color" value={value} aria-label={`${label} picker`}
          onChange={(e) => { onChange(e.target.value); setText(null); }}
        />
        <input
          type="text" value={text ?? value} spellCheck={false} aria-label={`${label} hex`}
          onChange={(e) => {
            setText(e.target.value);
            const n = normalizeHex(e.target.value);
            if (n) onChange(n);
          }}
          onBlur={() => setText(null)}
          className="input !w-28 font-mono uppercase"
        />
      </div>
    </div>
  );
}

function CssOutput({ css, label }: { css: string; label: string }) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="label !mb-0">{label}</span>
        <CopyButton text={css} label="Copy CSS" />
      </div>
      <pre className="overflow-x-auto rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3 font-mono text-[13px] leading-relaxed dark:border-neutral-800 dark:bg-neutral-950">
        {css}
      </pre>
    </div>
  );
}

/* ---------------- gradient ---------------- */

interface Stop { id: number; color: string; opacity: number; position: number }

type GradientType = 'linear' | 'radial' | 'conic';

const GRADIENT_PRESETS: { name: string; type: GradientType; angle: number; stops: [string, number][] }[] = [
  { name: 'Sunset', type: 'linear', angle: 90, stops: [['#ff6a00', 0], ['#ee0979', 100]] },
  { name: 'Ocean', type: 'linear', angle: 135, stops: [['#2193b0', 0], ['#6dd5ed', 100]] },
  { name: 'Violet Dream', type: 'linear', angle: 135, stops: [['#667eea', 0], ['#764ba2', 100]] },
  { name: 'Peach', type: 'linear', angle: 90, stops: [['#ffecd2', 0], ['#fcb69f', 100]] },
  { name: 'Mint Fresh', type: 'linear', angle: 120, stops: [['#11998e', 0], ['#38ef7d', 100]] },
  { name: 'Berry', type: 'linear', angle: 45, stops: [['#8e2de2', 0], ['#ff6a00', 100]] },
  { name: 'Sky', type: 'linear', angle: 180, stops: [['#56ccf2', 0], ['#2f80ed', 100]] },
  { name: 'Rose Gold', type: 'linear', angle: 90, stops: [['#b76e79', 0], ['#f7e7ce', 55], ['#b76e79', 100]] },
  { name: 'Rainbow', type: 'linear', angle: 90, stops: [['#ff0000', 0], ['#ff7f00', 20], ['#ffff00', 40], ['#00c853', 60], ['#2962ff', 80], ['#aa00ff', 100]] },
  { name: 'Midnight', type: 'linear', angle: 180, stops: [['#0f2027', 0], ['#203a43', 50], ['#2c5364', 100]] },
  { name: 'Glow', type: 'radial', angle: 0, stops: [['#f6d365', 0], ['#fda085', 100]] },
  { name: 'Deep Sea', type: 'radial', angle: 0, stops: [['#43cea2', 0], ['#185a9d', 100]] },
];

function GradientBuilder() {
  const toast = useToast();
  const [type, setType] = useState<GradientType>('linear');
  const [angle, setAngle] = useState(135);
  const [shape, setShape] = useState<'circle' | 'ellipse'>('ellipse');
  const [posX, setPosX] = useState(50);
  const [posY, setPosY] = useState(50);
  const [stops, setStops] = useState<Stop[]>([
    { id: nextId(), color: '#ec4899', opacity: 100, position: 0 },
    { id: nextId(), color: '#8b5cf6', opacity: 100, position: 55 },
    { id: nextId(), color: '#3b82f6', opacity: 100, position: 100 },
  ]);
  const barRef = useRef<HTMLDivElement>(null);

  const sorted = useMemo(() => [...stops].sort((a, b) => a.position - b.position), [stops]);
  const stopsCss = sorted.map((s) => `${colorCss(s.color, s.opacity)} ${s.position}%`).join(', ');
  const gradientValue =
    type === 'linear'
      ? `linear-gradient(${angle}deg, ${stopsCss})`
      : type === 'radial'
        ? `radial-gradient(${shape} at ${posX}% ${posY}%, ${stopsCss})`
        : `conic-gradient(from ${angle}deg at ${posX}% ${posY}%, ${stopsCss})`;
  const css = `background: ${gradientValue};`;

  const updateStop = (id: number, patch: Partial<Stop>) =>
    setStops((ss) => ss.map((s) => (s.id === id ? { ...s, ...patch } : s)));

  const colorAt = (position: number): { color: string; opacity: number } => {
    const s = sorted;
    if (position <= s[0].position) return { color: s[0].color, opacity: s[0].opacity };
    if (position >= s[s.length - 1].position) {
      const last = s[s.length - 1];
      return { color: last.color, opacity: last.opacity };
    }
    for (let i = 0; i < s.length - 1; i++) {
      const a = s[i]; const b = s[i + 1];
      if (position >= a.position && position <= b.position) {
        const t = b.position === a.position ? 0 : (position - a.position) / (b.position - a.position);
        const ca = hexToRgb(a.color); const cb = hexToRgb(b.color);
        return {
          color: rgbToHex(ca.r + (cb.r - ca.r) * t, ca.g + (cb.g - ca.g) * t, ca.b + (cb.b - ca.b) * t),
          opacity: Math.round(a.opacity + (b.opacity - a.opacity) * t),
        };
      }
    }
    return { color: '#8b5cf6', opacity: 100 };
  };

  const addStop = (position?: number) => {
    let pos = position;
    if (pos === undefined) {
      // Insert into the widest gap between existing stops.
      let bestGap = -1; pos = 50;
      for (let i = 0; i < sorted.length - 1; i++) {
        const gap = sorted[i + 1].position - sorted[i].position;
        if (gap > bestGap) { bestGap = gap; pos = Math.round((sorted[i].position + sorted[i + 1].position) / 2); }
      }
    }
    const { color, opacity } = colorAt(pos);
    setStops((ss) => [...ss, { id: nextId(), color, opacity, position: pos }]);
  };

  const removeStop = (id: number) => {
    if (stops.length <= 2) { toast('A gradient needs at least 2 color stops'); return; }
    setStops((ss) => ss.filter((s) => s.id !== id));
  };

  const applyPreset = (p: (typeof GRADIENT_PRESETS)[number]) => {
    setType(p.type);
    setAngle(p.angle);
    setStops(p.stops.map(([color, position]) => ({ id: nextId(), color, opacity: 100, position })));
  };

  const randomize = () => {
    const count = 2 + Math.floor(Math.random() * 3);
    const hue = Math.floor(Math.random() * 360);
    const newStops: Stop[] = Array.from({ length: count }, (_, i) => {
      const h = (hue + i * (40 + Math.random() * 80)) % 360;
      const { r, g, b } = hslToRgb(h, 70 + Math.random() * 25, 50 + Math.random() * 15);
      return {
        id: nextId(),
        color: rgbToHex(r, g, b),
        opacity: 100,
        position: count === 1 ? 0 : Math.round((i / (count - 1)) * 100),
      };
    });
    setStops(newStops);
    setAngle(Math.floor(Math.random() * 360));
  };

  const reverse = () =>
    setStops((ss) => ss.map((s) => ({ ...s, position: 100 - s.position })));

  const onHandlePointerDown = (e: ReactPointerEvent<HTMLButtonElement>, id: number) => {
    e.preventDefault();
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    const move = (ev: PointerEvent) => {
      const rect = barRef.current?.getBoundingClientRect();
      if (!rect) return;
      const pct = clamp(Math.round(((ev.clientX - rect.left) / rect.width) * 100), 0, 100);
      updateStop(id, { position: pct });
    };
    const up = () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
  };

  const onBarDoubleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = barRef.current?.getBoundingClientRect();
    if (!rect) return;
    const pct = clamp(Math.round(((e.clientX - rect.left) / rect.width) * 100), 0, 100);
    addStop(pct);
    toast(`Stop added at ${pct}%`);
  };

  return (
    <div className="space-y-5">
      {/* Preview */}
      <div>
        <div
          className="h-52 w-full rounded-2xl border border-neutral-200 dark:border-neutral-800"
          style={{
            backgroundImage: `${gradientValue}, repeating-conic-gradient(#d4d4d8 0% 25%, #fafafa 0% 50%)`,
            backgroundSize: 'auto, 22px 22px',
          }}
          role="img"
          aria-label="Gradient preview"
        />
        {/* Draggable stop bar */}
        <div
          ref={barRef}
          onDoubleClick={onBarDoubleClick}
          className="relative mt-4 h-8 cursor-copy rounded-lg border border-neutral-200 dark:border-neutral-800"
          style={{
            backgroundImage: `linear-gradient(90deg, ${stopsCss}), repeating-conic-gradient(#d4d4d8 0% 25%, #fafafa 0% 50%)`,
            backgroundSize: 'auto, 16px 16px',
          }}
          title="Drag a handle to reposition a stop. Double-click to add a stop."
        >
          {stops.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-label={`Color stop ${s.color} at ${s.position}% — drag to move`}
              onPointerDown={(e) => onHandlePointerDown(e, s.id)}
              className="absolute top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize touch-none rounded-full border-2 border-white shadow-md ring-1 ring-black/25"
              style={{ left: `${s.position}%`, backgroundColor: colorCss(s.color, s.opacity) }}
            />
          ))}
        </div>
        <p className="mt-1.5 text-xs opacity-55">
          Drag handles to reposition stops · double-click the bar to add one there.
        </p>
      </div>

      {/* Type & geometry */}
      <div className="flex flex-wrap items-center gap-2">
        {(['linear', 'radial', 'conic'] as GradientType[]).map((t) => (
          <button key={t} type="button" className={`chip capitalize ${type === t ? 'chip-active' : ''}`}
            onClick={() => setType(t)}>
            {t}
          </button>
        ))}
        <span className="flex-1" />
        <button type="button" className="btn-secondary" onClick={randomize}>
          <Shuffle className="h-4 w-4" /> Random
        </button>
        <button type="button" className="btn-secondary" onClick={reverse}>
          <ArrowLeftRight className="h-4 w-4" /> Reverse stops
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {type !== 'radial' && (
          <div>
            <SliderField label={type === 'conic' ? 'Start angle' : 'Angle'} value={angle}
              min={0} max={360} unit="deg" onChange={setAngle} />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
                <button key={a} type="button" title={`${a}deg`} aria-label={`Set angle ${a} degrees`}
                  className={`chip !px-2 !py-1 ${angle === a ? 'chip-active' : ''}`}
                  onClick={() => setAngle(a)}>
                  <ArrowUp className="h-3.5 w-3.5" style={{ transform: `rotate(${a}deg)` }} />
                </button>
              ))}
            </div>
          </div>
        )}
        {type === 'radial' && (
          <div>
            <span className="label">Shape</span>
            <div className="flex gap-2">
              {(['ellipse', 'circle'] as const).map((s) => (
                <button key={s} type="button" className={`chip capitalize ${shape === s ? 'chip-active' : ''}`}
                  onClick={() => setShape(s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
        {type !== 'linear' && (
          <>
            <SliderField label="Center X" value={posX} min={0} max={100} unit="%" onChange={setPosX} />
            <SliderField label="Center Y" value={posY} min={0} max={100} unit="%" onChange={setPosY} />
          </>
        )}
      </div>

      {/* Stops editor */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <span className="label !mb-0">Color stops ({stops.length})</span>
          <button type="button" className="chip" onClick={() => addStop()}>
            <Plus className="h-4 w-4" /> Add stop
          </button>
        </div>
        <div className="space-y-2">
          {sorted.map((s) => (
            <div key={s.id}
              className="grid items-end gap-3 rounded-xl bg-neutral-50 px-3 py-3 dark:bg-neutral-950 sm:grid-cols-[auto_1fr_1fr_auto]">
              <ColorField label="Color" value={s.color} onChange={(c) => updateStop(s.id, { color: c })} />
              <SliderField label="Position" value={s.position} min={0} max={100} unit="%"
                onChange={(v) => updateStop(s.id, { position: v })} />
              <SliderField label="Opacity" value={s.opacity} min={0} max={100} unit="%"
                onChange={(v) => updateStop(s.id, { opacity: v })} />
              <button type="button" className="btn-secondary !px-3" disabled={stops.length <= 2}
                onClick={() => removeStop(s.id)} aria-label={`Remove stop at ${s.position}%`}
                title={stops.length <= 2 ? 'A gradient needs at least 2 stops' : 'Remove stop'}>
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <CssOutput css={css} label="Generated CSS" />

      {/* Presets */}
      <div>
        <span className="label">Preset gradients</span>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
          {GRADIENT_PRESETS.map((p) => {
            const preview = p.type === 'radial'
              ? `radial-gradient(ellipse at center, ${p.stops.map(([c, pos]) => `${c} ${pos}%`).join(', ')})`
              : `linear-gradient(${p.angle}deg, ${p.stops.map(([c, pos]) => `${c} ${pos}%`).join(', ')})`;
            return (
              <button key={p.name} type="button" onClick={() => applyPreset(p)}
                className="group text-left" title={`Apply ${p.name}`}>
                <span className="block h-12 rounded-xl border border-neutral-200 transition group-hover:scale-[1.03] dark:border-neutral-800"
                  style={{ background: preview }} />
                <span className="mt-1 block truncate text-xs font-medium opacity-70">{p.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function hslToRgb(h: number, sPct: number, lPct: number): { r: number; g: number; b: number } {
  const s = sPct / 100; const l = lPct / 100;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0; let g = 0; let b = 0;
  if (h < 60) { r = c; g = x; } else if (h < 120) { r = x; g = c; }
  else if (h < 180) { g = c; b = x; } else if (h < 240) { g = x; b = c; }
  else if (h < 300) { r = x; b = c; } else { r = c; b = x; }
  return { r: (r + m) * 255, g: (g + m) * 255, b: (b + m) * 255 };
}

/* ---------------- box shadow ---------------- */

interface ShadowLayer {
  id: number; x: number; y: number; blur: number; spread: number;
  color: string; opacity: number; inset: boolean; enabled: boolean;
}

const newLayer = (patch: Partial<ShadowLayer> = {}): ShadowLayer => ({
  id: nextId(), x: 0, y: 10, blur: 25, spread: 0,
  color: '#000000', opacity: 25, inset: false, enabled: true, ...patch,
});

const SHADOW_PRESETS: { name: string; layers: Partial<ShadowLayer>[] }[] = [
  { name: 'Soft card', layers: [{ x: 0, y: 4, blur: 6, spread: -1, opacity: 10 }, { x: 0, y: 10, blur: 15, spread: -3, opacity: 10 }] },
  { name: 'Floating', layers: [{ x: 0, y: 20, blur: 40, spread: -10, opacity: 30 }] },
  { name: 'Hard offset', layers: [{ x: 8, y: 8, blur: 0, spread: 0, color: '#7c3aed', opacity: 100 }] },
  { name: 'Neon glow', layers: [{ x: 0, y: 0, blur: 20, spread: 2, color: '#ec4899', opacity: 70 }, { x: 0, y: 0, blur: 45, spread: 6, color: '#8b5cf6', opacity: 45 }] },
  { name: 'Inset press', layers: [{ x: 0, y: 2, blur: 6, spread: 0, opacity: 25, inset: true }] },
  { name: 'Layered depth', layers: [{ x: 0, y: 1, blur: 2, opacity: 12 }, { x: 0, y: 4, blur: 8, opacity: 12 }, { x: 0, y: 12, blur: 24, opacity: 14 }, { x: 0, y: 24, blur: 48, opacity: 16 }] },
];

function layerCss(l: ShadowLayer): string {
  return `${l.inset ? 'inset ' : ''}${l.x}px ${l.y}px ${l.blur}px ${l.spread}px ${colorCss(l.color, l.opacity)}`;
}

function ShadowBuilder() {
  const toast = useToast();
  const [layers, setLayers] = useState<ShadowLayer[]>([newLayer()]);
  const [activeId, setActiveId] = useState<number>(() => layers[0].id);
  const [bgColor, setBgColor] = useState('#f5f3ff');
  const [boxColor, setBoxColor] = useState('#ffffff');
  const [radius, setRadius] = useState(16);

  const active = layers.find((l) => l.id === activeId) ?? layers[0];
  const enabled = layers.filter((l) => l.enabled);
  const shadowValue = enabled.length ? enabled.map(layerCss).join(', ') : 'none';
  const css = `box-shadow: ${shadowValue};`;

  const update = (id: number, patch: Partial<ShadowLayer>) =>
    setLayers((ls) => ls.map((l) => (l.id === id ? { ...l, ...patch } : l)));

  const addLayer = () => {
    const layer = newLayer({ y: 6, blur: 16, opacity: 18 });
    setLayers((ls) => [...ls, layer]);
    setActiveId(layer.id);
  };

  const duplicateLayer = (id: number) => {
    const src = layers.find((l) => l.id === id);
    if (!src) return;
    const copyLayer = { ...src, id: nextId() };
    setLayers((ls) => {
      const i = ls.findIndex((l) => l.id === id);
      return [...ls.slice(0, i + 1), copyLayer, ...ls.slice(i + 1)];
    });
    setActiveId(copyLayer.id);
  };

  const removeLayer = (id: number) => {
    if (layers.length <= 1) { toast('Keep at least one shadow layer'); return; }
    const remaining = layers.filter((l) => l.id !== id);
    setLayers(remaining);
    if (activeId === id) setActiveId(remaining[0].id);
  };

  const applyPreset = (p: (typeof SHADOW_PRESETS)[number]) => {
    const ls = p.layers.map((patch) => newLayer(patch));
    setLayers(ls);
    setActiveId(ls[0].id);
  };

  return (
    <div className="space-y-5">
      {/* Preview */}
      <div
        className="flex h-64 items-center justify-center rounded-2xl border border-neutral-200 transition-colors dark:border-neutral-800"
        style={{ backgroundColor: bgColor }}
      >
        <div
          className="flex h-32 w-48 items-center justify-center text-sm font-semibold text-neutral-500"
          style={{ backgroundColor: boxColor, borderRadius: radius, boxShadow: shadowValue }}
        >
          Preview
        </div>
      </div>

      {/* Layers */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <span className="label !mb-0">Shadow layers ({layers.length})</span>
          <button type="button" className="chip" onClick={addLayer}>
            <Plus className="h-4 w-4" /> Add layer
          </button>
        </div>
        <div className="space-y-2">
          {layers.map((l, i) => (
            <div key={l.id}
              className={`flex items-center gap-2 rounded-xl border px-3 py-2 transition ${
                l.id === active.id
                  ? 'border-violet-400 bg-violet-500/5'
                  : 'border-neutral-200 dark:border-neutral-800'
              } ${l.enabled ? '' : 'opacity-50'}`}>
              <button type="button" className="flex min-w-0 flex-1 items-center gap-2 text-left"
                onClick={() => setActiveId(l.id)} aria-pressed={l.id === active.id}>
                <span className="h-5 w-5 shrink-0 rounded-md border border-neutral-300 dark:border-neutral-700"
                  style={{ backgroundColor: colorCss(l.color, l.opacity) }} />
                <span className="min-w-0">
                  <span className="block text-sm font-semibold">Layer {i + 1}{l.inset ? ' · inset' : ''}</span>
                  <span className="block truncate font-mono text-xs opacity-55">{layerCss(l)}</span>
                </span>
              </button>
              <button type="button" className="chip !px-2 !py-1" title={l.enabled ? 'Hide layer' : 'Show layer'}
                aria-label={`${l.enabled ? 'Hide' : 'Show'} layer ${i + 1}`}
                onClick={() => update(l.id, { enabled: !l.enabled })}>
                {l.enabled ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              </button>
              <button type="button" className="chip !px-2 !py-1" title="Duplicate layer"
                aria-label={`Duplicate layer ${i + 1}`} onClick={() => duplicateLayer(l.id)}>
                <Copy className="h-4 w-4" />
              </button>
              <button type="button" className="chip !px-2 !py-1" title="Remove layer"
                aria-label={`Remove layer ${i + 1}`} disabled={layers.length <= 1}
                onClick={() => removeLayer(l.id)}>
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
        {enabled.length === 0 && (
          <p className="mt-2 text-sm text-amber-600 dark:text-amber-400">
            All layers are hidden, so the generated CSS is <code className="font-mono">box-shadow: none;</code>
          </p>
        )}
      </div>

      {/* Active layer controls */}
      {active && (
        <div className="grid gap-4 sm:grid-cols-2">
          <SliderField label="Offset X" value={active.x} min={-100} max={100} unit="px"
            onChange={(v) => update(active.id, { x: v })} />
          <SliderField label="Offset Y" value={active.y} min={-100} max={100} unit="px"
            onChange={(v) => update(active.id, { y: v })} />
          <SliderField label="Blur radius" value={active.blur} min={0} max={150} unit="px"
            onChange={(v) => update(active.id, { blur: v })} />
          <SliderField label="Spread radius" value={active.spread} min={-50} max={80} unit="px"
            onChange={(v) => update(active.id, { spread: v })} />
          <ColorField label="Shadow color" value={active.color}
            onChange={(c) => update(active.id, { color: c })} />
          <SliderField label="Opacity" value={active.opacity} min={0} max={100} unit="%"
            onChange={(v) => update(active.id, { opacity: v })} />
          <div>
            <span className="label">Inset (inner shadow)</span>
            <button type="button" role="switch" aria-checked={active.inset}
              className={`chip ${active.inset ? 'chip-active' : ''}`}
              onClick={() => update(active.id, { inset: !active.inset })}>
              {active.inset ? 'Inset: on' : 'Inset: off'}
            </button>
          </div>
        </div>
      )}

      {/* Preview customization */}
      <div className="grid gap-4 rounded-xl bg-neutral-50 px-4 py-4 dark:bg-neutral-950 sm:grid-cols-3">
        <ColorField label="Preview background" value={bgColor} onChange={setBgColor} />
        <ColorField label="Box color" value={boxColor} onChange={setBoxColor} />
        <SliderField label="Box corner radius" value={radius} min={0} max={64} unit="px" onChange={setRadius} />
      </div>

      <CssOutput css={css} label="Generated CSS" />

      {/* Presets */}
      <div>
        <span className="label">Preset shadows</span>
        <div className="flex flex-wrap gap-2">
          {SHADOW_PRESETS.map((p) => (
            <button key={p.name} type="button" className="chip" onClick={() => applyPreset(p)}>
              {p.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------------- main tool ---------------- */

export default function CssGenerator() {
  const [mode, setMode] = useState<'gradient' | 'shadow'>('gradient');

  return (
    <div className="panel">
      <div className="mb-5 flex flex-wrap items-center gap-2" role="tablist" aria-label="CSS generator mode">
        <button type="button" role="tab" aria-selected={mode === 'gradient'}
          className={`chip ${mode === 'gradient' ? 'chip-active' : ''}`}
          onClick={() => setMode('gradient')}>
          <Palette className="h-4 w-4" /> Gradient builder
        </button>
        <button type="button" role="tab" aria-selected={mode === 'shadow'}
          className={`chip ${mode === 'shadow' ? 'chip-active' : ''}`}
          onClick={() => setMode('shadow')}>
          <Layers className="h-4 w-4" /> Box-shadow generator
        </button>
        <span className="text-sm opacity-55">
          {mode === 'gradient'
            ? 'Build linear, radial or conic gradients with draggable multi-stop colors.'
            : 'Stack multiple shadow layers with full offset, blur, spread and inset control.'}
        </span>
      </div>

      {mode === 'gradient' ? <GradientBuilder /> : <ShadowBuilder />}
    </div>
  );
}
