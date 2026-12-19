import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { CopyButton, DownloadButton, Dropzone } from './ui/primitives';
import { ErrorBox, Field, OutputPanel, Stat } from './devtool';
import { canvasToBlob, downloadBlob, loadImage } from '../lib/utils';

/* Shared primitives + components for Batch 22 (developer + design tools). */

export const b64url = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const hexOf = (bytes: Uint8Array) => [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
export const randomBytes = (n: number) => crypto.getRandomValues(new Uint8Array(n));

function Panel({ children }: { children: ReactNode }) {
  return <div className="panel space-y-4">{children}</div>;
}
function Note({ children }: { children: ReactNode }) {
  return <p className="text-sm opacity-70">{children}</p>;
}
function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 accent-violet-600" />
      {label}
    </label>
  );
}
const grid2 = 'grid gap-4 sm:grid-cols-2';

/* ---------------- 1. OAuth PKCE ---------------- */
export function PkceGenerator() {
  const [verifier, setVerifier] = useState('dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk');
  const [length, setLength] = useState(64);
  const [challenge, setChallenge] = useState('');
  const valid = /^[A-Za-z0-9\-._~]{43,128}$/.test(verifier);
  useEffect(() => {
    let live = true;
    if (!valid) { setChallenge(''); return; }
    crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))
      .then((d) => { if (live) setChallenge(b64url(new Uint8Array(d))); });
    return () => { live = false; };
  }, [verifier, valid]);
  const generate = () => setVerifier(b64url(randomBytes(Math.ceil((length * 3) / 4))).slice(0, length));
  return (
    <div className="space-y-4">
      <Panel>
        <Note>PKCE (RFC 7636) for OAuth 2.0 public clients. The sample verifier below is the RFC 7636 Appendix B test vector — generate your own before use. Everything is computed locally.</Note>
        <Field label="Code verifier" hint="43–128 characters: A–Z a–z 0–9 - . _ ~">
          <input aria-label="Code verifier" className="input font-mono text-sm" value={verifier} onChange={(e) => setVerifier(e.target.value.trim())} />
        </Field>
        {!valid && <ErrorBox message="Verifier must be 43–128 characters from A–Z a–z 0–9 - . _ ~" />}
        <div className="flex flex-wrap items-end gap-3">
          <Field label="New verifier length">
            <input aria-label="Verifier length" type="number" min={43} max={128} className="input w-28" value={length}
              onChange={(e) => setLength(Math.max(43, Math.min(128, Number(e.target.value) || 43)))} />
          </Field>
          <button type="button" className="btn-primary" onClick={generate}>Generate verifier</button>
        </div>
        <div className={grid2}>
          <Stat label="Code challenge (S256)" value={challenge || '—'} />
          <Stat label="Challenge method" value="S256" />
        </div>
        <div className="flex flex-wrap gap-2">
          <CopyButton text={verifier} label="Copy verifier" />
          <CopyButton text={challenge} label="Copy challenge" />
        </div>
        <Note>Send <code>code_challenge</code> + <code>code_challenge_method=S256</code> in the authorization request; send the verifier only to the token endpoint.</Note>
      </Panel>
    </div>
  );
}

/* ---------------- 2. API key generator ---------------- */
const B62 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
function base62(bytes: Uint8Array): string {
  // Rejection sampling: 248 = 62*4, discard bytes >= 248 to avoid modulo bias.
  let out = '';
  const pool = [...bytes];
  while (out.length < bytes.length) {
    if (!pool.length) pool.push(...randomBytes(32));
    const b = pool.shift()!;
    if (b < 248) out += B62[b % 62];
  }
  return out;
}
export function ApiKeyGenerator() {
  const [prefix, setPrefix] = useState('mika_live_');
  const [format, setFormat] = useState<'base62' | 'hex' | 'base64url'>('base62');
  const [bytes, setBytes] = useState(24);
  const [count, setCount] = useState(5);
  const [keys, setKeys] = useState<string[]>([]);
  const generate = () => {
    const clean = prefix.replace(/[^A-Za-z0-9_-]/g, '');
    setKeys(Array.from({ length: Math.max(1, Math.min(100, count)) }, () => {
      const raw = randomBytes(bytes);
      const body = format === 'hex' ? hexOf(raw) : format === 'base64url' ? b64url(raw) : base62(raw);
      return clean + body;
    }));
  };
  useEffect(generate, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="space-y-4">
      <Panel>
        <Note>Keys are generated with <code>crypto.getRandomValues</code> in your browser and never transmitted. Store only a hash (e.g. SHA-256) of each key on your server.</Note>
        <div className="grid gap-4 sm:grid-cols-4">
          <Field label="Prefix"><input aria-label="Key prefix" className="input font-mono" value={prefix} onChange={(e) => setPrefix(e.target.value)} /></Field>
          <Field label="Format">
            <select aria-label="Key format" className="input" value={format} onChange={(e) => setFormat(e.target.value as typeof format)}>
              <option value="base62">Base62 (A–Z a–z 0–9)</option><option value="hex">Hex</option><option value="base64url">Base64url</option>
            </select>
          </Field>
          <Field label="Random bytes"><input aria-label="Random bytes" type="number" min={8} max={64} className="input" value={bytes} onChange={(e) => setBytes(Math.max(8, Math.min(64, Number(e.target.value) || 24)))} /></Field>
          <Field label="How many"><input aria-label="Key count" type="number" min={1} max={100} className="input" value={count} onChange={(e) => setCount(Number(e.target.value) || 1)} /></Field>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" className="btn-primary" onClick={generate}>Generate keys</button>
          <span className="text-sm opacity-70">{bytes * 8} bits of entropy per key</span>
        </div>
      </Panel>
      <OutputPanel label="API keys" value={keys.join('\n')} downloadName="api-keys.txt" />
    </div>
  );
}

/* ---------------- 3. Webhook signature tester ---------------- */
export function WebhookSignatureTester() {
  const [secret, setSecret] = useState('key');
  const [payload, setPayload] = useState('The quick brown fox jumps over the lazy dog');
  const [algo, setAlgo] = useState<'SHA-1' | 'SHA-256' | 'SHA-512'>('SHA-256');
  const [expected, setExpected] = useState('sha256=f7bc83f430538424b13298e6aa6fb143ef4d59a14946175997479dbc2d1a3cd8');
  const [sig, setSig] = useState('');
  useEffect(() => {
    let live = true;
    (async () => {
      const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: algo }, false, ['sign']);
      const mac = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload));
      if (live) setSig(hexOf(new Uint8Array(mac)));
    })().catch(() => live && setSig(''));
    return () => { live = false; };
  }, [secret, payload, algo]);
  const cleaned = expected.trim().replace(/^sha(1|256|512)=/i, '').toLowerCase();
  const match = sig !== '' && cleaned === sig;
  return (
    <div className="space-y-4">
      <Panel>
        <Note>Verify HMAC webhook signatures (GitHub/Stripe-style) locally. The defaults are the classic HMAC test vector. Paste the <em>raw</em> request body exactly as received — re-serialised JSON will not match.</Note>
        <div className={grid2}>
          <Field label="Signing secret"><input aria-label="Signing secret" className="input font-mono text-sm" value={secret} onChange={(e) => setSecret(e.target.value)} /></Field>
          <Field label="Algorithm">
            <select aria-label="HMAC algorithm" className="input" value={algo} onChange={(e) => setAlgo(e.target.value as typeof algo)}>
              <option>SHA-256</option><option>SHA-1</option><option>SHA-512</option>
            </select>
          </Field>
        </div>
        <Field label="Raw payload"><textarea aria-label="Raw payload" className="input min-h-28 font-mono text-sm" value={payload} onChange={(e) => setPayload(e.target.value)} /></Field>
        <Field label="Expected signature (hex, optional sha256= prefix)"><input aria-label="Expected signature" className="input font-mono text-sm" value={expected} onChange={(e) => setExpected(e.target.value)} /></Field>
        <Stat label={`Computed HMAC-${algo.replace('SHA-', 'SHA')} (hex)`} value={sig || '—'} />
        <p role="status" className={`rounded-xl px-4 py-3 text-sm font-semibold ${match ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300' : 'bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300'}`}>
          {match ? '✓ Valid signature — payload matches the secret.' : '✗ Signature does not match.'}
        </p>
        <CopyButton text={sig} label="Copy computed signature" />
      </Panel>
    </div>
  );
}

/* ---------------- 4+5. curl / fetch builders ---------------- */
function useRequest() {
  const [method, setMethod] = useState('POST');
  const [url, setUrl] = useState('https://api.example.com/users');
  const [headers, setHeaders] = useState('Content-Type: application/json\nAuthorization: Bearer YOUR_TOKEN');
  const [body, setBody] = useState('{\n  "name": "Kazi",\n  "role": "admin"\n}');
  const headerPairs = headers.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => {
    const i = l.indexOf(':');
    return i > 0 ? [l.slice(0, i).trim(), l.slice(i + 1).trim()] as const : null;
  }).filter((x): x is readonly [string, string] => !!x);
  return { method, setMethod, url, setUrl, headers, setHeaders, body, setBody, headerPairs };
}
function RequestFields({ r }: { r: ReturnType<typeof useRequest> }) {
  const hasBody = !['GET', 'HEAD'].includes(r.method);
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-[10rem_1fr]">
        <Field label="Method">
          <select aria-label="HTTP method" className="input" value={r.method} onChange={(e) => r.setMethod(e.target.value)}>
            {['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'].map((m) => <option key={m}>{m}</option>)}
          </select>
        </Field>
        <Field label="URL"><input aria-label="Request URL" className="input font-mono text-sm" value={r.url} onChange={(e) => r.setUrl(e.target.value)} /></Field>
      </div>
      <Field label="Headers (one per line, Name: value)"><textarea aria-label="Request headers" className="input min-h-20 font-mono text-sm" value={r.headers} onChange={(e) => r.setHeaders(e.target.value)} /></Field>
      {hasBody && <Field label="Request body"><textarea aria-label="Request body" className="input min-h-28 font-mono text-sm" value={r.body} onChange={(e) => r.setBody(e.target.value)} /></Field>}
    </>
  );
}
const shellQuote = (s: string) => `'${s.replace(/'/g, `'\\''`)}'`;
export function CurlCommandBuilder() {
  const r = useRequest();
  const [follow, setFollow] = useState(true);
  const [verbose, setVerbose] = useState(false);
  const [includeHeaders, setIncludeHeaders] = useState(false);
  const out = useMemo(() => {
    const parts = [`curl -X ${r.method} ${shellQuote(r.url)}`];
    if (follow) parts.push('-L');
    if (includeHeaders) parts.push('-i');
    if (verbose) parts.push('-v');
    r.headerPairs.forEach(([k, v]) => parts.push(`-H ${shellQuote(`${k}: ${v}`)}`));
    if (!['GET', 'HEAD'].includes(r.method) && r.body.trim()) parts.push(`--data-raw ${shellQuote(r.body)}`);
    return parts.join(' \\\n  ');
  }, [r, follow, verbose, includeHeaders]);
  return (
    <div className="space-y-4">
      <Panel>
        <RequestFields r={r} />
        <div className="flex flex-wrap gap-4">
          <Check label="Follow redirects (-L)" checked={follow} onChange={setFollow} />
          <Check label="Show response headers (-i)" checked={includeHeaders} onChange={setIncludeHeaders} />
          <Check label="Verbose (-v)" checked={verbose} onChange={setVerbose} />
        </div>
      </Panel>
      <OutputPanel label="curl command" value={out} downloadName="request.sh" />
    </div>
  );
}
export function FetchCodeGenerator() {
  const r = useRequest();
  const [asyncAwait, setAsyncAwait] = useState(true);
  const out = useMemo(() => {
    const opts: string[] = [`  method: ${JSON.stringify(r.method)},`];
    if (r.headerPairs.length) {
      opts.push('  headers: {');
      r.headerPairs.forEach(([k, v]) => opts.push(`    ${JSON.stringify(k)}: ${JSON.stringify(v)},`));
      opts.push('  },');
    }
    if (!['GET', 'HEAD'].includes(r.method) && r.body.trim()) {
      let bodyExpr = JSON.stringify(r.body);
      try { bodyExpr = `JSON.stringify(${JSON.stringify(JSON.parse(r.body), null, 2).replace(/\n/g, '\n  ')})`; } catch { /* raw string body */ }
      opts.push(`  body: ${bodyExpr},`);
    }
    const call = `fetch(${JSON.stringify(r.url)}, {\n${opts.join('\n')}\n})`;
    return asyncAwait
      ? `const response = await ${call};\nif (!response.ok) throw new Error(\`HTTP \${response.status}\`);\nconst data = await response.json();\nconsole.log(data);`
      : `${call}\n  .then((response) => {\n    if (!response.ok) throw new Error(\`HTTP \${response.status}\`);\n    return response.json();\n  })\n  .then((data) => console.log(data))\n  .catch((error) => console.error(error));`;
  }, [r, asyncAwait]);
  return (
    <div className="space-y-4">
      <Panel>
        <RequestFields r={r} />
        <Check label="Use async/await (off = .then chains)" checked={asyncAwait} onChange={setAsyncAwait} />
        <Note>JSON bodies are emitted as <code>JSON.stringify(...)</code>; other bodies as raw strings. Replace placeholder tokens before running.</Note>
      </Panel>
      <OutputPanel label="JavaScript fetch code" value={out} downloadName="request.js" />
    </div>
  );
}

/* ---------------- 6. Dockerfile generator ---------------- */
export function DockerfileGenerator() {
  const [stack, setStack] = useState<'node' | 'python' | 'nginx' | 'go'>('node');
  const [port, setPort] = useState(3000);
  const [version, setVersion] = useState('20');
  const [start, setStart] = useState('node server.js');
  const versions: Record<string, string[]> = { node: ['18', '20', '22'], python: ['3.11', '3.12', '3.13'], nginx: ['1.26', '1.27'], go: ['1.22', '1.23'] };
  const out = useMemo(() => {
    if (stack === 'node') return `# syntax=docker/dockerfile:1
FROM node:${version}-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev

FROM node:${version}-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
USER node
EXPOSE ${port}
CMD ${JSON.stringify(start.split(/\s+/).filter(Boolean))}`;
    if (stack === 'python') return `# syntax=docker/dockerfile:1
FROM python:${version}-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
RUN useradd --create-home appuser
USER appuser
EXPOSE ${port}
CMD ${JSON.stringify((start === 'node server.js' ? 'python app.py' : start).split(/\s+/).filter(Boolean))}`;
    if (stack === 'nginx') return `# syntax=docker/dockerfile:1
FROM nginx:${version}-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY dist/ /usr/share/nginx/html/
EXPOSE ${port === 3000 ? 80 : port}
HEALTHCHECK CMD wget -qO- http://127.0.0.1/ || exit 1`;
    return `# syntax=docker/dockerfile:1
FROM golang:${version}-alpine AS build
WORKDIR /src
COPY go.* ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /app .

FROM scratch
COPY --from=build /app /app
EXPOSE ${port}
ENTRYPOINT ["/app"]`;
  }, [stack, port, version, start]);
  return (
    <div className="space-y-4">
      <Panel>
        <div className="grid gap-4 sm:grid-cols-4">
          <Field label="Stack">
            <select aria-label="Docker stack" className="input" value={stack} onChange={(e) => { const s = e.target.value as typeof stack; setStack(s); setVersion(versions[s][0] === '18' ? '20' : versions[s][versions[s].length - 1]); }}>
              <option value="node">Node.js</option><option value="python">Python</option><option value="nginx">Nginx (static)</option><option value="go">Go</option>
            </select>
          </Field>
          <Field label="Version">
            <select aria-label="Runtime version" className="input" value={version} onChange={(e) => setVersion(e.target.value)}>
              {versions[stack].map((v) => <option key={v}>{v}</option>)}
            </select>
          </Field>
          <Field label="Port"><input aria-label="Exposed port" type="number" className="input" value={port} onChange={(e) => setPort(Number(e.target.value) || 3000)} /></Field>
          <Field label="Start command"><input aria-label="Start command" className="input font-mono text-sm" value={start} onChange={(e) => setStart(e.target.value)} /></Field>
        </div>
        <Note>Multi-stage where it matters, non-root user, production-only dependencies. Add a <code>.dockerignore</code> (node_modules, .git) alongside it.</Note>
      </Panel>
      <OutputPanel label="Dockerfile" value={out} downloadName="Dockerfile" />
    </div>
  );
}

/* ---------------- 7. docker-compose generator ---------------- */
interface Service { name: string; image: string; ports: string; env: string; volumes: string; depends: string }
export function DockerComposeGenerator() {
  const [services, setServices] = useState<Service[]>([
    { name: 'web', image: 'nginx:1.27-alpine', ports: '8080:80', env: '', volumes: './dist:/usr/share/nginx/html:ro', depends: 'db' },
    { name: 'db', image: 'postgres:16-alpine', ports: '5432:5432', env: 'POSTGRES_PASSWORD=change-me\nPOSTGRES_DB=app', volumes: 'db-data:/var/lib/postgresql/data', depends: '' },
  ]);
  const set = (i: number, patch: Partial<Service>) => setServices((s) => s.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const out = useMemo(() => {
    const named = new Set<string>();
    const lines = ['services:'];
    for (const s of services) {
      if (!s.name.trim() || !s.image.trim()) continue;
      lines.push(`  ${s.name.trim()}:`, `    image: ${s.image.trim()}`, '    restart: unless-stopped');
      const ports = s.ports.split(',').map((p) => p.trim()).filter(Boolean);
      if (ports.length) { lines.push('    ports:'); ports.forEach((p) => lines.push(`      - "${p}"`)); }
      const env = s.env.split('\n').map((e) => e.trim()).filter(Boolean);
      if (env.length) { lines.push('    environment:'); env.forEach((e) => lines.push(`      - ${e}`)); }
      const vols = s.volumes.split(',').map((v) => v.trim()).filter(Boolean);
      if (vols.length) {
        lines.push('    volumes:');
        vols.forEach((v) => { lines.push(`      - ${v}`); const src = v.split(':')[0]; if (src && !src.startsWith('.') && !src.startsWith('/')) named.add(src); });
      }
      const deps = s.depends.split(',').map((d) => d.trim()).filter(Boolean);
      if (deps.length) { lines.push('    depends_on:'); deps.forEach((d) => lines.push(`      - ${d}`)); }
    }
    if (named.size) { lines.push('', 'volumes:'); [...named].forEach((v) => lines.push(`  ${v}:`)); }
    return lines.join('\n');
  }, [services]);
  return (
    <div className="space-y-4">
      {services.map((s, i) => (
        <Panel key={i}>
          <div className="flex items-center justify-between">
            <strong>Service {i + 1}</strong>
            {services.length > 1 && <button type="button" className="btn-secondary" onClick={() => setServices((x) => x.filter((_, j) => j !== i))}>Remove</button>}
          </div>
          <div className={grid2}>
            <Field label="Name"><input aria-label={`Service ${i + 1} name`} className="input font-mono text-sm" value={s.name} onChange={(e) => set(i, { name: e.target.value })} /></Field>
            <Field label="Image"><input aria-label={`Service ${i + 1} image`} className="input font-mono text-sm" value={s.image} onChange={(e) => set(i, { image: e.target.value })} /></Field>
            <Field label="Ports (host:container, comma separated)"><input aria-label={`Service ${i + 1} ports`} className="input font-mono text-sm" value={s.ports} onChange={(e) => set(i, { ports: e.target.value })} /></Field>
            <Field label="Depends on (comma separated)"><input aria-label={`Service ${i + 1} depends on`} className="input font-mono text-sm" value={s.depends} onChange={(e) => set(i, { depends: e.target.value })} /></Field>
            <Field label="Environment (KEY=value per line)"><textarea aria-label={`Service ${i + 1} environment`} className="input min-h-16 font-mono text-sm" value={s.env} onChange={(e) => set(i, { env: e.target.value })} /></Field>
            <Field label="Volumes (comma separated)"><textarea aria-label={`Service ${i + 1} volumes`} className="input min-h-16 font-mono text-sm" value={s.volumes} onChange={(e) => set(i, { volumes: e.target.value })} /></Field>
          </div>
        </Panel>
      ))}
      <button type="button" className="btn-secondary" onClick={() => setServices((s) => [...s, { name: `service${s.length + 1}`, image: 'alpine:latest', ports: '', env: '', volumes: '', depends: '' }])}>Add service</button>
      <OutputPanel label="docker-compose.yml" value={out} downloadName="docker-compose.yml" />
    </div>
  );
}

/* ---------------- 8. Nginx config generator ---------------- */
export function NginxConfigGenerator() {
  const [domain, setDomain] = useState('example.com');
  const [mode, setMode] = useState<'static' | 'proxy'>('proxy');
  const [upstream, setUpstream] = useState('http://127.0.0.1:3000');
  const [root, setRoot] = useState('/var/www/example.com');
  const [https, setHttps] = useState(true);
  const [gzip, setGzip] = useState(true);
  const [maxBody, setMaxBody] = useState(10);
  const out = useMemo(() => {
    const d = domain.trim() || 'example.com';
    const body = mode === 'proxy'
      ? `    location / {
        proxy_pass ${upstream.trim()};
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }`
      : `    root ${root.trim()};
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location ~* \\.(?:css|js|png|jpg|jpeg|gif|svg|woff2?)$ {
        expires 30d;
        add_header Cache-Control "public, immutable";
    }`;
    const common = `    server_name ${d} www.${d};
    client_max_body_size ${maxBody}m;${gzip ? '\n    gzip on;\n    gzip_types text/css application/javascript application/json image/svg+xml;' : ''}

${body}`;
    if (!https) return `server {\n    listen 80;\n${common}\n}`;
    return `server {
    listen 80;
    server_name ${d} www.${d};
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
${common}

    ssl_certificate /etc/letsencrypt/live/${d}/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/${d}/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_prefer_server_ciphers off;
}`;
  }, [domain, mode, upstream, root, https, gzip, maxBody]);
  return (
    <div className="space-y-4">
      <Panel>
        <div className={grid2}>
          <Field label="Domain"><input aria-label="Domain" className="input font-mono text-sm" value={domain} onChange={(e) => setDomain(e.target.value)} /></Field>
          <Field label="Mode">
            <select aria-label="Nginx mode" className="input" value={mode} onChange={(e) => setMode(e.target.value as typeof mode)}>
              <option value="proxy">Reverse proxy</option><option value="static">Static site / SPA</option>
            </select>
          </Field>
          {mode === 'proxy'
            ? <Field label="Upstream URL"><input aria-label="Upstream URL" className="input font-mono text-sm" value={upstream} onChange={(e) => setUpstream(e.target.value)} /></Field>
            : <Field label="Document root"><input aria-label="Document root" className="input font-mono text-sm" value={root} onChange={(e) => setRoot(e.target.value)} /></Field>}
          <Field label="Max upload size (MB)"><input aria-label="Max body size MB" type="number" min={1} className="input" value={maxBody} onChange={(e) => setMaxBody(Number(e.target.value) || 10)} /></Field>
        </div>
        <div className="flex flex-wrap gap-4">
          <Check label="HTTPS + HTTP redirect (Let's Encrypt paths)" checked={https} onChange={setHttps} />
          <Check label="gzip compression" checked={gzip} onChange={setGzip} />
        </div>
        <Note>Save as <code>/etc/nginx/sites-available/{domain || 'example.com'}</code>, symlink into sites-enabled, then <code>nginx -t && systemctl reload nginx</code>.</Note>
      </Panel>
      <OutputPanel label="Nginx server block" value={out} downloadName={`${domain || 'site'}.conf`} />
    </div>
  );
}

/* ---------------- 9. Security headers ---------------- */
export function SecurityHeadersGenerator() {
  const [format, setFormat] = useState<'nginx' | 'apache' | 'nextjs' | 'raw'>('nginx');
  const [csp, setCsp] = useState("default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'");
  const [hsts, setHsts] = useState(true);
  const [frame, setFrame] = useState<'DENY' | 'SAMEORIGIN' | 'off'>('DENY');
  const [referrer, setReferrer] = useState('strict-origin-when-cross-origin');
  const [permissions, setPermissions] = useState('camera=(), microphone=(), geolocation=()');
  const headers: [string, string][] = [];
  if (csp.trim()) headers.push(['Content-Security-Policy', csp.trim()]);
  if (hsts) headers.push(['Strict-Transport-Security', 'max-age=31536000; includeSubDomains']);
  headers.push(['X-Content-Type-Options', 'nosniff']);
  if (frame !== 'off') headers.push(['X-Frame-Options', frame]);
  if (referrer) headers.push(['Referrer-Policy', referrer]);
  if (permissions.trim()) headers.push(['Permissions-Policy', permissions.trim()]);
  headers.push(['Cross-Origin-Opener-Policy', 'same-origin']);
  const out = format === 'nginx'
    ? headers.map(([k, v]) => `add_header ${k} "${v.replace(/"/g, '\\"')}" always;`).join('\n')
    : format === 'apache'
      ? headers.map(([k, v]) => `Header always set ${k} "${v.replace(/"/g, '\\"')}"`).join('\n')
      : format === 'nextjs'
        ? `// next.config.js — headers()\n[\n${headers.map(([k, v]) => `  { key: ${JSON.stringify(k)}, value: ${JSON.stringify(v)} },`).join('\n')}\n]`
        : headers.map(([k, v]) => `${k}: ${v}`).join('\n');
  return (
    <div className="space-y-4">
      <Panel>
        <Field label="Content-Security-Policy" hint="Tighten per site; test in Report-Only mode first if unsure.">
          <textarea aria-label="Content Security Policy" className="input min-h-20 font-mono text-sm" value={csp} onChange={(e) => setCsp(e.target.value)} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Output format">
            <select aria-label="Header output format" className="input" value={format} onChange={(e) => setFormat(e.target.value as typeof format)}>
              <option value="nginx">Nginx</option><option value="apache">Apache .htaccess</option><option value="nextjs">Next.js</option><option value="raw">Raw headers</option>
            </select>
          </Field>
          <Field label="X-Frame-Options">
            <select aria-label="Frame options" className="input" value={frame} onChange={(e) => setFrame(e.target.value as typeof frame)}>
              <option>DENY</option><option>SAMEORIGIN</option><option value="off">Off</option>
            </select>
          </Field>
          <Field label="Referrer-Policy">
            <select aria-label="Referrer policy" className="input" value={referrer} onChange={(e) => setReferrer(e.target.value)}>
              {['strict-origin-when-cross-origin', 'no-referrer', 'same-origin', 'origin'].map((r) => <option key={r}>{r}</option>)}
            </select>
          </Field>
        </div>
        <Field label="Permissions-Policy"><input aria-label="Permissions policy" className="input font-mono text-sm" value={permissions} onChange={(e) => setPermissions(e.target.value)} /></Field>
        <Check label="HSTS (Strict-Transport-Security, 1 year + subdomains) — only if HTTPS works everywhere" checked={hsts} onChange={setHsts} />
      </Panel>
      <OutputPanel label="Security headers" value={out} downloadName="security-headers.txt" />
    </div>
  );
}

/* ---------------- 10. CORS headers ---------------- */
export function CorsHeaderGenerator() {
  const [origin, setOrigin] = useState('https://example.com');
  const [methods, setMethods] = useState('GET, POST, PUT, PATCH, DELETE, OPTIONS');
  const [allowHeaders, setAllowHeaders] = useState('Content-Type, Authorization');
  const [expose, setExpose] = useState('X-Total-Count');
  const [credentials, setCredentials] = useState(true);
  const [maxAge, setMaxAge] = useState(86400);
  const [format, setFormat] = useState<'raw' | 'express' | 'nginx'>('raw');
  const wildcard = origin.trim() === '*';
  const invalid = wildcard && credentials;
  const pairs: [string, string][] = [
    ['Access-Control-Allow-Origin', origin.trim()],
    ['Access-Control-Allow-Methods', methods],
    ['Access-Control-Allow-Headers', allowHeaders],
  ];
  if (expose.trim()) pairs.push(['Access-Control-Expose-Headers', expose]);
  if (credentials) pairs.push(['Access-Control-Allow-Credentials', 'true']);
  pairs.push(['Access-Control-Max-Age', String(maxAge)]);
  pairs.push(['Vary', 'Origin']);
  const out = format === 'raw'
    ? pairs.map(([k, v]) => `${k}: ${v}`).join('\n')
    : format === 'express'
      ? `import cors from 'cors';\n\napp.use(cors({\n  origin: ${wildcard ? "'*'" : JSON.stringify(origin.trim())},\n  methods: ${JSON.stringify(methods.split(',').map((m) => m.trim()).filter(Boolean))},\n  allowedHeaders: ${JSON.stringify(allowHeaders.split(',').map((m) => m.trim()).filter(Boolean))},${expose.trim() ? `\n  exposedHeaders: ${JSON.stringify(expose.split(',').map((m) => m.trim()).filter(Boolean))},` : ''}\n  credentials: ${credentials},\n  maxAge: ${maxAge},\n}));`
      : pairs.map(([k, v]) => `add_header ${k} "${v}" always;`).join('\n')
        + '\n\n# Also answer preflight:\nif ($request_method = OPTIONS) {\n    return 204;\n}';
  return (
    <div className="space-y-4">
      <Panel>
        <div className={grid2}>
          <Field label="Allowed origin" hint="Exact origin, or * for public APIs without credentials."><input aria-label="Allowed origin" className="input font-mono text-sm" value={origin} onChange={(e) => setOrigin(e.target.value)} /></Field>
          <Field label="Output format">
            <select aria-label="CORS output format" className="input" value={format} onChange={(e) => setFormat(e.target.value as typeof format)}>
              <option value="raw">Raw headers</option><option value="express">Express (cors package)</option><option value="nginx">Nginx</option>
            </select>
          </Field>
          <Field label="Allowed methods"><input aria-label="Allowed methods" className="input font-mono text-sm" value={methods} onChange={(e) => setMethods(e.target.value)} /></Field>
          <Field label="Allowed headers"><input aria-label="Allowed headers" className="input font-mono text-sm" value={allowHeaders} onChange={(e) => setAllowHeaders(e.target.value)} /></Field>
          <Field label="Exposed headers"><input aria-label="Exposed headers" className="input font-mono text-sm" value={expose} onChange={(e) => setExpose(e.target.value)} /></Field>
          <Field label="Preflight cache (seconds)"><input aria-label="CORS max age" type="number" min={0} className="input" value={maxAge} onChange={(e) => setMaxAge(Number(e.target.value) || 0)} /></Field>
        </div>
        <Check label="Allow credentials (cookies / Authorization)" checked={credentials} onChange={setCredentials} />
        {invalid && <ErrorBox message="Browsers reject Access-Control-Allow-Origin: * together with credentials. Use an exact origin instead." />}
      </Panel>
      <OutputPanel label="CORS configuration" value={out} downloadName="cors.txt" />
    </div>
  );
}

/* ---------------- 11. SQL query builder ---------------- */
const IDENT = /^[A-Za-z_][A-Za-z0-9_]*(\.[A-Za-z_][A-Za-z0-9_]*)?$/;
export function SqlQueryBuilder() {
  const [table, setTable] = useState('users');
  const [columns, setColumns] = useState('id, name, email');
  const [join, setJoin] = useState('');
  const [wheres, setWheres] = useState([
    { col: 'age', op: '>', val: '18', type: 'number' },
    { col: 'status', op: '=', val: 'active', type: 'string' },
  ]);
  const [groupBy, setGroupBy] = useState('');
  const [orderBy, setOrderBy] = useState('created_at');
  const [dir, setDir] = useState('DESC');
  const [limit, setLimit] = useState(50);
  const [distinct, setDistinct] = useState(false);
  const { out, error } = useMemo(() => {
    try {
      if (!IDENT.test(table.trim())) throw new Error('Table name must be a plain identifier (letters, digits, underscore).');
      const cols = columns.split(',').map((c) => c.trim()).filter(Boolean);
      if (!cols.length || cols.some((c) => c !== '*' && !IDENT.test(c) && !/^(COUNT|SUM|AVG|MIN|MAX)\(\*?[\w.]*\)( AS \w+)?$/i.test(c)))
        throw new Error('Columns must be identifiers, *, or simple aggregates like COUNT(*).');
      const lines = [`SELECT ${distinct ? 'DISTINCT ' : ''}${cols.join(', ')}`, `FROM ${table.trim()}`];
      if (join.trim()) lines.push(join.trim().replace(/;$/, ''));
      const conds = wheres.filter((w) => w.col.trim()).map((w) => {
        if (!IDENT.test(w.col.trim())) throw new Error(`Invalid column in WHERE: ${w.col}`);
        if (w.type === 'number') {
          if (!/^-?\d+(\.\d+)?$/.test(w.val.trim())) throw new Error(`"${w.val}" is not a number.`);
          return `${w.col.trim()} ${w.op} ${w.val.trim()}`;
        }
        if (w.type === 'null') return `${w.col.trim()} IS ${w.op === '!=' || w.op === '<>' ? 'NOT ' : ''}NULL`;
        return `${w.col.trim()} ${w.op} '${w.val.replace(/'/g, "''")}'`;
      });
      if (conds.length) lines.push(`WHERE ${conds.join('\n  AND ')}`);
      if (groupBy.trim()) {
        if (!IDENT.test(groupBy.trim())) throw new Error('Invalid GROUP BY column.');
        lines.push(`GROUP BY ${groupBy.trim()}`);
      }
      if (orderBy.trim()) {
        if (!IDENT.test(orderBy.trim())) throw new Error('Invalid ORDER BY column.');
        lines.push(`ORDER BY ${orderBy.trim()} ${dir}`);
      }
      if (limit > 0) lines.push(`LIMIT ${Math.floor(limit)}`);
      return { out: lines.join('\n') + ';', error: '' };
    } catch (e) { return { out: '', error: e instanceof Error ? e.message : 'Invalid input' }; }
  }, [table, columns, join, wheres, groupBy, orderBy, dir, limit, distinct]);
  return (
    <div className="space-y-4">
      <Panel>
        <div className={grid2}>
          <Field label="Table"><input aria-label="SQL table" className="input font-mono text-sm" value={table} onChange={(e) => setTable(e.target.value)} /></Field>
          <Field label="Columns (comma separated)"><input aria-label="SQL columns" className="input font-mono text-sm" value={columns} onChange={(e) => setColumns(e.target.value)} /></Field>
        </div>
        <Field label="JOIN clause (optional, written verbatim)"><input aria-label="SQL join" className="input font-mono text-sm" value={join} onChange={(e) => setJoin(e.target.value)} placeholder="LEFT JOIN orders ON orders.user_id = users.id" /></Field>
        <div className="space-y-2">
          <span className="label">WHERE conditions</span>
          {wheres.map((w, i) => (
            <div key={i} className="grid grid-cols-[1fr_5rem_1fr_7rem_auto] gap-2">
              <input aria-label={`Where column ${i + 1}`} className="input font-mono text-sm" value={w.col} onChange={(e) => setWheres((x) => x.map((y, j) => j === i ? { ...y, col: e.target.value } : y))} />
              <select aria-label={`Where operator ${i + 1}`} className="input" value={w.op} onChange={(e) => setWheres((x) => x.map((y, j) => j === i ? { ...y, op: e.target.value } : y))}>
                {['=', '!=', '<>', '>', '>=', '<', '<=', 'LIKE'].map((o) => <option key={o}>{o}</option>)}
              </select>
              <input aria-label={`Where value ${i + 1}`} className="input font-mono text-sm" value={w.val} onChange={(e) => setWheres((x) => x.map((y, j) => j === i ? { ...y, val: e.target.value } : y))} />
              <select aria-label={`Where value type ${i + 1}`} className="input" value={w.type} onChange={(e) => setWheres((x) => x.map((y, j) => j === i ? { ...y, type: e.target.value } : y))}>
                <option value="string">string</option><option value="number">number</option><option value="null">NULL</option>
              </select>
              <button type="button" className="btn-secondary" aria-label={`Remove condition ${i + 1}`} onClick={() => setWheres((x) => x.filter((_, j) => j !== i))}>✕</button>
            </div>
          ))}
          <button type="button" className="btn-secondary" onClick={() => setWheres((x) => [...x, { col: '', op: '=', val: '', type: 'string' }])}>Add condition</button>
        </div>
        <div className="grid gap-4 sm:grid-cols-4">
          <Field label="GROUP BY"><input aria-label="SQL group by" className="input font-mono text-sm" value={groupBy} onChange={(e) => setGroupBy(e.target.value)} /></Field>
          <Field label="ORDER BY"><input aria-label="SQL order by" className="input font-mono text-sm" value={orderBy} onChange={(e) => setOrderBy(e.target.value)} /></Field>
          <Field label="Direction"><select aria-label="Sort direction" className="input" value={dir} onChange={(e) => setDir(e.target.value)}><option>DESC</option><option>ASC</option></select></Field>
          <Field label="LIMIT (0 = none)"><input aria-label="SQL limit" type="number" min={0} className="input" value={limit} onChange={(e) => setLimit(Number(e.target.value) || 0)} /></Field>
        </div>
        <Check label="DISTINCT" checked={distinct} onChange={setDistinct} />
        <ErrorBox message={error} />
        <Note>String values are single-quote-escaped for display; in application code always use parameterised queries instead of interpolating values.</Note>
      </Panel>
      <OutputPanel label="SQL query" value={out} downloadName="query.sql" />
    </div>
  );
}

/* ---------------- 12. GraphQL formatter ---------------- */
export function formatGraphql(src: string, indentSize = 2): string {
  const tokens: string[] = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (/\s|,/.test(c)) { i++; continue; }
    if (c === '#') { const j = src.indexOf('\n', i); tokens.push(src.slice(i, j < 0 ? src.length : j).trim()); i = j < 0 ? src.length : j; continue; }
    if (src.startsWith('"""', i)) { const j = src.indexOf('"""', i + 3); if (j < 0) throw new Error('Unterminated block string'); tokens.push(src.slice(i, j + 3)); i = j + 3; continue; }
    if (c === '"') { let j = i + 1; while (j < src.length && src[j] !== '"') { if (src[j] === '\\') j++; j++; } if (j >= src.length) throw new Error('Unterminated string'); tokens.push(src.slice(i, j + 1)); i = j + 1; continue; }
    if (src.startsWith('...', i)) { tokens.push('...'); i += 3; continue; }
    if (/[A-Za-z_$]/.test(c)) { let j = i; while (j < src.length && /[A-Za-z0-9_$]/.test(src[j])) j++; tokens.push(src.slice(i, j)); i = j; continue; }
    if (/[0-9-]/.test(c)) { let j = i; while (j < src.length && /[0-9eE+\-.]/.test(src[j])) j++; tokens.push(src.slice(i, j)); i = j; continue; }
    if ('{}()[]:=@!|&'.includes(c)) { tokens.push(c); i++; continue; }
    throw new Error(`Unexpected character "${c}" at position ${i}`);
  }
  const pad = (n: number) => ' '.repeat(indentSize * n);
  let out = '', depth = 0, paren = 0, prev = '';
  const newline = () => { out = out.replace(/[ ]+$/, '') + '\n' + pad(depth); };
  for (const tok of tokens) {
    if (tok === '}') { depth = Math.max(0, depth - 1); newline(); out += '}'; }
    else if (tok === '{') { out += (out && !out.endsWith('\n') && !out.endsWith(' ') ? ' ' : '') + '{'; depth++; newline(); }
    else if (tok === '(') { out += '('; paren++; }
    else if (tok === ')') { out += ')'; paren = Math.max(0, paren - 1); }
    else if (tok === '[') { out += '['; }
    else if (tok === ']') { out += ']'; }
    else if (tok === ':' || tok === '!' || tok === '=') { out += tok === '=' ? ' = ' : tok + (tok === ':' ? ' ' : ''); }
    else if (tok.startsWith('#')) { if (out && !out.endsWith('\n')) newline(); out += tok; newline(); }
    else {
      const needSpace = out && !/[\s(\[@]$/.test(out) && prev !== '...' ;
      if (paren === 0 && depth > 0 && prev && prev !== '{' && prev !== ':' && prev !== '=' && prev !== '@' && prev !== '...' && prev !== '|' && prev !== '&' && !out.endsWith('\n')) newline();
      else if (needSpace) out += ' ';
      out += tok;
    }
    prev = tok;
  }
  return out.trim();
}
export function GraphqlFormatter() {
  const [input, setInput] = useState('query GetUser($id: ID!){user(id:$id){id name email posts(first:5){title createdAt}}}');
  const [indent, setIndent] = useState(2);
  const { out, error } = useMemo(() => {
    try { return { out: input.trim() ? formatGraphql(input, indent) : '', error: '' }; }
    catch (e) { return { out: '', error: e instanceof Error ? e.message : 'Parse error' }; }
  }, [input, indent]);
  return (
    <div className="space-y-4">
      <Panel>
        <Field label="GraphQL query / mutation / schema"><textarea aria-label="GraphQL input" className="input min-h-36 font-mono text-sm" value={input} onChange={(e) => setInput(e.target.value)} /></Field>
        <Field label="Indent">
          <select aria-label="GraphQL indent" className="input w-32" value={indent} onChange={(e) => setIndent(Number(e.target.value))}>
            <option value={2}>2 spaces</option><option value={4}>4 spaces</option>
          </select>
        </Field>
        <ErrorBox message={error} />
        <Note>Formatting only — this does not validate against a schema. Commas are insignificant in GraphQL and are removed.</Note>
      </Panel>
      <OutputPanel label="Formatted GraphQL" value={out} downloadName="query.graphql" />
    </div>
  );
}

/* ---------------- 13–15. Literal parsers (no eval) ---------------- */
type Tok = { kind: 'punct' | 'string' | 'number' | 'ident'; value: string };
function tokenize(src: string, lang: 'js' | 'python' | 'php'): Tok[] {
  const toks: Tok[] = [];
  let i = 0;
  const fail = (m: string) => { throw new Error(`${m} (near position ${i})`); };
  while (i < src.length) {
    const c = src[i];
    if (/\s/.test(c)) { i++; continue; }
    if (lang === 'js' && src.startsWith('//', i)) { const j = src.indexOf('\n', i); i = j < 0 ? src.length : j; continue; }
    if (lang === 'js' && src.startsWith('/*', i)) { const j = src.indexOf('*/', i + 2); if (j < 0) fail('Unterminated comment'); i = j + 2; continue; }
    if ((lang === 'python' || lang === 'php') && c === '#') { const j = src.indexOf('\n', i); i = j < 0 ? src.length : j; continue; }
    if (lang === 'php' && src.startsWith('//', i)) { const j = src.indexOf('\n', i); i = j < 0 ? src.length : j; continue; }
    // strings
    if (lang === 'python' && (src.startsWith("'''", i) || src.startsWith('"""', i))) {
      const q = src.slice(i, i + 3); const j = src.indexOf(q, i + 3);
      if (j < 0) fail('Unterminated triple-quoted string');
      toks.push({ kind: 'string', value: src.slice(i + 3, j) }); i = j + 3; continue;
    }
    if (c === '"' || c === "'" || (lang === 'js' && c === '`')) {
      let j = i + 1, val = '';
      while (j < src.length && src[j] !== c) {
        if (src[j] === '\\') {
          const n = src[j + 1];
          if (n === 'n') val += '\n'; else if (n === 't') val += '\t'; else if (n === 'r') val += '\r';
          else if (n === 'u' && /^[0-9a-fA-F]{4}$/.test(src.slice(j + 2, j + 6))) { val += String.fromCharCode(parseInt(src.slice(j + 2, j + 6), 16)); j += 4; }
          else if (n === undefined) fail('Unterminated string');
          else val += n;
          j += 2;
        } else {
          if (lang === 'js' && c === '`' && src.startsWith('${', j)) fail('Template interpolation ${...} is not a literal');
          if (lang === 'php' && c === '"' && src[j] === '$') fail('PHP variable interpolation in strings is not a literal');
          val += src[j]; j++;
        }
      }
      if (j >= src.length) fail('Unterminated string');
      toks.push({ kind: 'string', value: val }); i = j + 1; continue;
    }
    if (/[0-9]/.test(c) || (c === '-' && /[0-9]/.test(src[i + 1] ?? '')) || (c === '.' && /[0-9]/.test(src[i + 1] ?? ''))) {
      let j = i; if (src[j] === '-') j++;
      if (src.startsWith('0x', j) || src.startsWith('0X', j)) { j += 2; while (/[0-9a-fA-F_]/.test(src[j] ?? '')) j++; toks.push({ kind: 'number', value: String(parseInt(src.slice(i, j).replace(/_/g, ''), 16)) }); i = j; continue; }
      while (j < src.length && /[0-9._eE]/.test(src[j])) { if ((src[j] === 'e' || src[j] === 'E') && (src[j + 1] === '+' || src[j + 1] === '-')) j++; j++; }
      toks.push({ kind: 'number', value: src.slice(i, j).replace(/_/g, '') }); i = j; continue;
    }
    if (/[A-Za-z_$]/.test(c)) {
      let j = i; while (j < src.length && /[A-Za-z0-9_$]/.test(src[j])) j++;
      toks.push({ kind: 'ident', value: src.slice(i, j) }); i = j; continue;
    }
    if (lang === 'php' && src.startsWith('=>', i)) { toks.push({ kind: 'punct', value: '=>' }); i += 2; continue; }
    if ('{}[]():,;=.'.includes(c)) { toks.push({ kind: 'punct', value: c }); i++; continue; }
    fail(`Unexpected character "${c}"`);
  }
  return toks;
}
class Parser {
  pos = 0;
  constructor(public toks: Tok[], public lang: 'js' | 'python' | 'php') {}
  peek() { return this.toks[this.pos]; }
  next() { return this.toks[this.pos++]; }
  expect(v: string) { const t = this.next(); if (!t || t.value !== v) throw new Error(`Expected "${v}" but found ${t ? `"${t.value}"` : 'end of input'}`); }
  accept(v: string) { if (this.peek()?.value === v) { this.pos++; return true; } return false; }
  value(): unknown {
    const t = this.peek();
    if (!t) throw new Error('Unexpected end of input');
    if (t.value === '{') return this.lang === 'python' ? this.pyBrace() : this.object();
    if (t.value === '[') return this.lang === 'php' ? this.phpArray(']') : this.array();
    if (t.value === '(') {
      if (this.lang === 'python') return this.pyParen();
      this.next(); const v = this.value(); this.expect(')'); return v;
    }
    if (t.kind === 'string') {
      this.next();
      let val = t.value;
      // PHP string concatenation / Python implicit concatenation
      while ((this.lang === 'php' && this.accept('.')) || (this.lang === 'python' && this.peek()?.kind === 'string')) {
        const n = this.next();
        if (!n || n.kind !== 'string') throw new Error('Expected a string after concatenation');
        val += n.value;
      }
      return val;
    }
    if (t.kind === 'number') { this.next(); const n = Number(t.value); if (Number.isNaN(n)) throw new Error(`Invalid number "${t.value}"`); return n; }
    if (t.kind === 'ident') {
      this.next();
      const v = t.value;
      if (this.lang === 'php' && v.toLowerCase() === 'array' && this.peek()?.value === '(') { this.next(); return this.phpArrayBody(')'); }
      const map: Record<string, unknown> = this.lang === 'python'
        ? { True: true, False: false, None: null }
        : this.lang === 'php'
          ? { true: true, false: false, null: null, TRUE: true, FALSE: false, NULL: null }
          : { true: true, false: false, null: null, undefined: undefined, NaN: null, Infinity: null };
      if (v in map) return map[v];
      throw new Error(`"${v}" is not a literal value — variables and function calls are not supported`);
    }
    throw new Error(`Unexpected "${t.value}"`);
  }
  array(): unknown[] {
    this.expect('[');
    const out: unknown[] = [];
    while (!this.accept(']')) {
      if (this.accept(',')) { out.push(null); continue; }
      out.push(this.value());
      if (!this.accept(',')) { this.expect(']'); break; }
    }
    return out;
  }
  object(): Record<string, unknown> {
    this.expect('{');
    const out: Record<string, unknown> = {};
    while (!this.accept('}')) {
      const k = this.next();
      if (!k || (k.kind !== 'ident' && k.kind !== 'string' && k.kind !== 'number')) throw new Error('Expected an object key');
      this.expect(':');
      const v = this.value();
      if (v !== undefined) out[k.value] = v;
      if (!this.accept(',')) { this.expect('}'); break; }
    }
    return out;
  }
  pyBrace(): unknown {
    this.expect('{');
    if (this.accept('}')) return {};
    const first = this.value();
    if (this.accept(':')) {
      const out: Record<string, unknown> = { [String(first)]: this.value() };
      while (this.accept(',')) {
        if (this.accept('}')) return out;
        const k = this.value(); this.expect(':'); out[String(k)] = this.value();
      }
      this.expect('}'); return out;
    }
    const set = [first];
    while (this.accept(',')) { if (this.accept('}')) return set; set.push(this.value()); }
    this.expect('}'); return set;
  }
  pyParen(): unknown {
    this.expect('(');
    if (this.accept(')')) return [];
    const first = this.value();
    if (!this.accept(',')) { this.expect(')'); return first; }
    const out = [first];
    while (!this.accept(')')) { out.push(this.value()); if (!this.accept(',')) { this.expect(')'); break; } }
    return out;
  }
  phpArray(end: string): unknown { this.expect('['); return this.phpArrayBody(end); }
  phpArrayBody(end: string): unknown {
    const entries: [string | number | null, unknown][] = [];
    let auto = 0;
    while (!this.accept(end)) {
      const first = this.value();
      if (this.accept('=>')) {
        if (typeof first !== 'string' && typeof first !== 'number') throw new Error('PHP array keys must be strings or integers');
        entries.push([first, this.value()]);
        if (typeof first === 'number') auto = Math.max(auto, first + 1);
      } else entries.push([auto++, first]);
      if (!this.accept(',')) { this.expect(end); break; }
    }
    const isList = entries.every(([k], idx) => k === idx);
    if (isList) return entries.map(([, v]) => v);
    const out: Record<string, unknown> = {};
    entries.forEach(([k, v]) => { out[String(k)] = v; });
    return out;
  }
}
function convertLiteral(src: string, lang: 'js' | 'python' | 'php'): string {
  let text = src.trim();
  if (lang === 'php') text = text.replace(/^<\?php/i, '').trim();
  // Strip a leading assignment: const x = / x = / $x =
  text = text.replace(/^(?:const|let|var)\s+[A-Za-z_$][\w$]*\s*=/, '').replace(/^\$?[A-Za-z_][\w]*\s*=(?!=)/, '').replace(/;\s*$/, '');
  const p = new Parser(tokenize(text, lang), lang);
  const v = p.value();
  if (p.pos < p.toks.length) throw new Error(`Unexpected trailing input "${p.toks[p.pos].value}"`);
  return JSON.stringify(v, null, 2);
}
function LiteralConverter({ lang, label, sample, note }: { lang: 'js' | 'python' | 'php'; label: string; sample: string; note: string }) {
  const [input, setInput] = useState(sample);
  const { out, error } = useMemo(() => {
    try { return { out: input.trim() ? convertLiteral(input, lang) : '', error: '' }; }
    catch (e) { return { out: '', error: e instanceof Error ? e.message : 'Parse error' }; }
  }, [input, lang]);
  return (
    <div className="space-y-4">
      <Panel>
        <Field label={label}><textarea aria-label={label} className="input min-h-40 font-mono text-sm" value={input} onChange={(e) => setInput(e.target.value)} /></Field>
        <ErrorBox message={error} />
        <Note>{note} Parsed with a safe literal parser — no code is executed.</Note>
      </Panel>
      <OutputPanel label="JSON output" value={out} downloadName="output.json" />
    </div>
  );
}
export function JsObjectToJson() {
  return <LiteralConverter lang="js" label="JavaScript object literal"
    sample={"{\n  name: 'Mika',\n  version: 2,\n  tags: ['tools', 'free',],\n  owner: { name: \"Kazi\", active: true },\n  rating: 4.9,\n}"}
    note="Supports unquoted keys, single quotes, trailing commas and comments. undefined properties are dropped and NaN/Infinity become null, matching JSON.stringify." />;
}
export function PythonDictToJson() {
  return <LiteralConverter lang="python" label="Python dict / literal"
    sample={"{\n    'name': 'Mika',\n    'version': 2,\n    'tags': ('tools', 'free'),\n    'owner': {'name': 'Kazi', 'active': True},\n    'rating': 4.9,\n    'archived': None,\n}"}
    note="Supports True/False/None, tuples and sets (converted to JSON arrays), single/triple quotes and trailing commas." />;
}
export function PhpArrayToJson() {
  return <LiteralConverter lang="php" label="PHP array"
    sample={"[\n    'name' => 'Mika',\n    'version' => 2,\n    'tags' => ['tools', 'free'],\n    'owner' => ['name' => 'Kazi', 'active' => true],\n    'rating' => 4.9,\n]"}
    note="Supports [] and array() syntax with => pairs. Sequential integer keys become a JSON array; string/mixed keys become a JSON object." />;
}

/* ---------------- 16–18. Canvas design tools ---------------- */
function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function useUploadedImage() {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [error, setError] = useState('');
  const onFiles = async (files: File[]) => {
    try { setImg(await loadImage(files[0])); setError(''); }
    catch { setError('Could not read that image file.'); }
  };
  return { img, error, onFiles, clear: () => setImg(null) };
}
function drawCover(ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, w: number, h: number) {
  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const dw = img.naturalWidth * scale, dh = img.naturalHeight * scale;
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
}
const ICON_SIZES = [1024, 512, 192, 180, 152, 144, 120, 96, 76, 72, 48];
export function AppIconGenerator() {
  const [letter, setLetter] = useState('M');
  const [c1, setC1] = useState('#ff0080');
  const [c2, setC2] = useState('#7928ca');
  const [rounded, setRounded] = useState(true);
  const [sizes, setSizes] = useState<number[]>([1024, 512, 192, 180, 152, 120, 76, 48]);
  const up = useUploadedImage();
  const previewRef = useRef<HTMLCanvasElement>(null);
  const draw = (canvas: HTMLCanvasElement, size: number) => {
    canvas.width = size; canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, size, size);
    if (rounded) { roundRect(ctx, 0, 0, size, size, size * 0.22); ctx.clip(); }
    if (up.img) drawCover(ctx, up.img, 0, 0, size, size);
    else {
      const g = ctx.createLinearGradient(0, 0, size, size);
      g.addColorStop(0, c1); g.addColorStop(1, c2);
      ctx.fillStyle = g; ctx.fillRect(0, 0, size, size);
      ctx.fillStyle = '#ffffff';
      ctx.font = `700 ${size * 0.58}px system-ui, sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText((letter.trim() || 'M').slice(0, 2), size / 2, size / 2 + size * 0.02);
    }
  };
  useEffect(() => { if (previewRef.current) draw(previewRef.current, 256); }); // eslint-disable-line react-hooks/exhaustive-deps
  const downloadZip = async () => {
    const { default: JSZip } = await import('jszip');
    const zip = new JSZip();
    for (const s of [...sizes].sort((a, b) => b - a)) {
      const c = document.createElement('canvas');
      draw(c, s);
      zip.file(`icon-${s}x${s}.png`, await canvasToBlob(c, 'image/png'));
    }
    downloadBlob(await zip.generateAsync({ type: 'blob' }), 'app-icons.zip');
  };
  return (
    <div className="space-y-4">
      <Panel>
        <div className="flex flex-wrap gap-6">
          <canvas ref={previewRef} width={256} height={256} className="h-40 w-40 rounded-3xl shadow-lg" aria-label="App icon preview" />
          <div className="min-w-64 flex-1 space-y-4">
            <div className={grid2}>
              <Field label="Letter(s)"><input aria-label="Icon letter" className="input" maxLength={2} value={letter} onChange={(e) => setLetter(e.target.value)} /></Field>
              <Field label="Gradient colours">
                <div className="flex gap-2">
                  <input aria-label="Icon colour 1" type="color" className="h-10 w-14 cursor-pointer rounded-lg border" value={c1} onChange={(e) => setC1(e.target.value)} />
                  <input aria-label="Icon colour 2" type="color" className="h-10 w-14 cursor-pointer rounded-lg border" value={c2} onChange={(e) => setC2(e.target.value)} />
                </div>
              </Field>
            </div>
            <Check label="Rounded corners (transparent outside)" checked={rounded} onChange={setRounded} />
            <Dropzone accept="image/*" onFiles={up.onFiles} hint="…or upload artwork to use instead of the letter" compact />
            {up.img && <button type="button" className="btn-secondary" onClick={up.clear}>Remove uploaded artwork</button>}
            <ErrorBox message={up.error} />
          </div>
        </div>
        <Field label="Sizes to include (px)">
          <div className="flex flex-wrap gap-3">
            {ICON_SIZES.map((s) => (
              <Check key={s} label={String(s)} checked={sizes.includes(s)}
                onChange={(v) => setSizes((x) => v ? [...x, s] : x.filter((y) => y !== s))} />
            ))}
          </div>
        </Field>
        <Note>Covers iOS (1024, 180, 152, 120, 76), Android/PWA (512, 192, 144, 96, 72, 48). Note: app stores usually want the 1024 master without rounded corners — untick rounding for that export.</Note>
        <DownloadButton label={`Download ${sizes.length} icons (ZIP)`} disabled={!sizes.length} onClick={downloadZip} />
      </Panel>
    </div>
  );
}

const SPLASH_SIZES: [string, number, number][] = [
  ['iPhone 15 Pro Max (1290×2796)', 1290, 2796],
  ['iPhone 14/15 (1179×2556)', 1179, 2556],
  ['iPhone SE (750×1334)', 750, 1334],
  ['iPad Pro 12.9" (2048×2732)', 2048, 2732],
  ['Android FHD+ (1080×2400)', 1080, 2400],
  ['Android HD (720×1600)', 720, 1600],
];
export function SplashScreenGenerator() {
  const [name, setName] = useState('Mika Tools');
  const [tagline, setTagline] = useState('All your everyday tools');
  const [letter, setLetter] = useState('M');
  const [c1, setC1] = useState('#ff0080');
  const [c2, setC2] = useState('#7928ca');
  const [sizeIdx, setSizeIdx] = useState(0);
  const previewRef = useRef<HTMLCanvasElement>(null);
  const [, w, h] = SPLASH_SIZES[sizeIdx];
  const draw = (canvas: HTMLCanvasElement, W: number, H: number) => {
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d')!;
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, c1); g.addColorStop(1, c2);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const box = Math.min(W, H) * 0.34;
    ctx.save();
    roundRect(ctx, (W - box) / 2, H * 0.34 - box / 2, box, box, box * 0.22);
    ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center';
    ctx.font = `700 ${box * 0.58}px system-ui, sans-serif`;
    ctx.textBaseline = 'middle';
    ctx.fillText((letter.trim() || 'M').slice(0, 2), W / 2, H * 0.34 + box * 0.02);
    ctx.font = `700 ${Math.min(W, H) * 0.075}px system-ui, sans-serif`;
    ctx.fillText(name || 'App Name', W / 2, H * 0.55);
    ctx.globalAlpha = 0.85;
    ctx.font = `400 ${Math.min(W, H) * 0.04}px system-ui, sans-serif`;
    ctx.fillText(tagline, W / 2, H * 0.55 + Math.min(W, H) * 0.075);
    ctx.globalAlpha = 1;
  };
  useEffect(() => { if (previewRef.current) draw(previewRef.current, 360, Math.round(360 * h / w)); }); // eslint-disable-line react-hooks/exhaustive-deps
  const download = async (all: boolean) => {
    if (!all) {
      const c = document.createElement('canvas'); draw(c, w, h);
      downloadBlob(await canvasToBlob(c, 'image/png'), `splash-${w}x${h}.png`);
      return;
    }
    const { default: JSZip } = await import('jszip');
    const zip = new JSZip();
    for (const [, W, H] of SPLASH_SIZES) {
      const c = document.createElement('canvas'); draw(c, W, H);
      zip.file(`splash-${W}x${H}.png`, await canvasToBlob(c, 'image/png'));
    }
    downloadBlob(await zip.generateAsync({ type: 'blob' }), 'splash-screens.zip');
  };
  return (
    <div className="space-y-4">
      <Panel>
        <div className="flex flex-wrap gap-6">
          <canvas ref={previewRef} className="max-h-96 w-auto rounded-2xl shadow-lg" aria-label="Splash screen preview" />
          <div className="min-w-64 flex-1 space-y-4">
            <Field label="App name"><input aria-label="Splash app name" className="input" value={name} onChange={(e) => setName(e.target.value)} /></Field>
            <Field label="Tagline"><input aria-label="Splash tagline" className="input" value={tagline} onChange={(e) => setTagline(e.target.value)} /></Field>
            <div className={grid2}>
              <Field label="Letter(s)"><input aria-label="Splash letter" className="input" maxLength={2} value={letter} onChange={(e) => setLetter(e.target.value)} /></Field>
              <Field label="Gradient colours">
                <div className="flex gap-2">
                  <input aria-label="Splash colour 1" type="color" className="h-10 w-14 cursor-pointer rounded-lg border" value={c1} onChange={(e) => setC1(e.target.value)} />
                  <input aria-label="Splash colour 2" type="color" className="h-10 w-14 cursor-pointer rounded-lg border" value={c2} onChange={(e) => setC2(e.target.value)} />
                </div>
              </Field>
            </div>
            <Field label="Device size">
              <select aria-label="Splash size" className="input" value={sizeIdx} onChange={(e) => setSizeIdx(Number(e.target.value))}>
                {SPLASH_SIZES.map(([label], i) => <option key={label} value={i}>{label}</option>)}
              </select>
            </Field>
            <div className="flex flex-wrap gap-2">
              <DownloadButton label={`Download PNG (${w}×${h})`} onClick={() => download(false)} />
              <DownloadButton label="Download all sizes (ZIP)" onClick={() => download(true)} />
            </div>
          </div>
        </div>
      </Panel>
    </div>
  );
}

export function DeviceFrameGenerator() {
  const [device, setDevice] = useState<'phone' | 'laptop' | 'tablet'>('phone');
  const [bg, setBg] = useState('#111827');
  const [transparent, setTransparent] = useState(false);
  const up = useUploadedImage();
  const previewRef = useRef<HTMLCanvasElement>(null);
  const dims = device === 'phone' ? [900, 1800] : device === 'tablet' ? [1500, 2000] : [1920, 1280];
  const draw = (canvas: HTMLCanvasElement) => {
    const [W, H] = dims;
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, W, H);
    if (!transparent) { ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H); }
    const pad = device === 'laptop' ? 90 : 70;
    const fw = W - pad * 2;
    const fh = device === 'laptop' ? H - 260 : H - pad * 2;
    const fx = pad, fy = device === 'laptop' ? 70 : pad;
    const radius = device === 'phone' ? 90 : 36;
    // body
    roundRect(ctx, fx, fy, fw, fh, radius);
    ctx.fillStyle = '#1f2937'; ctx.fill();
    ctx.strokeStyle = '#4b5563'; ctx.lineWidth = 4; ctx.stroke();
    // screen
    const bezel = device === 'phone' ? 26 : 30;
    ctx.save();
    roundRect(ctx, fx + bezel, fy + bezel, fw - bezel * 2, fh - bezel * 2, Math.max(12, radius - bezel));
    ctx.clip();
    if (up.img) drawCover(ctx, up.img, fx + bezel, fy + bezel, fw - bezel * 2, fh - bezel * 2);
    else {
      const g = ctx.createLinearGradient(fx, fy, fx + fw, fy + fh);
      g.addColorStop(0, '#ff0080'); g.addColorStop(1, '#7928ca');
      ctx.fillStyle = g; ctx.fillRect(fx, fy, fw, fh);
      ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center';
      ctx.font = `700 ${fw * 0.09}px system-ui, sans-serif`;
      ctx.fillText('Your screenshot', W / 2, fy + fh / 2);
      ctx.font = `400 ${fw * 0.045}px system-ui, sans-serif`;
      ctx.fillText('Upload an image to replace this', W / 2, fy + fh / 2 + fw * 0.09);
    }
    ctx.restore();
    if (device === 'phone') {
      roundRect(ctx, W / 2 - 90, fy + bezel + 18, 180, 34, 17);
      ctx.fillStyle = '#111827'; ctx.fill();
    }
    if (device === 'laptop') {
      // base
      roundRect(ctx, fx - 60, fy + fh + 8, fw + 120, 42, 18);
      ctx.fillStyle = '#374151'; ctx.fill();
      roundRect(ctx, W / 2 - 130, fy + fh + 8, 260, 16, 8);
      ctx.fillStyle = '#1f2937'; ctx.fill();
    }
  };
  useEffect(() => { if (previewRef.current) draw(previewRef.current); }); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="space-y-4">
      <Panel>
        <div className="flex flex-wrap gap-6">
          <canvas ref={previewRef} className="max-h-[28rem] w-auto rounded-2xl shadow-lg" aria-label="Device frame preview" />
          <div className="min-w-64 flex-1 space-y-4">
            <Field label="Device">
              <select aria-label="Device type" className="input" value={device} onChange={(e) => setDevice(e.target.value as typeof device)}>
                <option value="phone">Phone (900×1800)</option>
                <option value="tablet">Tablet (1500×2000)</option>
                <option value="laptop">Laptop (1920×1280)</option>
              </select>
            </Field>
            <Field label="Background colour">
              <input aria-label="Frame background" type="color" className="h-10 w-20 cursor-pointer rounded-lg border" value={bg} onChange={(e) => setBg(e.target.value)} />
            </Field>
            <Check label="Transparent background (PNG alpha)" checked={transparent} onChange={setTransparent} />
            <Dropzone accept="image/*" onFiles={up.onFiles} hint="Upload a screenshot to place inside the frame" compact />
            {up.img && <button type="button" className="btn-secondary" onClick={up.clear}>Remove screenshot</button>}
            <ErrorBox message={up.error} />
            <DownloadButton label="Download PNG" onClick={async () => {
              const c = document.createElement('canvas'); draw(c);
              downloadBlob(await canvasToBlob(c, 'image/png'), `${device}-frame.png`);
            }} />
          </div>
        </div>
      </Panel>
    </div>
  );
}

/* ---------------- 19. Color mixer ---------------- */
const hexRgb = (hex: string): [number, number, number] => {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return [0, 0, 0];
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const toHex = (r: number, g: number, b: number) =>
  '#' + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
export function ColorMixer() {
  const [a, setA] = useState('#ff0000');
  const [b, setB] = useState('#0000ff');
  const [ratio, setRatio] = useState(50);
  const t = ratio / 100;
  const [ar, ag, ab] = hexRgb(a), [br, bgc, bb] = hexRgb(b);
  const srgb = toHex(ar + (br - ar) * t, ag + (bgc - ag) * t, ab + (bb - ab) * t);
  const lin = (v: number) => { const s = v / 255; return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); };
  const unlin = (v: number) => 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055);
  const linear = toHex(
    unlin(lin(ar) + (lin(br) - lin(ar)) * t),
    unlin(lin(ag) + (lin(bgc) - lin(ag)) * t),
    unlin(lin(ab) + (lin(bb) - lin(ab)) * t),
  );
  const steps = [0, 25, 50, 75, 100].map((p) => {
    const u = p / 100;
    return toHex(ar + (br - ar) * u, ag + (bgc - ag) * u, ab + (bb - ab) * u);
  });
  const swatch = (hex: string, label: string) => (
    <div className="flex-1">
      <div className="h-24 rounded-2xl border shadow-inner" style={{ background: hex }} />
      <div className="mt-2 text-center font-mono text-sm font-semibold">{hex}</div>
      <div className="text-center text-xs opacity-60">{label}</div>
    </div>
  );
  return (
    <div className="space-y-4">
      <Panel>
        <div className={grid2}>
          <Field label="Colour A">
            <div className="flex gap-2">
              <input aria-label="Colour A picker" type="color" className="h-10 w-14 cursor-pointer rounded-lg border" value={a} onChange={(e) => setA(e.target.value)} />
              <input aria-label="Colour A hex" className="input font-mono" value={a} onChange={(e) => setA(e.target.value)} />
            </div>
          </Field>
          <Field label="Colour B">
            <div className="flex gap-2">
              <input aria-label="Colour B picker" type="color" className="h-10 w-14 cursor-pointer rounded-lg border" value={b} onChange={(e) => setB(e.target.value)} />
              <input aria-label="Colour B hex" className="input font-mono" value={b} onChange={(e) => setB(e.target.value)} />
            </div>
          </Field>
        </div>
        <Field label={`Mix ratio — ${100 - ratio}% A / ${ratio}% B`}>
          <input aria-label="Mix ratio" type="range" min={0} max={100} className="w-full accent-violet-600" value={ratio} onChange={(e) => setRatio(Number(e.target.value))} />
        </Field>
        <div className="flex gap-4">
          {swatch(srgb, 'sRGB mix (CSS color-mix default space)')}
          {swatch(linear, 'Linear-light mix (physically brighter midpoint)')}
        </div>
        <div>
          <span className="label">Blend steps (sRGB)</span>
          <div className="flex overflow-hidden rounded-2xl border">
            {steps.map((s, i) => (
              <div key={i} className="flex-1 py-6 text-center font-mono text-xs" style={{ background: s, color: i < 3 ? '#fff' : '#111' }}>{s}</div>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <CopyButton text={srgb} label="Copy sRGB mix" />
          <CopyButton text={`color-mix(in srgb, ${a} ${100 - ratio}%, ${b} ${ratio}%)`} label="Copy CSS color-mix" />
        </div>
      </Panel>
    </div>
  );
}

/* ---------------- 20. Gradient border generator ---------------- */
export function GradientBorderGenerator() {
  const [c1, setC1] = useState('#ff0080');
  const [c2, setC2] = useState('#7928ca');
  const [angle, setAngle] = useState(135);
  const [width, setWidth] = useState(3);
  const [radius, setRadius] = useState(16);
  const [bg, setBg] = useState('#ffffff');
  const [technique, setTechnique] = useState<'clip' | 'image'>('clip');
  const gradient = `linear-gradient(${angle}deg, ${c1}, ${c2})`;
  const css = technique === 'clip'
    ? `.gradient-border {\n  border: ${width}px solid transparent;\n  border-radius: ${radius}px;\n  background:\n    linear-gradient(${bg}, ${bg}) padding-box,\n    ${gradient} border-box;\n}`
    : `.gradient-border {\n  border: ${width}px solid;\n  border-image: ${gradient} 1;\n  /* Note: border-image ignores border-radius */\n}`;
  return (
    <div className="space-y-4">
      <Panel>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Gradient colours">
            <div className="flex gap-2">
              <input aria-label="Border colour 1" type="color" className="h-10 w-14 cursor-pointer rounded-lg border" value={c1} onChange={(e) => setC1(e.target.value)} />
              <input aria-label="Border colour 2" type="color" className="h-10 w-14 cursor-pointer rounded-lg border" value={c2} onChange={(e) => setC2(e.target.value)} />
            </div>
          </Field>
          <Field label="Inner background">
            <input aria-label="Border inner background" type="color" className="h-10 w-20 cursor-pointer rounded-lg border" value={bg} onChange={(e) => setBg(e.target.value)} />
          </Field>
          <Field label="Technique">
            <select aria-label="Border technique" className="input" value={technique} onChange={(e) => setTechnique(e.target.value as typeof technique)}>
              <option value="clip">background-clip (supports radius)</option>
              <option value="image">border-image (square corners)</option>
            </select>
          </Field>
          <Field label={`Angle ${angle}°`}><input aria-label="Gradient angle" type="range" min={0} max={360} className="w-full accent-violet-600" value={angle} onChange={(e) => setAngle(Number(e.target.value))} /></Field>
          <Field label={`Border width ${width}px`}><input aria-label="Border width" type="range" min={1} max={24} className="w-full accent-violet-600" value={width} onChange={(e) => setWidth(Number(e.target.value))} /></Field>
          <Field label={`Corner radius ${radius}px`}><input aria-label="Border radius" type="range" min={0} max={64} className="w-full accent-violet-600" value={radius} onChange={(e) => setRadius(Number(e.target.value))} /></Field>
        </div>
        <div className="flex justify-center rounded-2xl bg-neutral-100 p-8 dark:bg-neutral-800/60">
          <div className="px-10 py-8 text-center font-semibold text-neutral-800" style={technique === 'clip'
            ? { border: `${width}px solid transparent`, borderRadius: radius, background: `linear-gradient(${bg}, ${bg}) padding-box, ${gradient} border-box` }
            : { border: `${width}px solid`, borderImage: `${gradient} 1`, background: bg }}>
            Gradient border preview
          </div>
        </div>
      </Panel>
      <OutputPanel label="CSS" value={css} downloadName="gradient-border.css" />
    </div>
  );
}
