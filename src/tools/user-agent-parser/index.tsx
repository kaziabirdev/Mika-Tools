import { useMemo, useState } from 'react';
import { Stat } from '../../components/calc';
import { TextIO } from '../../components/texttool';

const SAMPLE = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

function parse(ua: string) {
  const browser = ((): [string, string] => {
    let m: RegExpExecArray | null;
    if ((m = /Edg(?:A|iOS)?\/([\d.]+)/.exec(ua))) return ['Microsoft Edge', m[1]];
    if ((m = /OPR\/([\d.]+)/.exec(ua))) return ['Opera', m[1]];
    if ((m = /SamsungBrowser\/([\d.]+)/.exec(ua))) return ['Samsung Internet', m[1]];
    if ((m = /Firefox\/([\d.]+)/.exec(ua))) return ['Firefox', m[1]];
    if ((m = /CriOS\/([\d.]+)/.exec(ua))) return ['Chrome (iOS)', m[1]];
    if ((m = /Chrome\/([\d.]+)/.exec(ua))) return ['Chrome', m[1]];
    if ((m = /Version\/([\d.]+).*Safari\//.exec(ua))) return ['Safari', m[1]];
    if ((m = /MSIE ([\d.]+)/.exec(ua))) return ['Internet Explorer', m[1]];
    if (/Trident\//.test(ua)) return ['Internet Explorer', '11'];
    return ['Unknown', ''];
  })();
  const os = ((): string => {
    let m: RegExpExecArray | null;
    if ((m = /Windows NT ([\d.]+)/.exec(ua)))
      return m[1] === '10.0' ? 'Windows 10 / 11 (NT 10.0)' : `Windows (NT ${m[1]})`;
    if ((m = /Android ([\d.]+)/.exec(ua))) return `Android ${m[1]}`;
    if ((m = /(?:iPhone|iPad|iPod).*OS ([\d_]+)/.exec(ua)))
      return `iOS ${m[1].replace(/_/g, '.')}`;
    if ((m = /Mac OS X ([\d_]+)/.exec(ua))) return `macOS ${m[1].replace(/_/g, '.')}`;
    if (/CrOS/.test(ua)) return 'ChromeOS';
    if (/Linux/.test(ua)) return 'Linux';
    return 'Unknown';
  })();
  const device = /iPad|Tablet/.test(ua) ? 'Tablet'
    : /Mobi|iPhone|Android.*Mobile/.test(ua) ? 'Mobile'
    : /bot|crawler|spider/i.test(ua) ? 'Bot / crawler' : 'Desktop';
  const engine = /Gecko\/\d/.test(ua) && /Firefox/.test(ua) ? 'Gecko'
    : /AppleWebKit/.test(ua) ? (/Chrome|Edg|OPR/.test(ua) ? 'Blink (WebKit-derived)' : 'WebKit')
    : /Trident/.test(ua) ? 'Trident' : 'Unknown';
  const arch = /Win64|x64|amd64/i.test(ua) ? '64-bit (x64)'
    : /arm64|aarch64/i.test(ua) ? 'ARM64' : /Win32|i686/i.test(ua) ? '32-bit' : 'Not stated';
  return { browser: browser[0], version: browser[1], os, device, engine, arch };
}

export default function UserAgentParser() {
  const [input, setInput] = useState(SAMPLE);
  const r = useMemo(() => parse(input.trim()), [input]);
  const output = input.trim()
    ? `Browser: ${r.browser}${r.version ? ' ' + r.version : ''}\nOS: ${r.os}\n` +
      `Device: ${r.device}\nEngine: ${r.engine}\nArchitecture: ${r.arch}`
    : '';

  return (
    <div className="space-y-5">
      <TextIO input={input} onInput={setInput} output={output} sample={SAMPLE} mono
        inputLabel="User-Agent string" outputLabel="Parsed fields"
        downloadName="user-agent.txt" stats={r.browser}
        extraActions={
          <button type="button" className="btn-secondary"
            onClick={() => setInput(navigator.userAgent)}>Use my browser</button>
        } />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Stat hero label="Browser" value={r.browser} sub={r.version ? `Version ${r.version}` : ''} />
        <Stat label="Operating system" value={r.os} />
        <Stat label="Device type" value={r.device} />
        <Stat label="Rendering engine" value={r.engine} />
        <Stat label="Architecture" value={r.arch} />
      </div>
      <p className="text-sm opacity-70">
        User-Agent strings can be spoofed and modern browsers freeze parts of them (Windows 11
        still reports NT 10.0). Treat this as a hint, not proof — prefer feature detection.
      </p>
    </div>
  );
}
