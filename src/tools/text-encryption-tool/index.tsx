import { useState } from 'react';
import { CalcError, ModeTabs } from '../../components/calc';
import { AreaField, TextField } from '../../components/socialtool';
import { CopyButton } from '../../components/ui/primitives';

const PREFIX = 'MKT1.';
const ITERATIONS = 210_000;

const b64encode = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes));
const b64decode = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function deriveKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
  const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: salt as BufferSource, iterations: ITERATIONS, hash: 'SHA-256' },
    material, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt'],
  );
}

async function encryptText(plain: string, password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(password, salt);
  const cipher = new Uint8Array(await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: iv as BufferSource }, key, new TextEncoder().encode(plain),
  ));
  const packed = new Uint8Array(salt.length + iv.length + cipher.length);
  packed.set(salt); packed.set(iv, salt.length); packed.set(cipher, salt.length + iv.length);
  return PREFIX + b64encode(packed);
}

async function decryptText(payload: string, password: string): Promise<string> {
  const trimmed = payload.trim();
  if (!trimmed.startsWith(PREFIX)) throw new Error('format');
  const packed = b64decode(trimmed.slice(PREFIX.length));
  if (packed.length < 16 + 12 + 16) throw new Error('format');
  const salt = packed.slice(0, 16), iv = packed.slice(16, 28), cipher = packed.slice(28);
  const key = await deriveKey(password, salt);
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: iv as BufferSource }, key, cipher as BufferSource);
  return new TextDecoder().decode(plain);
}

export default function TextEncryptionTool() {
  const [mode, setMode] = useState<'encrypt' | 'decrypt'>('encrypt');
  const [input, setInput] = useState('Meet me at the usual place at 9 PM. 🔐');
  const [password, setPassword] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const run = async () => {
    setError(null); setOutput('');
    if (!input.trim()) { setError(mode === 'encrypt' ? 'Enter text to encrypt.' : 'Paste an encrypted MKT1.… message.'); return; }
    if (password.length < 4) { setError('Use a password of at least 4 characters (longer is much stronger).'); return; }
    setBusy(true);
    try {
      setOutput(mode === 'encrypt' ? await encryptText(input, password) : await decryptText(input, password));
    } catch (e) {
      setError(mode === 'decrypt'
        ? 'Decryption failed — wrong password, or the message was altered/corrupted. AES-GCM refuses to guess.'
        : `Encryption failed in this browser (${e instanceof Error ? e.message : 'unknown error'}).`);
    } finally { setBusy(false); }
  };

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <ModeTabs value={mode} onChange={(m) => { setMode(m); setOutput(''); setError(null); }}
          options={[{ value: 'encrypt', label: 'Encrypt' }, { value: 'decrypt', label: 'Decrypt' }]} />
        <AreaField label={mode === 'encrypt' ? 'Plain text' : 'Encrypted message (MKT1.…)'}
          value={input} onChange={setInput} rows={4} />
        <TextField label="Password" value={password} onChange={setPassword} placeholder="Shared secret password" />
        <CalcError message={error} />
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" className="btn-primary" onClick={run} disabled={busy}>
            {busy ? 'Working…' : mode === 'encrypt' ? 'Encrypt text' : 'Decrypt text'}
          </button>
          <span className="text-sm opacity-70">AES-256-GCM · PBKDF2-SHA-256 ({ITERATIONS.toLocaleString('en-US')} iterations) · random salt + IV per message</span>
        </div>
      </div>
      {output && (
        <div className="panel space-y-3">
          <span className="label">{mode === 'encrypt' ? 'Encrypted message — safe to send anywhere' : 'Decrypted text'}</span>
          <textarea aria-label="Result" readOnly rows={4} value={output}
            className="input w-full break-all font-mono text-sm" onFocus={(e) => e.target.select()} />
          <div className="flex justify-end"><CopyButton text={output} label="Copy result" /></div>
          {mode === 'encrypt' && (
            <p className="text-sm opacity-70">The recipient needs this exact text plus the password (share the password separately). Without it, the message cannot be recovered — not even by us.</p>
          )}
        </div>
      )}
    </div>
  );
}
