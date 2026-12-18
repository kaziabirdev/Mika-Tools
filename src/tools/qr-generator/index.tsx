import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  CircleAlert, Download, Eraser, Eye, EyeOff, Link2, QrCode, Sparkles, Type, Wifi,
} from 'lucide-react';
import { CopyButton, useToast } from '../../components/ui/primitives';
import { downloadBlob, downloadText } from '../../lib/utils';

type Tab = 'url' | 'text' | 'wifi';
type Encryption = 'WPA' | 'WEP' | 'nopass';
type EcLevel = 'L' | 'M' | 'Q' | 'H';

/** Escape the characters that are special in the WIFI: QR payload format. */
function escapeWifi(value: string): string {
  return value.replace(/([\\;,:"])/g, '\\$1');
}

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const m = hex.match(/^#?([0-9a-f]{6})$/i);
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function luminance(hex: string): number {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0;
  const channel = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * channel(rgb.r) + 0.7152 * channel(rgb.g) + 0.0722 * channel(rgb.b);
}

function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Color picker + hex text field; only complete #RRGGBB values propagate up. */
function ColorField({
  id, label, value, fallback, onChange,
}: {
  id: string;
  label: string;
  value: string;
  fallback: string;
  onChange: (hex: string) => void;
}) {
  const [text, setText] = useState(value);
  useEffect(() => { setText(value); }, [value]);
  const invalid = !hexToRgb(text);
  return (
    <div>
      <label className="label" htmlFor={id}>{label}</label>
      <div className="flex items-center gap-2">
        <input id={id} type="color" value={value} onChange={(e) => onChange(e.target.value)} />
        <input
          aria-label={`${label} hex`}
          aria-invalid={invalid}
          className="input font-mono uppercase"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            if (hexToRgb(e.target.value)) onChange(e.target.value.toLowerCase());
          }}
          onBlur={() => setText(value)}
          spellCheck={false}
          autoComplete="off"
        />
      </div>
      {invalid && (
        <p className="mt-1 text-xs text-red-600 dark:text-red-400" role="alert">
          Enter a full hex color like {fallback.toUpperCase()}.
        </p>
      )}
    </div>
  );
}

const EC_LABELS: Record<EcLevel, string> = {
  L: 'L — Low (~7% recovery)',
  M: 'M — Medium (~15%)',
  Q: 'Q — Quartile (~25%)',
  H: 'H — High (~30%, best for print/logos)',
};

export default function QrGenerator() {
  const toast = useToast();
  const [tab, setTab] = useState<Tab>('url');
  const [url, setUrl] = useState('');
  const [text, setText] = useState('');
  const [ssid, setSsid] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [encryption, setEncryption] = useState<Encryption>('WPA');
  const [hidden, setHidden] = useState(false);
  const [fg, setFg] = useState('#111827');
  const [bg, setBg] = useState('#ffffff');
  const [size, setSize] = useState(512);
  const [ecLevel, setEcLevel] = useState<EcLevel>('M');
  const [pngUrl, setPngUrl] = useState('');
  const [svg, setSvg] = useState('');
  const [genError, setGenError] = useState('');

  const payload = useMemo(() => {
    if (tab === 'url') return url.trim();
    if (tab === 'text') return text.trim() ? text : '';
    if (!ssid.trim()) return '';
    const parts = [`WIFI:T:${encryption}`, `S:${escapeWifi(ssid)}`];
    if (encryption !== 'nopass') parts.push(`P:${escapeWifi(password)}`);
    if (hidden) parts.push('H:true');
    return `${parts.join(';')};;`;
  }, [tab, url, text, ssid, password, encryption, hidden]);

  const displayPayload = useMemo(() => {
    if (tab !== 'wifi' || !payload) return payload;
    return payload.replace(/P:(?:\\.|[^;])*/, 'P:••••••••');
  }, [tab, payload]);

  const ratio = contrastRatio(fg, bg);
  const lowContrast = ratio < 3;
  const inverted = luminance(fg) > luminance(bg);

  useEffect(() => {
    let cancelled = false;
    if (!payload) {
      setPngUrl('');
      setSvg('');
      setGenError('');
      return;
    }
    const options = {
      errorCorrectionLevel: ecLevel,
      margin: 2,
      color: { dark: fg, light: bg },
    } as const;
    Promise.all([
      QRCode.toDataURL(payload, { ...options, width: size }),
      QRCode.toString(payload, { ...options, type: 'svg' as const }),
    ])
      .then(([png, svgText]) => {
        if (cancelled) return;
        setPngUrl(png);
        setSvg(svgText);
        setGenError('');
      })
      .catch(() => {
        if (cancelled) return;
        setPngUrl('');
        setSvg('');
        setGenError(
          'That content is too long to fit in a QR code at this error-correction level. Shorten it or choose a lower level (L).',
        );
      });
    return () => { cancelled = true; };
  }, [payload, fg, bg, size, ecLevel]);

  const downloadPng = () => {
    if (!pngUrl) return;
    const base64 = pngUrl.split(',')[1] ?? '';
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    downloadBlob(new Blob([bytes], { type: 'image/png' }), 'qr-code.png');
    toast('PNG downloaded');
  };

  const downloadSvg = () => {
    if (!svg) return;
    downloadText(svg, 'qr-code.svg', 'image/svg+xml;charset=utf-8');
    toast('SVG downloaded');
  };

  const loadSample = () => {
    setTab('url');
    setUrl('https://example.com');
    toast('Sample URL loaded');
  };

  const clear = () => {
    setUrl('');
    setText('');
    setSsid('');
    setPassword('');
    setShowPassword(false);
    setEncryption('WPA');
    setHidden(false);
    setFg('#111827');
    setBg('#ffffff');
    setSize(512);
    setEcLevel('M');
    setTab('url');
  };

  const emptyHint =
    tab === 'url'
      ? 'Enter a URL to generate its QR code.'
      : tab === 'text'
        ? 'Type some text to generate its QR code.'
        : 'Enter your Wi-Fi network name (SSID) to generate a join code.';

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
      <div className="space-y-5">
        <section className="panel space-y-4">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="QR code type">
            {(
              [
                ['url', 'URL', Link2],
                ['text', 'Text', Type],
                ['wifi', 'Wi-Fi', Wifi],
              ] as [Tab, string, typeof Link2][]
            ).map(([value, label, Icon]) => (
              <button key={value} type="button" role="tab" aria-selected={tab === value}
                className={`chip ${tab === value ? 'chip-active' : ''}`}
                onClick={() => setTab(value)}>
                <Icon className="h-4 w-4" /> {label}
              </button>
            ))}
          </div>

          {tab === 'url' && (
            <div>
              <label className="label" htmlFor="qr-url">Website URL</label>
              <input
                id="qr-url"
                className="input"
                type="url"
                inputMode="url"
                placeholder="https://example.com"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                autoComplete="off"
                spellCheck={false}
              />
              {url.trim() && !/^[a-z][a-z0-9+.-]*:/i.test(url.trim()) && (
                <p className="mt-1.5 flex items-start gap-1.5 text-sm text-amber-600 dark:text-amber-400">
                  <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
                  No scheme (https://) — some scanners may treat this as plain text instead of a link.
                </p>
              )}
            </div>
          )}

          {tab === 'text' && (
            <div>
              <label className="label" htmlFor="qr-text">Text</label>
              <textarea
                id="qr-text"
                className="input min-h-28"
                placeholder="Any text — a note, contact details, a code…"
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
              <p className="mt-1 text-xs opacity-60">{text.length} characters</p>
            </div>
          )}

          {tab === 'wifi' && (
            <div className="space-y-4">
              <div>
                <label className="label" htmlFor="qr-ssid">Network name (SSID)</label>
                <input id="qr-ssid" className="input" placeholder="MyHomeWiFi"
                  value={ssid} onChange={(e) => setSsid(e.target.value)}
                  autoComplete="off" spellCheck={false} />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="qr-encryption">Security</label>
                  <select id="qr-encryption" className="input" value={encryption}
                    onChange={(e) => setEncryption(e.target.value as Encryption)}>
                    <option value="WPA">WPA / WPA2 / WPA3</option>
                    <option value="WEP">WEP</option>
                    <option value="nopass">None (open network)</option>
                  </select>
                </div>
                <div>
                  <label className="label" htmlFor="qr-wifi-password">Password</label>
                  <div className="relative">
                    <input
                      id="qr-wifi-password"
                      className="input pr-11"
                      type={showPassword ? 'text' : 'password'}
                      placeholder={encryption === 'nopass' ? 'Not needed' : 'Wi-Fi password'}
                      value={password}
                      disabled={encryption === 'nopass'}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete="off"
                      spellCheck={false}
                    />
                    <button type="button"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      disabled={encryption === 'nopass'}
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute top-1/2 right-2 -translate-y-1/2 rounded-lg p-1.5 opacity-60 hover:opacity-100 disabled:opacity-30">
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              </div>
              <label className="flex cursor-pointer items-center gap-2 text-sm">
                <input type="checkbox" checked={hidden} onChange={(e) => setHidden(e.target.checked)}
                  className="h-4 w-4 accent-violet-600" />
                Hidden network (SSID is not broadcast)
              </label>
              <p className="text-xs opacity-60">
                The password is only encoded into the QR code on this device — it is never sent anywhere.
                Anyone who scans the code can join the network, so share it carefully.
              </p>
            </div>
          )}
        </section>

        <section className="panel space-y-4">
          <h2 className="font-semibold">Appearance</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <ColorField id="qr-fg" label="Foreground (modules)" value={fg} fallback="#111827" onChange={setFg} />
            <ColorField id="qr-bg" label="Background" value={bg} fallback="#ffffff" onChange={setBg} />
            <div>
              <label className="label" htmlFor="qr-size">PNG size</label>
              <select id="qr-size" className="input" value={size}
                onChange={(e) => setSize(Number(e.target.value))}>
                <option value={256}>256 × 256 px</option>
                <option value={512}>512 × 512 px</option>
                <option value={1024}>1024 × 1024 px</option>
                <option value={2048}>2048 × 2048 px</option>
              </select>
            </div>
            <div>
              <label className="label" htmlFor="qr-ec">Error correction</label>
              <select id="qr-ec" className="input" value={ecLevel}
                onChange={(e) => setEcLevel(e.target.value as EcLevel)}>
                {(Object.keys(EC_LABELS) as EcLevel[]).map((level) => (
                  <option key={level} value={level}>{EC_LABELS[level]}</option>
                ))}
              </select>
            </div>
          </div>
          {(lowContrast || inverted) && (
            <p className="flex items-start gap-1.5 text-sm text-amber-600 dark:text-amber-400" role="alert">
              <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
              {lowContrast
                ? `Contrast is only ${ratio.toFixed(2)}:1 — many scanners will fail to read this. Use a much darker foreground on a light background.`
                : 'The foreground is lighter than the background. Inverted QR codes fail on many scanners — dark modules on a light background scan best.'}
            </p>
          )}
          {!lowContrast && !inverted && (
            <p className="text-xs opacity-60">Contrast ratio {ratio.toFixed(2)}:1 — good for scanning.</p>
          )}
        </section>

        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-secondary" onClick={loadSample}>
            <Sparkles className="h-4 w-4" /> Load Sample
          </button>
          <button type="button" className="btn-secondary" onClick={clear}>
            <Eraser className="h-4 w-4" /> Clear
          </button>
        </div>
      </div>

      <section className="panel h-fit space-y-4 lg:sticky lg:top-4">
        <h2 className="font-semibold">Preview</h2>
        {pngUrl ? (
          <>
            <div className="flex justify-center rounded-2xl border border-neutral-200 p-4 dark:border-neutral-800"
              style={{ backgroundColor: hexToRgb(bg) ? bg : '#ffffff' }}>
              <img src={pngUrl} alt="Generated QR code" className="h-56 w-56 max-w-full" />
            </div>
            <div>
              <span className="label">Encoded content</span>
              <p className="rounded-xl bg-neutral-100 px-3 py-2 font-mono text-xs break-all dark:bg-neutral-800">
                {displayPayload}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" className="btn-primary" onClick={downloadPng}>
                <Download className="h-4 w-4" /> PNG
              </button>
              <button type="button" className="btn-secondary" onClick={downloadSvg} disabled={!svg}>
                <Download className="h-4 w-4" /> SVG
              </button>
            </div>
            <CopyButton text={payload} label="Copy content" className="w-full" />
          </>
        ) : (
          <div className="flex flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-neutral-300 px-4 py-12 text-center dark:border-neutral-700">
            <QrCode className="h-10 w-10 opacity-30" aria-hidden />
            <p className="text-sm opacity-70">{genError || emptyHint}</p>
          </div>
        )}
        {genError && pngUrl && (
          <p className="text-sm text-red-600 dark:text-red-400" role="alert">{genError}</p>
        )}
      </section>
    </div>
  );
}
