import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2, Clock, Info, KeyRound, ShieldAlert, ShieldCheck,
  Sparkles, Trash2, XCircle,
} from 'lucide-react';
import { CopyButton } from '../../components/ui/primitives';

/** The canonical example token from jwt.io (HS256, secret "your-256-bit-secret"). */
const SAMPLE =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c';

const CLAIM_DESCRIPTIONS: Record<string, string> = {
  iss: 'Issuer — who created and signed the token',
  sub: 'Subject — who the token is about (usually a user ID)',
  aud: 'Audience — who the token is intended for',
  exp: 'Expiration time — token must not be accepted after this',
  nbf: 'Not before — token must not be accepted before this',
  iat: 'Issued at — when the token was created',
  jti: 'JWT ID — unique identifier for this token',
  name: 'Full name of the subject',
  email: 'Email address',
  email_verified: 'Whether the email address is verified',
  picture: 'Profile picture URL',
  given_name: 'First / given name',
  family_name: 'Last / family name',
  nonce: 'Value tying the token to a client session (replay protection)',
  azp: 'Authorized party — the client the token was issued to',
  scope: 'Granted OAuth scopes',
  roles: 'Assigned roles',
  role: 'Assigned role',
  alg: 'Signing algorithm',
  typ: 'Token type',
  kid: 'Key ID — which key signed the token',
  cty: 'Content type (for nested JWTs)',
};

const TIME_CLAIMS = new Set(['exp', 'nbf', 'iat', 'auth_time', 'updated_at']);

type JsonObject = Record<string, unknown>;

interface Decoded {
  header: JsonObject;
  payload: JsonObject;
  signature: string;
  parts: [string, string, string];
}

function base64UrlDecodeToJson(part: string, label: string): JsonObject {
  if (!/^[A-Za-z0-9_-]*$/.test(part)) {
    throw new Error(`The ${label} contains characters that aren't valid base64url (A–Z, a–z, 0–9, -, _).`);
  }
  if (part.length % 4 === 1) {
    throw new Error(`The ${label} has an invalid base64url length — it may have been truncated when copying.`);
  }
  const b64 = part.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (part.length % 4)) % 4);
  let binary: string;
  try {
    binary = atob(b64);
  } catch {
    throw new Error(`The ${label} is not valid base64url.`);
  }
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  let text: string;
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    throw new Error(`The ${label} decoded to bytes that aren't valid UTF-8 text.`);
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error(`The ${label} decoded to text, but it isn't valid JSON: ${text.slice(0, 80)}${text.length > 80 ? '…' : ''}`);
  }
  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error(`The ${label} must be a JSON object, but it decoded to ${Array.isArray(parsed) ? 'an array' : typeof parsed}.`);
  }
  return parsed as JsonObject;
}

function decodeJwt(raw: string): Decoded {
  const token = raw.trim().replace(/^Bearer\s+/i, '').replace(/\s+/g, '');
  const parts = token.split('.');
  if (parts.length !== 3) {
    throw new Error(
      `A JWT has exactly 3 dot-separated parts (header.payload.signature) — this has ${parts.length}. ` +
      (parts.length < 3
        ? 'It may be truncated, or it might not be a JWT at all.'
        : 'Check for extra dots or a pasted URL fragment.'),
    );
  }
  const [h, p, s] = parts as [string, string, string];
  if (!h || !p) throw new Error('The header and payload parts must not be empty.');
  if (s && !/^[A-Za-z0-9_-]*$/.test(s)) {
    throw new Error('The signature contains characters that aren\'t valid base64url.');
  }
  return {
    header: base64UrlDecodeToJson(h, 'header'),
    payload: base64UrlDecodeToJson(p, 'payload'),
    signature: s,
    parts: [h, p, s],
  };
}

function numericClaim(payload: JsonObject, key: string): number | null {
  const v = payload[key];
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
}

function formatLocal(unixSeconds: number): string {
  return new Date(unixSeconds * 1000).toLocaleString(undefined, {
    weekday: 'short', year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  });
}

function formatUtc(unixSeconds: number): string {
  return `${new Date(unixSeconds * 1000).toISOString().replace('T', ' ').replace(/\.\d{3}Z$/, '')} UTC`;
}

function humanizeDuration(totalSeconds: number): string {
  const s = Math.abs(Math.round(totalSeconds));
  if (s < 60) return `${s} second${s === 1 ? '' : 's'}`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} minute${m === 1 ? '' : 's'}${s % 60 ? ` ${s % 60}s` : ''}`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} hour${h === 1 ? '' : 's'}${m % 60 ? ` ${m % 60}m` : ''}`;
  const d = Math.floor(h / 24);
  if (d < 365) return `${d} day${d === 1 ? '' : 's'}${h % 24 ? ` ${h % 24}h` : ''}`;
  const y = Math.floor(d / 365);
  return `${y} year${y === 1 ? '' : 's'}${d % 365 ? ` ${d % 365}d` : ''}`;
}

type Status = 'valid' | 'expired' | 'not-yet' | 'no-expiry';

function JsonPanel({ title, data, accent }: { title: string; data: JsonObject; accent: string }) {
  const pretty = JSON.stringify(data, null, 2);
  return (
    <div className="panel">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 className={`flex items-center gap-2 text-sm font-semibold ${accent}`}>
          <span className="h-2.5 w-2.5 rounded-full bg-current" /> {title}
        </h3>
        <CopyButton text={pretty} label="Copy JSON" />
      </div>
      <pre className="max-h-80 overflow-auto rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3 font-mono text-[13px] leading-relaxed dark:border-neutral-800 dark:bg-neutral-950">
        {pretty}
      </pre>
    </div>
  );
}

export default function JwtDecoder() {
  const [input, setInput] = useState('');
  const [now, setNow] = useState(() => Math.floor(Date.now() / 1000));

  // Tick every second while a token is present so "time remaining" stays live.
  useEffect(() => {
    if (!input.trim()) return;
    setNow(Math.floor(Date.now() / 1000));
    const id = setInterval(() => setNow(Math.floor(Date.now() / 1000)), 1000);
    return () => clearInterval(id);
  }, [input]);

  const { decoded, error } = useMemo<{ decoded: Decoded | null; error: string | null }>(() => {
    if (!input.trim()) return { decoded: null, error: null };
    try {
      return { decoded: decodeJwt(input), error: null };
    } catch (e) {
      return { decoded: null, error: e instanceof Error ? e.message : 'Could not decode that token.' };
    }
  }, [input]);

  const exp = decoded ? numericClaim(decoded.payload, 'exp') : null;
  const nbf = decoded ? numericClaim(decoded.payload, 'nbf') : null;
  const iat = decoded ? numericClaim(decoded.payload, 'iat') : null;

  const status: Status | null = !decoded
    ? null
    : nbf !== null && now < nbf
      ? 'not-yet'
      : exp !== null && now >= exp
        ? 'expired'
        : exp !== null
          ? 'valid'
          : 'no-expiry';

  const statusMeta: Record<Status, { label: string; classes: string; detail: string }> = {
    valid: {
      label: 'Valid — not expired',
      classes: 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300',
      detail: exp !== null ? `Expires in ${humanizeDuration(exp - now)} (${formatLocal(exp)} local).` : '',
    },
    expired: {
      label: 'Expired',
      classes: 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300',
      detail: exp !== null ? `Expired ${humanizeDuration(now - exp)} ago (${formatLocal(exp)} local). A server should reject this token.` : '',
    },
    'not-yet': {
      label: 'Not yet valid',
      classes: 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-300',
      detail: nbf !== null ? `Becomes valid in ${humanizeDuration(nbf - now)} (${formatLocal(nbf)} local).` : '',
    },
    'no-expiry': {
      label: 'No expiry (no exp claim)',
      classes: 'border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-900 dark:bg-sky-950/50 dark:text-sky-300',
      detail: 'This token carries no exp claim, so by itself it never expires. Servers may still reject it for other reasons.',
    },
  };

  const alg = decoded && typeof decoded.header.alg === 'string' ? decoded.header.alg : null;
  const typ = decoded && typeof decoded.header.typ === 'string' ? decoded.header.typ : null;
  const kid = decoded && typeof decoded.header.kid === 'string' ? decoded.header.kid : null;

  const renderClaimValue = (key: string, value: unknown) => {
    if (TIME_CLAIMS.has(key) && typeof value === 'number' && Number.isFinite(value)) {
      return (
        <div>
          <span className="font-mono">{value}</span>
          <div className="mt-1 flex items-start gap-1.5 text-[13px]">
            <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 opacity-50" />
            <span>
              {formatLocal(value)} <span className="opacity-50">(your time)</span>
              <br />
              <span className="opacity-70">{formatUtc(value)}</span>
              {key === 'exp' && (
                <span className={`ml-1 font-medium ${now >= value ? 'text-rose-500' : 'text-emerald-600 dark:text-emerald-400'}`}>
                  · {now >= value ? `expired ${humanizeDuration(now - value)} ago` : `${humanizeDuration(value - now)} left`}
                </span>
              )}
              {key === 'iat' && value <= now && (
                <span className="opacity-60"> · issued {humanizeDuration(now - value)} ago</span>
              )}
              {key === 'nbf' && value > now && (
                <span className="font-medium text-amber-600 dark:text-amber-400"> · starts in {humanizeDuration(value - now)}</span>
              )}
            </span>
          </div>
        </div>
      );
    }
    if (typeof value === 'string') return <span className="break-all">{value}</span>;
    return <span className="break-all font-mono text-[13px]">{JSON.stringify(value)}</span>;
  };

  return (
    <div className="space-y-5">
      <div className="panel">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-2 text-sm font-semibold">
            <KeyRound className="h-4 w-4 text-violet-500" /> Paste a JWT
          </span>
          <span className="flex-1" />
          <button type="button" className="btn-secondary" onClick={() => setInput(SAMPLE)}>
            <Sparkles className="h-4 w-4" /> Load Sample
          </button>
          <button type="button" className="btn-secondary" onClick={() => setInput('')} disabled={!input}>
            <Trash2 className="h-4 w-4" /> Clear
          </button>
        </div>

        <textarea
          className="input h-32 resize-y font-mono !text-[13px]"
          placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.signature"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          aria-label="JWT input"
        />
        <p className="mt-2 flex items-start gap-1.5 text-sm opacity-60">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
          Decoded 100% locally in your browser. Your token is never sent anywhere — no network
          requests, no storage. A leading &ldquo;Bearer &rdquo; is stripped automatically.
        </p>

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300" role="alert">
            <XCircle className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="font-semibold">Couldn&apos;t decode that token</p>
              <p className="mt-0.5 opacity-90">{error}</p>
            </div>
          </div>
        )}

        {!input.trim() && (
          <div className="mt-4 flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-neutral-200 px-4 py-10 text-center dark:border-neutral-800">
            <KeyRound className="h-9 w-9 opacity-30" />
            <p className="font-medium opacity-60">No token yet</p>
            <p className="max-w-sm text-sm opacity-50">
              Paste a JWT above — or load the well-known jwt.io sample — to inspect its header,
              claims and expiry.
            </p>
          </div>
        )}

        {decoded && (
          <>
            {/* Color-coded parts */}
            <div className="mt-4 break-all rounded-xl bg-neutral-50 px-4 py-3 font-mono text-xs leading-relaxed dark:bg-neutral-950">
              <span className="text-rose-500 dark:text-rose-400">{decoded.parts[0]}</span>
              <span className="opacity-40">.</span>
              <span className="text-violet-600 dark:text-violet-400">{decoded.parts[1]}</span>
              <span className="opacity-40">.</span>
              <span className="text-sky-600 dark:text-sky-400">{decoded.parts[2] || '(empty)'}</span>
            </div>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs font-medium">
              <span className="text-rose-500 dark:text-rose-400">● Header</span>
              <span className="text-violet-600 dark:text-violet-400">● Payload</span>
              <span className="text-sky-600 dark:text-sky-400">● Signature</span>
            </div>

            {/* Status + meta */}
            {status && (
              <div className={`mt-4 flex items-start gap-2 rounded-xl border px-4 py-3 text-sm ${statusMeta[status].classes}`} role="status">
                {status === 'valid'
                  ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
                  : status === 'no-expiry'
                    ? <Info className="mt-0.5 h-5 w-5 shrink-0" />
                    : <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" />}
                <div>
                  <p className="font-semibold">{statusMeta[status].label}</p>
                  <p className="mt-0.5 opacity-90">{statusMeta[status].detail}</p>
                </div>
              </div>
            )}

            <div className="mt-4 flex flex-wrap gap-2">
              {alg && <span className="chip">Algorithm: <strong className="font-mono">{alg}</strong></span>}
              {typ && <span className="chip">Type: <strong className="font-mono">{typ}</strong></span>}
              {kid && <span className="chip">Key ID: <strong className="max-w-[12rem] truncate font-mono">{kid}</strong></span>}
              {iat !== null && exp !== null && exp > iat && (
                <span className="chip">Lifetime: <strong>{humanizeDuration(exp - iat)}</strong></span>
              )}
              {alg?.toLowerCase() === 'none' && (
                <span className="chip !border-amber-300 text-amber-700 dark:text-amber-300">
                  <ShieldAlert className="h-4 w-4" /> Unsigned token (alg: none)
                </span>
              )}
            </div>
          </>
        )}
      </div>

      {decoded && (
        <>
          <div className="grid gap-5 lg:grid-cols-2">
            <JsonPanel title="Header" data={decoded.header} accent="text-rose-500 dark:text-rose-400" />
            <JsonPanel title="Payload" data={decoded.payload} accent="text-violet-600 dark:text-violet-400" />
          </div>

          {/* Claims table */}
          <div className="panel">
            <h3 className="mb-3 text-sm font-semibold">Claims</h3>
            {Object.keys(decoded.payload).length === 0 ? (
              <p className="text-sm opacity-60">The payload is an empty object — no claims.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[34rem] text-left text-sm">
                  <thead>
                    <tr className="border-b border-neutral-200 text-xs uppercase tracking-wide opacity-55 dark:border-neutral-800">
                      <th className="py-2 pr-4 font-semibold">Claim</th>
                      <th className="py-2 pr-4 font-semibold">Value</th>
                      <th className="py-2 font-semibold">Meaning</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(decoded.payload).map(([key, value]) => {
                      const isTime = TIME_CLAIMS.has(key) && typeof value === 'number';
                      return (
                        <tr
                          key={key}
                          className={`border-b border-neutral-100 align-top dark:border-neutral-800/60 ${
                            isTime ? 'bg-violet-500/[0.04]' : ''
                          }`}
                        >
                          <td className="py-2.5 pr-4 font-mono font-semibold text-violet-600 dark:text-violet-300">{key}</td>
                          <td className="max-w-xs py-2.5 pr-4">{renderClaimValue(key, value)}</td>
                          <td className="py-2.5 opacity-65">{CLAIM_DESCRIPTIONS[key] ?? 'Custom claim'}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
            <p className="mt-3 text-xs opacity-55">
              Highlighted rows are time claims (seconds since the Unix epoch), shown in your local
              timezone and UTC.
            </p>
          </div>

          {/* Signature */}
          <div className="panel">
            <div className="mb-2 flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-sky-600 dark:text-sky-400">
                <span className="h-2.5 w-2.5 rounded-full bg-current" /> Signature
              </h3>
              <CopyButton text={decoded.signature} label="Copy signature" />
            </div>
            {decoded.signature ? (
              <pre className="overflow-auto break-all whitespace-pre-wrap rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3 font-mono text-[13px] leading-relaxed dark:border-neutral-800 dark:bg-neutral-950">
                {decoded.signature}
              </pre>
            ) : (
              <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-300">
                Empty signature — this is an unsigned token. Any server accepting it without
                checking would trust whatever the payload says.
              </p>
            )}
            <p className="mt-3 flex items-start gap-1.5 text-sm opacity-65">
              <Info className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                Decoding is not verification. Anyone can read (and forge) a JWT&apos;s header and
                payload — trust comes from verifying the signature, which needs the secret or
                public key and must happen on the server{alg ? <> (this token claims <span className="font-mono font-medium">{alg}</span>)</> : null}.
                This tool never checks the signature and never sends your token anywhere, so treat
                the contents above as untrusted until a server verifies them.
              </span>
            </p>
          </div>
        </>
      )}
    </div>
  );
}
