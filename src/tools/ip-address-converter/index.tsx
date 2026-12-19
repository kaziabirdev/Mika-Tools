import { useMemo, useState } from 'react';
import { ErrorBox, Field, Stat } from '../../components/devtool';

function parseIp(s: string): number | null {
  const parts = s.trim().split('.');
  if (parts.length !== 4) return null;
  let n = 0;
  for (const p of parts) {
    if (!/^\d{1,3}$/.test(p)) return null;
    const v = Number(p);
    if (v > 255) return null;
    n = n * 256 + v;
  }
  return n;
}
const toIp = (n: number) => [24, 16, 8, 0].map((s) => Math.floor(n / 2 ** s) % 256).join('.');

export default function IpAddressConverter() {
  const [input, setInput] = useState('192.168.1.10/24');
  const result = useMemo(() => {
    const [addr, prefixStr] = input.trim().split('/');
    const ip = parseIp(addr ?? '');
    if (ip === null) return { error: 'Enter an IPv4 address like 192.168.1.10, optionally with /prefix (0–32).' };
    const prefix = prefixStr === undefined ? 32 : Number(prefixStr);
    if (!Number.isInteger(prefix) || prefix < 0 || prefix > 32) return { error: 'Prefix must be an integer from 0 to 32.' };
    const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
    const network = (ip & mask) >>> 0;
    const broadcast = (network | (~mask >>> 0)) >>> 0;
    const total = 2 ** (32 - prefix);
    const usable = prefix >= 31 ? total : total - 2;
    return {
      error: '', ip, prefix,
      rows: [
        ['IPv4 address', toIp(ip)],
        ['Integer (decimal)', String(ip)],
        ['Hexadecimal', '0x' + ip.toString(16).toUpperCase().padStart(8, '0')],
        ['Binary', ip.toString(2).padStart(32, '0').replace(/(.{8})(?=.)/g, '$1.')],
        ['Subnet mask', toIp(mask)],
        ['Network address', `${toIp(network)}/${prefix}`],
        ['Broadcast address', toIp(broadcast)],
        ['First usable host', prefix >= 31 ? toIp(network) : toIp(network + 1)],
        ['Last usable host', prefix >= 31 ? toIp(broadcast) : toIp(broadcast - 1)],
        ['Total addresses', total.toLocaleString()],
        ['Usable hosts', usable.toLocaleString()],
      ] as [string, string][],
    };
  }, [input]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <Field label="IPv4 address (optional /CIDR prefix)" hint="Examples: 192.168.1.10 · 10.0.0.5/8 · 172.16.0.1/12">
          <input aria-label="IPv4 address" className="input max-w-md font-mono text-lg" value={input} onChange={(e) => setInput(e.target.value)} />
        </Field>
        <ErrorBox message={result.error} />
      </div>
      {result.rows && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {result.rows.map(([k, v]) => <Stat key={k} label={k} value={v} />)}
        </div>
      )}
    </div>
  );
}
