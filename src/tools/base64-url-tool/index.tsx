import { useMemo, useState } from 'react';
import {
  ArrowLeftRight, ArrowRight, Binary, FileUp, Image as ImageIcon,
  Link2, Sparkles, Trash2, X, XCircle,
} from 'lucide-react';
import { CopyButton, DownloadButton, Dropzone, useToast } from '../../components/ui/primitives';
import { baseName, downloadText, formatBytes } from '../../lib/utils';

/* ---------------- Base64 helpers (UTF-8 safe, chunked) ---------------- */

const CHUNK = 0x8000;

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += CHUNK) {
    binary += String.fromCharCode(...bytes.subarray(i, i + CHUNK));
  }
  return btoa(binary);
}

function encodeBase64Text(text: string): string {
  return bytesToBase64(new TextEncoder().encode(text));
}

function decodeBase64Text(input: string): string {
  // Accept standard + URL-safe alphabets, ignore whitespace, restore padding.
  const cleaned = input.replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
  if (cleaned.length === 0) return '';
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(cleaned)) {
    throw new Error('That contains characters that are not valid Base64 (A–Z, a–z, 0–9, +, /, =).');
  }
  const unpadded = cleaned.replace(/=+$/, '');
  if (unpadded.length % 4 === 1) {
    throw new Error('Invalid Base64 length — a valid Base64 string can\'t end with a single leftover character. Check nothing was cut off when copying.');
  }
  const padded = unpadded + '='.repeat((4 - (unpadded.length % 4)) % 4);
  let binary: string;
  try {
    binary = atob(padded);
  } catch {
    throw new Error('That is not valid Base64. Check for missing or extra characters.');
  }
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    throw new Error('Decoded successfully, but the result is not valid UTF-8 text — it may be binary data (an image or file) rather than text.');
  }
}

/* ---------------- URL helpers ---------------- */

function convertUrl(text: string, direction: 'encode' | 'decode', fullUrl: boolean): string {
  try {
    if (direction === 'encode') return fullUrl ? encodeURI(text) : encodeURIComponent(text);
    return fullUrl ? decodeURI(text) : decodeURIComponent(text);
  } catch {
    throw new Error(
      direction === 'decode'
        ? 'That is not valid percent-encoding — look for a stray "%" that isn\'t followed by two hex digits (like %20).'
        : 'That text contains a lone surrogate character and can\'t be percent-encoded.',
    );
  }
}

const SAMPLES: Record<string, string> = {
  'base64-encode': 'Hello, Mika Tools! 👋 বাংলা · 日本語 · Ñoño — UTF-8 safe ✓',
  'base64-decode': 'SGVsbG8sIFRvb2xCb3ggT25lISDwn5GL',
  'url-encode': 'https://example.com/search?q=hello world & বাংলা&sort=price<low>',
  'url-decode': 'https%3A%2F%2Fexample.com%2Fsearch%3Fq%3Dhello%20world%20%26%20%E0%A6%AC%E0%A6%BE%E0%A6%82%E0%A6%B2%E0%A6%BE',
};

interface FileResult {
  name: string;
  type: string;
  size: number;
  base64: string;
  dataUri: string;
}

/* ---------------- main tool ---------------- */

export default function Base64UrlTool() {
  const toast = useToast();
  const [mode, setMode] = useState<'base64' | 'url'>('base64');
  const [direction, setDirection] = useState<'encode' | 'decode'>('encode');
  const [fullUrl, setFullUrl] = useState(false);
  const [input, setInput] = useState('');
  const [fileResult, setFileResult] = useState<FileResult | null>(null);
  const [fileBusy, setFileBusy] = useState(false);

  const { output, error } = useMemo<{ output: string; error: string | null }>(() => {
    if (!input) return { output: '', error: null };
    try {
      const out = mode === 'base64'
        ? (direction === 'encode' ? encodeBase64Text(input) : decodeBase64Text(input))
        : convertUrl(input, direction, fullUrl);
      return { output: out, error: null };
    } catch (e) {
      return { output: '', error: e instanceof Error ? e.message : 'Conversion failed.' };
    }
  }, [input, mode, direction, fullUrl]);

  const swap = () => {
    if (!output) return;
    setInput(output);
    setDirection((d) => (d === 'encode' ? 'decode' : 'encode'));
  };

  const clear = () => { setInput(''); setFileResult(null); };

  const loadSample = () => setInput(SAMPLES[`${mode}-${direction}`]);

  const handleFile = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setFileBusy(true);
    try {
      const buf = await file.arrayBuffer();
      const base64 = bytesToBase64(new Uint8Array(buf));
      const type = file.type || 'application/octet-stream';
      setFileResult({
        name: file.name,
        type,
        size: file.size,
        base64,
        dataUri: `data:${type};base64,${base64}`,
      });
      toast('File converted to Base64');
    } catch {
      toast('Could not read that file');
    } finally {
      setFileBusy(false);
    }
  };

  const inBytes = useMemo(() => new TextEncoder().encode(input).length, [input]);
  const outBytes = useMemo(() => new TextEncoder().encode(output).length, [output]);
  const verb = direction === 'encode' ? 'Encode' : 'Decode';

  return (
    <div className="space-y-5">
      <div className="panel">
        {/* Mode + direction controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className={`chip ${mode === 'base64' ? 'chip-active' : ''}`}
            onClick={() => setMode('base64')}>
            <Binary className="h-4 w-4" /> Base64
          </button>
          <button type="button" className={`chip ${mode === 'url' ? 'chip-active' : ''}`}
            onClick={() => setMode('url')}>
            <Link2 className="h-4 w-4" /> URL encoding
          </button>
          <span className="mx-1 hidden h-6 w-px bg-neutral-200 dark:bg-neutral-800 sm:block" />
          <button type="button" className={`chip ${direction === 'encode' ? 'chip-active' : ''}`}
            onClick={() => setDirection('encode')}>
            Encode
          </button>
          <button type="button" className={`chip ${direction === 'decode' ? 'chip-active' : ''}`}
            onClick={() => setDirection('decode')}>
            Decode
          </button>
          {mode === 'url' && (
            <button type="button" className={`chip ${fullUrl ? 'chip-active' : ''}`}
              onClick={() => setFullUrl((f) => !f)} aria-pressed={fullUrl}
              title="Keep : / ? & = etc. intact — for encoding a whole URL instead of one component">
              Full URL (encodeURI)
            </button>
          )}
          <span className="flex-1" />
          <button type="button" className="btn-secondary" onClick={loadSample}>
            <Sparkles className="h-4 w-4" /> Load Sample
          </button>
          <button type="button" className="btn-secondary" onClick={clear} disabled={!input && !fileResult}>
            <Trash2 className="h-4 w-4" /> Clear
          </button>
        </div>

        <p className="mt-3 text-sm opacity-60">
          {mode === 'base64'
            ? 'UTF-8 safe — emoji, বাংলা, 日本語 and every other script survive the round trip. Decoding also accepts URL-safe Base64 (- and _) and missing padding.'
            : fullUrl
              ? 'Full-URL mode uses encodeURI / decodeURI, so : / ? & = # stay intact. Use it on a complete address, not on a single query value.'
              : 'Component mode uses encodeURIComponent / decodeURIComponent — every reserved character is escaped. Use it for query values, path segments and form data. Note: "+" is left as-is when decoding (it only means space in form submissions).'}
        </p>

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300" role="alert">
            <XCircle className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="font-semibold">Can&apos;t {verb.toLowerCase()} that</p>
              <p className="mt-0.5 opacity-90">{error}</p>
            </div>
          </div>
        )}

        {/* Input / swap / output */}
        <div className="mt-5 grid items-start gap-4 lg:grid-cols-[1fr_auto_1fr]">
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label htmlFor="b64-input" className="label !mb-0">
                {direction === 'encode' ? 'Plain text' : mode === 'base64' ? 'Base64' : 'Percent-encoded'}
              </label>
              <span className="text-xs opacity-50">{input.length.toLocaleString()} chars · {formatBytes(inBytes)}</span>
            </div>
            <textarea
              id="b64-input"
              className="input h-56 resize-y font-mono !text-[13px]"
              placeholder={direction === 'encode'
                ? 'Type or paste text to encode…'
                : mode === 'base64' ? 'Paste Base64 to decode…' : 'Paste percent-encoded text to decode…'}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
            />
            <div className="mt-3"><CopyButton text={input} label="Copy input" /></div>
          </div>

          <div className="flex justify-center lg:pt-24">
            <button type="button" className="btn-secondary !px-3" onClick={swap} disabled={!output}
              title="Swap — use the output as the new input and flip direction" aria-label="Swap input and output">
              <ArrowLeftRight className="h-4 w-4 rotate-90 lg:rotate-0" />
            </button>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="label !mb-0">
                {direction === 'encode' ? (mode === 'base64' ? 'Base64' : 'Percent-encoded') : 'Plain text'}
              </span>
              <span className="text-xs opacity-50">
                {output ? `${output.length.toLocaleString()} chars · ${formatBytes(outBytes)}` : ''}
              </span>
            </div>
            {output ? (
              <textarea
                className="input h-56 resize-y font-mono !text-[13px]"
                value={output}
                readOnly
                aria-label="Converted output"
                onFocus={(e) => e.target.select()}
              />
            ) : (
              <div className="flex h-56 flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-neutral-200 text-center dark:border-neutral-800">
                {mode === 'base64' ? <Binary className="h-8 w-8 opacity-30" /> : <Link2 className="h-8 w-8 opacity-30" />}
                <p className="max-w-[16rem] text-sm opacity-55">
                  {error
                    ? 'No output — fix the input above.'
                    : `Your ${verb.toLowerCase()}d result appears here as you type.`}
                </p>
              </div>
            )}
            <div className="mt-3 flex flex-wrap gap-2">
              <CopyButton text={output} label="Copy output" />
              <DownloadButton
                label="Download .txt"
                disabled={!output}
                onClick={() => downloadText(output, `${mode}-${direction}d.txt`)}
              />
            </div>
          </div>
        </div>
      </div>

      {/* File → Base64 */}
      {mode === 'base64' && (
        <div className="panel">
          <h3 className="mb-1 flex items-center gap-2 text-sm font-semibold">
            <FileUp className="h-4 w-4 text-violet-500" /> File → Base64 Data URI
          </h3>
          <p className="mb-4 text-sm opacity-60">
            Turn any file into a <code className="font-mono text-[13px]">data:</code> URI you can paste into
            HTML, CSS or JSON. The file is read locally — it never leaves your device.
          </p>

          {!fileResult ? (
            <Dropzone
              compact
              onFiles={handleFile}
              hint={fileBusy ? 'Converting…' : 'Any file type. Processed locally — nothing is uploaded.'}
            />
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-3 rounded-xl bg-neutral-50 px-4 py-3 dark:bg-neutral-950">
                {fileResult.type.startsWith('image/') ? (
                  <img
                    src={fileResult.dataUri}
                    alt={`Preview of ${fileResult.name}`}
                    className="h-16 w-16 shrink-0 rounded-lg border border-neutral-200 object-contain dark:border-neutral-800"
                  />
                ) : (
                  <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg border border-neutral-200 dark:border-neutral-800">
                    <FileUp className="h-6 w-6 opacity-40" />
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{fileResult.name}</p>
                  <p className="text-sm opacity-60">
                    {fileResult.type} · {formatBytes(fileResult.size)} →{' '}
                    {fileResult.base64.length.toLocaleString()} Base64 chars ({formatBytes(fileResult.base64.length)})
                  </p>
                  {fileResult.type.startsWith('image/') && (
                    <p className="mt-0.5 flex items-center gap-1 text-xs opacity-50">
                      <ImageIcon className="h-3.5 w-3.5" /> Preview rendered from the Data URI itself
                    </p>
                  )}
                </div>
                <button type="button" className="btn-secondary !px-3"
                  onClick={() => setFileResult(null)} aria-label="Remove file">
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div>
                <span className="label">Data URI preview</span>
                <pre className="max-h-28 overflow-auto break-all whitespace-pre-wrap rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3 font-mono text-xs leading-relaxed dark:border-neutral-800 dark:bg-neutral-950">
                  {fileResult.dataUri.length > 600
                    ? `${fileResult.dataUri.slice(0, 600)}…`
                    : fileResult.dataUri}
                </pre>
                {fileResult.dataUri.length > 600 && (
                  <p className="mt-1 text-xs opacity-50">
                    Showing the first 600 of {fileResult.dataUri.length.toLocaleString()} characters — Copy and Download use the full string.
                  </p>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                <CopyButton text={fileResult.dataUri} label="Copy Data URI" />
                <CopyButton text={fileResult.base64} label="Copy raw Base64" />
                <DownloadButton
                  label="Download .txt"
                  onClick={() => downloadText(fileResult.dataUri, `${baseName(fileResult.name)}-data-uri.txt`)}
                />
                <button type="button" className="btn-secondary"
                  onClick={() => { setDirection('decode'); setInput(fileResult.base64); }}>
                  Decode it above <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
