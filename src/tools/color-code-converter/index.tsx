import { useMemo, useState } from 'react';
import { CalcError, ResultPanel, Stat, grid2, grid3 } from '../../components/calc';

interface Rgb { r: number; g: number; b: number }

function parseHex(text: string): Rgb | null {
  const t = text.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(t)) {
    return {
      r: parseInt(t[0] + t[0], 16), g: parseInt(t[1] + t[1], 16), b: parseInt(t[2] + t[2], 16),
    };
  }
  if (/^[0-9a-fA-F]{6}$/.test(t)) {
    return {
      r: parseInt(t.slice(0, 2), 16), g: parseInt(t.slice(2, 4), 16), b: parseInt(t.slice(4, 6), 16),
    };
  }
  return null;
}

const toHex = ({ r, g, b }: Rgb) =>
  '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();

function rgbToHslHsv({ r, g, b }: Rgb) {
  const rn = r / 255; const gn = g / 255; const bn = b / 255;
  const max = Math.max(rn, gn, bn); const min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === rn) h = ((gn - bn) / d) % 6;
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  const l = (max + min) / 2;
  const sHsl = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  const sHsv = max === 0 ? 0 : d / max;
  return { h, sHsl: sHsl * 100, l: l * 100, sHsv: sHsv * 100, v: max * 100 };
}

function rgbToCmyk({ r, g, b }: Rgb) {
  const rn = r / 255; const gn = g / 255; const bn = b / 255;
  const k = 1 - Math.max(rn, gn, bn);
  if (k === 1) return { c: 0, m: 0, y: 0, k: 100 };
  return {
    c: ((1 - rn - k) / (1 - k)) * 100,
    m: ((1 - gn - k) / (1 - k)) * 100,
    y: ((1 - bn - k) / (1 - k)) * 100,
    k: k * 100,
  };
}

const round = (n: number) => Math.round(n * 10) / 10;

export default function ColorCodeConverter() {
  const [hex, setHex] = useState('#FF0080');

  const r = useMemo(() => {
    const rgb = parseHex(hex);
    if (!rgb) return { error: 'Enter a hex color like #FF0080 or #F08.' as string | null };
    const hsl = rgbToHslHsv(rgb);
    const cmyk = rgbToCmyk(rgb);
    return {
      error: null as string | null,
      rgb,
      hexNorm: toHex(rgb),
      rgbText: `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`,
      hslText: `hsl(${round(hsl.h)}, ${round(hsl.sHsl)}%, ${round(hsl.l)}%)`,
      hsvText: `hsv(${round(hsl.h)}, ${round(hsl.sHsv)}%, ${round(hsl.v)}%)`,
      cmykText: `cmyk(${round(cmyk.c)}%, ${round(cmyk.m)}%, ${round(cmyk.y)}%, ${round(cmyk.k)}%)`,
    };
  }, [hex]);

  const setChannel = (key: keyof Rgb, v: string) => {
    const rgb = parseHex(hex) ?? { r: 0, g: 0, b: 0 };
    const n = Math.max(0, Math.min(255, Math.round(Number(v) || 0)));
    setHex(toHex({ ...rgb, [key]: n }));
  };

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className="grid items-end gap-4 sm:grid-cols-[auto_1fr]">
          <label className="block">
            <span className="label">Pick</span>
            <input
              type="color" aria-label="Color picker"
              value={r.hexNorm ?? '#000000'}
              onChange={(e) => setHex(e.target.value.toUpperCase())}
              className="h-11 w-20 cursor-pointer rounded-xl border border-neutral-300 bg-transparent dark:border-neutral-700"
            />
          </label>
          <label className="block">
            <span className="label">HEX</span>
            <input
              aria-label="HEX" value={hex} onChange={(e) => setHex(e.target.value)}
              className="input w-full font-mono uppercase" spellCheck={false} autoComplete="off"
            />
          </label>
        </div>
        {r.rgb && (
          <div className={grid3}>
            {(['r', 'g', 'b'] as const).map((key) => (
              <label key={key} className="block">
                <span className="label">{key.toUpperCase()} (0–255)</span>
                <input
                  type="number" min="0" max="255" aria-label={key.toUpperCase()}
                  value={r.rgb![key]} onChange={(e) => setChannel(key, e.target.value)}
                  className="input w-full"
                />
              </label>
            ))}
          </div>
        )}
      </div>
      <CalcError message={r.error} />
      {!r.error && r.hexNorm && (
        <ResultPanel copyText={`HEX: ${r.hexNorm}\nRGB: ${r.rgbText}\nHSL: ${r.hslText}\nHSV: ${r.hsvText}\nCMYK: ${r.cmykText}`}>
          <div
            className="flex h-28 items-end rounded-2xl p-4"
            style={{ background: r.hexNorm }}
            aria-label={`Color preview ${r.hexNorm}`}
          >
            <span className="rounded-lg bg-black/45 px-2 py-1 font-mono text-sm font-bold text-white">{r.hexNorm}</span>
          </div>
          <div className={grid2}>
            <Stat label="HEX" value={r.hexNorm} />
            <Stat label="RGB" value={r.rgbText!} />
            <Stat label="HSL" value={r.hslText!} />
            <Stat label="HSV / HSB" value={r.hsvText!} />
          </div>
          <Stat label="CMYK (print)" value={r.cmykText!} sub="Naive conversion — print profiles will shift colors" />
        </ResultPanel>
      )}
    </div>
  );
}
