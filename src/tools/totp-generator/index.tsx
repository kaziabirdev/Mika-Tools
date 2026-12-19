import { useEffect, useState } from 'react';
import { CalcError, NumField, SelectField, Stat } from '../../components/calc';
import { CopyButton } from '../../components/ui/primitives';

const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
function base32Decode(input: string): Uint8Array | null {
  const clean = input.toUpperCase().replace(/[\s=-]/g, '');
  if (!clean || /[^A-Z2-7]/.test(clean)) return null;
  let bits = 0, value = 0;
  const out: number[] = [];
  for (const ch of clean) {
    value = (value << 5) | B32.indexOf(ch);
    bits += 5;
    if (bits >= 8) { out.push((value >>> (bits - 8)) & 0xff); bits -= 8; }
  }
  return new Uint8Array(out);
}

/** RFC 4226 HOTP / RFC 6238 TOTP with HMAC-SHA-1 via WebCrypto. */
async function hotp(secret: Uint8Array, counter: number, digits: number): Promise<string> {
  const msg = new DataView(new ArrayBuffer(8));
  msg.setBigUint64(0, BigInt(counter));
  const key = await crypto.subtle.importKey('raw', secret as BufferSource, { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, msg.buffer));
  const offset = sig[sig.length - 1] & 0x0f;
  const code = ((sig[offset] & 0x7f) << 24) | (sig[offset + 1] << 16) | (sig[offset + 2] << 8) | sig[offset + 3];
  return String(code % 10 ** digits).padStart(digits, '0');
}

export default function TotpGenerator() {
  // RFC 6238 test secret: ASCII "12345678901234567890" in Base32.
  const [secret, setSecret] = useState('GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ');
  const [digits, setDigits] = useState<'6' | '8'>('6');
  const [period, setPeriod] = useState('30');
  const [override, setOverride] = useState('');
  const [code, setCode] = useState('');
  const [remaining, setRemaining] = useState(30);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const tick = async () => {
      const key = base32Decode(secret);
      const p = Math.max(5, Math.min(300, Number(period) || 30));
      if (!key || key.length === 0) {
        if (!cancelled) { setError('Secret must be valid Base32 (A–Z, 2–7). Spaces and dashes are ignored.'); setCode(''); }
        return;
      }
      const overrideNum = override.trim() === '' ? null : Number(override);
      if (overrideNum !== null && (!Number.isFinite(overrideNum) || overrideNum < 0)) {
        if (!cancelled) { setError('Test time must be a Unix timestamp in seconds (0 or more).'); setCode(''); }
        return;
      }
      const nowSec = overrideNum ?? Date.now() / 1000;
      try {
        const c = await hotp(key, Math.floor(nowSec / p), Number(digits));
        if (!cancelled) {
          setCode(c); setError(null);
          setRemaining(Math.ceil(p - (nowSec % p)));
        }
      } catch {
        if (!cancelled) setError('WebCrypto is unavailable here — TOTP needs a secure (HTTPS) page.');
      }
    };
    tick();
    const id = setInterval(tick, 500);
    return () => { cancelled = true; clearInterval(id); };
  }, [secret, digits, period, override]);

  const p = Math.max(5, Math.min(300, Number(period) || 30));

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <label className="block">
          <span className="label">Secret key (Base32)</span>
          <input aria-label="Secret key (Base32)" className="input w-full font-mono" value={secret}
            onChange={(e) => setSecret(e.target.value)} autoComplete="off" spellCheck={false} />
        </label>
        <div className="grid gap-4 sm:grid-cols-3">
          <SelectField label="Digits" value={digits} onChange={setDigits}
            options={[{ value: '6', label: '6 digits' }, { value: '8', label: '8 digits' }]} />
          <NumField label="Period" value={period} onChange={setPeriod} suffix="sec" min="5" />
          <NumField label="Test at Unix time (optional)" value={override} onChange={setOverride} placeholder="e.g. 59" min="0" />
        </div>
        <CalcError message={error} />
        <p className="text-sm opacity-70">
          Pre-filled with the RFC 6238 test secret — set “Test at Unix time” to 59 with 8 digits and the code is
          94287082, exactly as the RFC specifies. Your real secret never leaves this device; treat it like a password.
        </p>
      </div>
      {code && (
        <div className="panel space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Stat hero label={override.trim() ? 'Code at test time' : 'Current code'} value={code}
              sub={override.trim() ? 'Deterministic — same input, same code' : `Refreshes in ${remaining}s`} />
            <Stat label="Counter" value={String(Math.floor((override.trim() ? Number(override) : Date.now() / 1000) / p))}
              sub={`floor(unix time / ${p})`} />
          </div>
          {!override.trim() && (
            <div className="h-2 overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800" role="progressbar"
              aria-valuenow={remaining} aria-valuemin={0} aria-valuemax={p} aria-label="Seconds until next code">
              <div className="h-full bg-gradient-to-r from-pink-600 to-violet-600 transition-all duration-500"
                style={{ width: `${(remaining / p) * 100}%` }} />
            </div>
          )}
          <div className="flex justify-end"><CopyButton text={code} label="Copy code" /></div>
        </div>
      )}
    </div>
  );
}
