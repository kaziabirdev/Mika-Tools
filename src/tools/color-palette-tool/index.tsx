import { useMemo, useState } from 'react';
import { ArrowLeftRight, Check, CircleAlert, Palette, Sparkles, X } from 'lucide-react';
import { CopyButton, useToast } from '../../components/ui/primitives';
import { copyText } from '../../lib/utils';

interface Rgb { r: number; g: number; b: number }
interface Hsl { h: number; s: number; l: number }

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const round = Math.round;

function rgbToHex({ r, g, b }: Rgb): string {
  const part = (v: number) => clamp(round(v), 0, 255).toString(16).padStart(2, '0');
  return `#${part(r)}${part(g)}${part(b)}`.toUpperCase();
}

function hexToRgb(hex: string): Rgb | null {
  const m = hex.trim().match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!m) return null;
  let digits = m[1];
  if (digits.length === 3) digits = digits.split('').map((c) => c + c).join('');
  const n = parseInt(digits, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function rgbToHsl({ r, g, b }: Rgb): Hsl {
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l: l * 100 };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h: number;
  if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) * 60;
  else if (max === gn) h = ((bn - rn) / d + 2) * 60;
  else h = ((rn - gn) / d + 4) * 60;
  return { h, s: s * 100, l: l * 100 };
}

function hslToRgb({ h, s, l }: Hsl): Rgb {
  const hn = (((h % 360) + 360) % 360) / 360;
  const sn = clamp(s, 0, 100) / 100;
  const ln = clamp(l, 0, 100) / 100;
  if (sn === 0) {
    const v = round(ln * 255);
    return { r: v, g: v, b: v };
  }
  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
  const p = 2 * ln - q;
  const channel = (t: number) => {
    let tn = t;
    if (tn < 0) tn += 1;
    if (tn > 1) tn -= 1;
    if (tn < 1 / 6) return p + (q - p) * 6 * tn;
    if (tn < 1 / 2) return q;
    if (tn < 2 / 3) return p + (q - p) * (2 / 3 - tn) * 6;
    return p;
  };
  return {
    r: round(channel(hn + 1 / 3) * 255),
    g: round(channel(hn) * 255),
    b: round(channel(hn - 1 / 3) * 255),
  };
}

function luminance({ r, g, b }: Rgb): number {
  const channel = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function contrastRatio(a: Rgb, b: Rgb): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

function mix(rgb: Rgb, target: Rgb, amount: number): Rgb {
  return {
    r: round(rgb.r + (target.r - rgb.r) * amount),
    g: round(rgb.g + (target.g - rgb.g) * amount),
    b: round(rgb.b + (target.b - rgb.b) * amount),
  };
}

function rotateHue(rgb: Rgb, degrees: number): Rgb {
  const hsl = rgbToHsl(rgb);
  return hslToRgb({ ...hsl, h: hsl.h + degrees });
}

const BLACK: Rgb = { r: 0, g: 0, b: 0 };
const WHITE: Rgb = { r: 255, g: 255, b: 255 };

function parseChannel(value: string, max: number): number | null {
  if (!/^\d{1,3}$/.test(value.trim())) return null;
  const n = Number(value);
  return n >= 0 && n <= max ? n : null;
}

export default function ColorPaletteTool() {
  const toast = useToast();
  const [rgb, setRgb] = useState<Rgb>({ r: 124, g: 58, b: 237 }); // #7C3AED
  const [hexInput, setHexInput] = useState('#7C3AED');
  const [rgbInputs, setRgbInputs] = useState({ r: '124', g: '58', b: '237' });
  const [hslInputs, setHslInputs] = useState(() => {
    const hsl = rgbToHsl({ r: 124, g: 58, b: 237 });
    return { h: String(round(hsl.h)), s: String(round(hsl.s)), l: String(round(hsl.l)) };
  });
  const [hexError, setHexError] = useState('');
  const [rgbError, setRgbError] = useState('');
  const [hslError, setHslError] = useState('');

  const [fgHex, setFgHex] = useState('#111827');
  const [bgHex, setBgHex] = useState('#FFFFFF');

  /** Set the canonical color and reformat every field except the one being typed in. */
  const applyColor = (next: Rgb, source: 'hex' | 'rgb' | 'hsl' | 'picker') => {
    setRgb(next);
    if (source !== 'hex') { setHexInput(rgbToHex(next)); setHexError(''); }
    if (source !== 'rgb') {
      setRgbInputs({ r: String(next.r), g: String(next.g), b: String(next.b) });
      setRgbError('');
    }
    if (source !== 'hsl') {
      const hsl = rgbToHsl(next);
      setHslInputs({ h: String(round(hsl.h)), s: String(round(hsl.s)), l: String(round(hsl.l)) });
      setHslError('');
    }
  };

  const onHexChange = (value: string) => {
    setHexInput(value);
    const parsed = hexToRgb(value);
    if (parsed) {
      setHexError('');
      applyColor(parsed, 'hex');
    } else {
      setHexError('Enter a hex color like #7C3AED or #7C3.');
    }
  };

  const onRgbChange = (channel: keyof Rgb, value: string) => {
    const nextInputs = { ...rgbInputs, [channel]: value };
    setRgbInputs(nextInputs);
    const r = parseChannel(nextInputs.r, 255);
    const g = parseChannel(nextInputs.g, 255);
    const b = parseChannel(nextInputs.b, 255);
    if (r === null || g === null || b === null) {
      setRgbError('Each channel must be a whole number from 0 to 255.');
      return;
    }
    setRgbError('');
    applyColor({ r, g, b }, 'rgb');
  };

  const onHslChange = (channel: keyof Hsl, value: string) => {
    const nextInputs = { ...hslInputs, [channel]: value };
    setHslInputs(nextInputs);
    const h = parseChannel(nextInputs.h, 360);
    const s = parseChannel(nextInputs.s, 100);
    const l = parseChannel(nextInputs.l, 100);
    if (h === null || s === null || l === null) {
      setHslError('Hue is 0–360; saturation and lightness are 0–100%.');
      return;
    }
    setHslError('');
    applyColor(hslToRgb({ h, s, l }), 'hsl');
  };

  const hex = rgbToHex(rgb);
  const hsl = rgbToHsl(rgb);
  const formats = [
    { label: 'HEX', value: hex },
    { label: 'RGB', value: `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})` },
    { label: 'HSL', value: `hsl(${round(hsl.h)}, ${round(hsl.s)}%, ${round(hsl.l)}%)` },
  ];
  const previewTextColor = contrastRatio(rgb, WHITE) >= contrastRatio(rgb, BLACK) ? '#FFFFFF' : '#111827';

  const fg = hexToRgb(fgHex) ?? BLACK;
  const bg = hexToRgb(bgHex) ?? WHITE;
  const ratio = contrastRatio(fg, bg);
  const badges = [
    { label: 'AA · normal text', need: 4.5 },
    { label: 'AA · large text', need: 3 },
    { label: 'AAA · normal text', need: 7 },
    { label: 'AAA · large text', need: 4.5 },
  ];

  const palettes = useMemo(
    () => [
      {
        name: 'Shades',
        hint: 'Mixed with black',
        colors: [0.85, 0.65, 0.45, 0.25, 0.1, 0].map((a) => mix(rgb, BLACK, a)),
      },
      {
        name: 'Tints',
        hint: 'Mixed with white',
        colors: [0, 0.2, 0.4, 0.6, 0.8, 0.92].map((a) => mix(rgb, WHITE, a)),
      },
      {
        name: 'Complementary',
        hint: 'Opposite on the color wheel',
        colors: [rgb, mix(rgb, WHITE, 0.35), rotateHue(rgb, 180), mix(rotateHue(rgb, 180), WHITE, 0.35), mix(rotateHue(rgb, 180), BLACK, 0.25)],
      },
      {
        name: 'Analogous',
        hint: 'Neighbours on the color wheel',
        colors: [-60, -30, 0, 30, 60].map((d) => rotateHue(rgb, d)),
      },
      {
        name: 'Triadic',
        hint: 'Three evenly spaced hues',
        colors: [0, 120, 240].flatMap((d) => [rotateHue(rgb, d), mix(rotateHue(rgb, d), WHITE, 0.4)]),
      },
    ],
    [rgb],
  );

  const copySwatch = async (color: Rgb) => {
    const value = rgbToHex(color);
    if (await copyText(value)) toast(`Copied ${value}`);
    else toast('Copy failed — select and copy manually');
  };

  const loadSample = () => {
    applyColor({ r: 14, g: 165, b: 233 }, 'picker'); // #0EA5E9
    setFgHex('#0C4A6E');
    setBgHex('#F0F9FF');
    toast('Sample color loaded');
  };

  const channelField = (
    id: string,
    label: string,
    value: string,
    onChange: (v: string) => void,
    max: number,
  ) => (
    <div className="flex-1">
      <label className="label" htmlFor={id}>{label}</label>
      <input
        id={id}
        className="input text-center font-mono"
        inputMode="numeric"
        value={value}
        min={0}
        max={max}
        onChange={(e) => onChange(e.target.value)}
        onBlur={() => {
          // Reformat to the canonical value once editing finishes.
          setRgbInputs({ r: String(rgb.r), g: String(rgb.g), b: String(rgb.b) });
          const current = rgbToHsl(rgb);
          setHslInputs({ h: String(round(current.h)), s: String(round(current.s)), l: String(round(current.l)) });
          setRgbError('');
          setHslError('');
        }}
        autoComplete="off"
      />
    </div>
  );

  return (
    <div className="space-y-5">
      <section className="panel space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 font-semibold">
            <Palette className="h-5 w-5 text-violet-500" /> Pick a color
          </h2>
          <button type="button" className="btn-secondary" onClick={loadSample}>
            <Sparkles className="h-4 w-4" /> Load Sample
          </button>
        </div>

        <div
          className="flex h-28 items-end justify-between rounded-2xl p-4 transition-colors"
          style={{ backgroundColor: hex, color: previewTextColor }}
        >
          <span className="font-mono text-2xl font-bold">{hex}</span>
          <span className="text-sm opacity-80">
            rgb({rgb.r}, {rgb.g}, {rgb.b})
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-[auto_1fr_1fr_1fr] md:items-start">
          <div>
            <label className="label" htmlFor="color-picker">Picker</label>
            <input
              id="color-picker"
              type="color"
              value={hex}
              onChange={(e) => {
                const parsed = hexToRgb(e.target.value);
                if (parsed) applyColor(parsed, 'picker');
              }}
              className="!h-[42px] !w-16"
            />
          </div>
          <div>
            <label className="label" htmlFor="color-hex">HEX</label>
            <input
              id="color-hex"
              className="input font-mono uppercase"
              value={hexInput}
              onChange={(e) => onHexChange(e.target.value)}
              onBlur={() => { setHexInput(hex); setHexError(''); }}
              aria-invalid={Boolean(hexError)}
              placeholder="#7C3AED"
              autoComplete="off"
              spellCheck={false}
            />
            {hexError && <p className="mt-1 text-xs text-red-600 dark:text-red-400" role="alert">{hexError}</p>}
          </div>
          <div>
            <span className="label" id="rgb-label">RGB (0–255)</span>
            <div className="flex gap-2" role="group" aria-labelledby="rgb-label">
              {channelField('color-r', 'R', rgbInputs.r, (v) => onRgbChange('r', v), 255)}
              {channelField('color-g', 'G', rgbInputs.g, (v) => onRgbChange('g', v), 255)}
              {channelField('color-b', 'B', rgbInputs.b, (v) => onRgbChange('b', v), 255)}
            </div>
            {rgbError && <p className="mt-1 text-xs text-red-600 dark:text-red-400" role="alert">{rgbError}</p>}
          </div>
          <div>
            <span className="label" id="hsl-label">HSL</span>
            <div className="flex gap-2" role="group" aria-labelledby="hsl-label">
              {channelField('color-h', 'H°', hslInputs.h, (v) => onHslChange('h', v), 360)}
              {channelField('color-s', 'S%', hslInputs.s, (v) => onHslChange('s', v), 100)}
              {channelField('color-l', 'L%', hslInputs.l, (v) => onHslChange('l', v), 100)}
            </div>
            {hslError && <p className="mt-1 text-xs text-red-600 dark:text-red-400" role="alert">{hslError}</p>}
          </div>
        </div>

        <div className="grid gap-2 sm:grid-cols-3">
          {formats.map((f) => (
            <div key={f.label}
              className="flex items-center justify-between gap-2 rounded-xl bg-neutral-100 px-3 py-2 dark:bg-neutral-800">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold tracking-wide opacity-60">{f.label}</p>
                <p className="truncate font-mono text-sm">{f.value}</p>
              </div>
              <CopyButton text={f.value} label="Copy" className="shrink-0 !px-3 !py-1.5" />
            </div>
          ))}
        </div>
      </section>

      <section className="panel space-y-4">
        <h2 className="font-semibold">WCAG contrast checker</h2>
        <div className="grid gap-4 sm:grid-cols-[1fr_auto_1fr] sm:items-end">
          <div>
            <label className="label" htmlFor="contrast-fg">Text color</label>
            <div className="flex items-center gap-2">
              <input id="contrast-fg" type="color" value={rgbToHex(fg)}
                onChange={(e) => setFgHex(e.target.value.toUpperCase())} />
              <input aria-label="Text color hex" className="input font-mono uppercase" value={fgHex}
                onChange={(e) => setFgHex(e.target.value)}
                onBlur={(e) => { const p = hexToRgb(e.target.value); setFgHex(p ? rgbToHex(p) : '#111827'); }}
                spellCheck={false} autoComplete="off" />
            </div>
            <button type="button" className="mt-1.5 text-xs font-medium text-violet-600 hover:underline dark:text-violet-400"
              onClick={() => setFgHex(hex)}>
              Use picked color
            </button>
          </div>
          <button type="button" aria-label="Swap text and background colors"
            className="btn-secondary mx-auto !px-3"
            onClick={() => { setFgHex(rgbToHex(bg)); setBgHex(rgbToHex(fg)); }}>
            <ArrowLeftRight className="h-4 w-4" />
          </button>
          <div>
            <label className="label" htmlFor="contrast-bg">Background color</label>
            <div className="flex items-center gap-2">
              <input id="contrast-bg" type="color" value={rgbToHex(bg)}
                onChange={(e) => setBgHex(e.target.value.toUpperCase())} />
              <input aria-label="Background color hex" className="input font-mono uppercase" value={bgHex}
                onChange={(e) => setBgHex(e.target.value)}
                onBlur={(e) => { const p = hexToRgb(e.target.value); setBgHex(p ? rgbToHex(p) : '#FFFFFF'); }}
                spellCheck={false} autoComplete="off" />
            </div>
            <button type="button" className="mt-1.5 text-xs font-medium text-violet-600 hover:underline dark:text-violet-400"
              onClick={() => setBgHex(hex)}>
              Use picked color
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-neutral-200 p-5 dark:border-neutral-800"
          style={{ backgroundColor: rgbToHex(bg), color: rgbToHex(fg) }}>
          <p className="text-2xl font-bold">Large text sample (24px+)</p>
          <p className="mt-1 text-base">
            Normal text sample — the quick brown fox jumps over the lazy dog.
          </p>
          <p className="mt-1 text-sm">Small text at 14px should stay readable too.</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <p className="text-3xl font-bold tabular-nums">{ratio.toFixed(2)}:1</p>
          <p className="text-sm opacity-70">
            {ratio >= 7
              ? 'Excellent — passes every WCAG level.'
              : ratio >= 4.5
                ? 'Good — fine for body text (AA).'
                : ratio >= 3
                  ? 'Only suitable for large text and UI elements.'
                  : 'Too low — most people will struggle to read this.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {badges.map((badge) => {
            const pass = ratio >= badge.need;
            return (
              <span key={badge.label}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium ${
                  pass
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                    : 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
                }`}>
                {pass ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
                {badge.label}: {pass ? 'Pass' : 'Fail'} (needs {badge.need}:1)
              </span>
            );
          })}
        </div>
        {(!hexToRgb(fgHex) || !hexToRgb(bgHex)) && (
          <p className="flex items-center gap-1.5 text-sm text-amber-600 dark:text-amber-400">
            <CircleAlert className="h-4 w-4" /> One hex value is incomplete — showing the last valid color.
          </p>
        )}
      </section>

      <section className="panel space-y-5">
        <div>
          <h2 className="font-semibold">Palettes from {hex}</h2>
          <p className="text-sm opacity-60">Click any swatch to copy its HEX value.</p>
        </div>
        {palettes.map((palette) => (
          <div key={palette.name}>
            <div className="mb-2 flex items-baseline gap-2">
              <h3 className="text-sm font-semibold">{palette.name}</h3>
              <span className="text-xs opacity-60">{palette.hint}</span>
            </div>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {palette.colors.map((color, i) => {
                const value = rgbToHex(color);
                const labelColor = contrastRatio(color, WHITE) >= contrastRatio(color, BLACK)
                  ? '#FFFFFF'
                  : '#111827';
                return (
                  <button
                    key={`${palette.name}-${i}-${value}`}
                    type="button"
                    onClick={() => copySwatch(color)}
                    title={`Copy ${value}`}
                    aria-label={`Copy ${value} from ${palette.name} palette`}
                    className="group flex h-20 flex-col items-start justify-end rounded-xl p-2 text-left transition hover:scale-[1.03] focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:outline-none"
                    style={{ backgroundColor: value, color: labelColor }}
                  >
                    <span className="font-mono text-xs font-semibold">{value}</span>
                    <span className="text-[11px] opacity-0 transition group-hover:opacity-80">Copy</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
