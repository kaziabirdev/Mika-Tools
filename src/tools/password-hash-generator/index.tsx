import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CircleAlert, Dices, Eraser, FileText, Hash, KeyRound, RefreshCw, ShieldCheck, X,
} from 'lucide-react';
import { CopyButton, Dropzone, LoadingSpinner, useToast } from '../../components/ui/primitives';
import { formatBytes } from '../../lib/utils';
import { WORDLIST } from './wordlist';
import CustomSelect from '../../components/CustomSelect';

/* ------------------------------------------------------------------ */
/* Cryptographically secure randomness (rejection sampling, no bias)  */
/* ------------------------------------------------------------------ */

/** Uniform integer in [0, max) using crypto.getRandomValues. */
function secureRandomInt(max: number): number {
  if (max <= 0) throw new Error('max must be positive');
  const limit = Math.floor(0x100000000 / max) * max; // largest multiple of max ≤ 2^32
  const buf = new Uint32Array(1);
  let value: number;
  do {
    crypto.getRandomValues(buf);
    value = buf[0];
  } while (value >= limit); // reject values that would cause modulo bias
  return value % max;
}

function pick<T>(items: readonly T[]): T {
  return items[secureRandomInt(items.length)];
}

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = secureRandomInt(i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/* ------------------------------------------------------------------ */
/* Password / passphrase generation                                    */
/* ------------------------------------------------------------------ */

const CLASSES = {
  lower: { label: 'Lowercase (a–z)', chars: 'abcdefghijklmnopqrstuvwxyz' },
  upper: { label: 'Uppercase (A–Z)', chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' },
  digits: { label: 'Digits (0–9)', chars: '0123456789' },
  symbols: { label: 'Symbols (!@#$…)', chars: '!@#$%^&*()-_=+[]{};:,.<>?/' },
} as const;

type ClassKey = keyof typeof CLASSES;
const AMBIGUOUS = new Set('Il1O0|`\'"'.split(''));

interface PasswordOptions {
  length: number;
  classes: Record<ClassKey, boolean>;
  excludeAmbiguous: boolean;
}

function classChars(key: ClassKey, excludeAmbiguous: boolean): string {
  const chars = CLASSES[key].chars;
  return excludeAmbiguous ? chars.split('').filter((c) => !AMBIGUOUS.has(c)).join('') : chars;
}

function generatePassword(options: PasswordOptions): string {
  const selected = (Object.keys(CLASSES) as ClassKey[]).filter((k) => options.classes[k]);
  if (selected.length === 0) return '';
  const pools = selected.map((k) => classChars(k, options.excludeAmbiguous));
  const union = pools.join('');
  // Guarantee at least one character from every selected class…
  const chars: string[] = pools.map((pool) => pool[secureRandomInt(pool.length)]);
  // …then fill the rest from the combined pool and shuffle so the
  // guaranteed characters are not in predictable positions.
  while (chars.length < options.length) {
    chars.push(union[secureRandomInt(union.length)]);
  }
  return shuffle(chars).join('');
}

function passwordEntropy(options: PasswordOptions): number {
  const selected = (Object.keys(CLASSES) as ClassKey[]).filter((k) => options.classes[k]);
  const poolSize = selected.reduce(
    (sum, k) => sum + classChars(k, options.excludeAmbiguous).length,
    0,
  );
  if (poolSize === 0) return 0;
  return options.length * Math.log2(poolSize);
}

interface PassphraseOptions {
  words: number;
  separator: string;
  capitalize: boolean;
  addNumber: boolean;
}

function generatePassphrase(options: PassphraseOptions): string {
  const words = Array.from({ length: options.words }, () => {
    const word = pick(WORDLIST);
    return options.capitalize ? word[0].toUpperCase() + word.slice(1) : word;
  });
  let phrase = words.join(options.separator);
  if (options.addNumber) {
    const number = String(secureRandomInt(100)).padStart(2, '0');
    phrase += (options.separator || '') + number;
  }
  return phrase;
}

function passphraseEntropy(options: PassphraseOptions): number {
  return options.words * Math.log2(WORDLIST.length) + (options.addNumber ? Math.log2(100) : 0);
}

function strengthLabel(bits: number): { label: string; color: string } {
  if (bits < 40) return { label: 'Weak', color: 'bg-red-500' };
  if (bits < 60) return { label: 'Fair', color: 'bg-amber-500' };
  if (bits < 80) return { label: 'Good', color: 'bg-lime-500' };
  if (bits < 100) return { label: 'Strong', color: 'bg-emerald-500' };
  return { label: 'Excellent', color: 'bg-emerald-600' };
}

/* ------------------------------------------------------------------ */
/* Hashing                                                             */
/* ------------------------------------------------------------------ */

const ALGORITHMS = ['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512'] as const;
type Algorithm = (typeof ALGORITHMS)[number];

async function digestAll(data: BufferSource): Promise<Record<Algorithm, string>> {
  const entries = await Promise.all(
    ALGORITHMS.map(async (algo) => {
      const hash = await crypto.subtle.digest(algo, data);
      const hex = Array.from(new Uint8Array(hash))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
      return [algo, hex] as const;
    }),
  );
  return Object.fromEntries(entries) as Record<Algorithm, string>;
}

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

export default function PasswordHashGenerator() {
  const toast = useToast();
  const [mode, setMode] = useState<'password' | 'passphrase'>('password');

  const [length, setLength] = useState(16);
  const [classes, setClasses] = useState<Record<ClassKey, boolean>>({
    lower: true, upper: true, digits: true, symbols: true,
  });
  const [excludeAmbiguous, setExcludeAmbiguous] = useState(false);

  const [wordCount, setWordCount] = useState(5);
  const [separator, setSeparator] = useState('-');
  const [capitalize, setCapitalize] = useState(false);
  const [addNumber, setAddNumber] = useState(true);

  const [batch, setBatch] = useState(false);
  const [generated, setGenerated] = useState<string[]>([]);

  const passwordOptions = useMemo<PasswordOptions>(
    () => ({ length, classes, excludeAmbiguous }),
    [length, classes, excludeAmbiguous],
  );
  const passphraseOptions = useMemo<PassphraseOptions>(
    () => ({ words: wordCount, separator, capitalize, addNumber }),
    [wordCount, separator, capitalize, addNumber],
  );
  const noClassSelected = !Object.values(classes).some(Boolean);
  const entropy =
    mode === 'password' ? passwordEntropy(passwordOptions) : passphraseEntropy(passphraseOptions);
  const strength = strengthLabel(entropy);

  const regenerate = useCallback(() => {
    const count = batch ? 5 : 1;
    const make = () =>
      mode === 'password' ? generatePassword(passwordOptions) : generatePassphrase(passphraseOptions);
    setGenerated(Array.from({ length: count }, make).filter(Boolean));
  }, [batch, mode, passwordOptions, passphraseOptions]);

  // Generate on first load and whenever the options change.
  useEffect(() => { regenerate(); }, [regenerate]);

  /* Hash state */
  const [hashText, setHashText] = useState('');
  const [hashFile, setHashFile] = useState<File | null>(null);
  const [hashSource, setHashSource] = useState<'text' | 'file'>('text');
  const [hashes, setHashes] = useState<Record<Algorithm, string> | null>(null);
  const [hashing, setHashing] = useState(false);
  const [hashError, setHashError] = useState('');
  const hashRun = useRef(0);

  const subtleAvailable = typeof crypto !== 'undefined' && Boolean(crypto.subtle);

  useEffect(() => {
    const run = ++hashRun.current;
    if (!subtleAvailable) {
      setHashError('Web Crypto is unavailable here (it needs a secure context, e.g. HTTPS or localhost), so hashing is disabled.');
      setHashes(null);
      return;
    }
    if (hashSource === 'text' && !hashText) {
      setHashes(null);
      setHashError('');
      setHashing(false);
      return;
    }
    if (hashSource === 'file' && !hashFile) {
      setHashes(null);
      setHashing(false);
      return;
    }
    setHashing(true);
    (async () => {
      try {
        const data: BufferSource =
          hashSource === 'file' && hashFile
            ? await hashFile.arrayBuffer()
            : new TextEncoder().encode(hashText);
        const result = await digestAll(data);
        if (hashRun.current !== run) return;
        setHashes(result);
        setHashError('');
      } catch {
        if (hashRun.current !== run) return;
        setHashes(null);
        setHashError('Hashing failed. The file may be too large for available memory.');
      } finally {
        if (hashRun.current === run) setHashing(false);
      }
    })();
  }, [hashText, hashFile, hashSource, subtleAvailable]);

  const onHashFiles = (files: File[]) => {
    if (!files[0]) return;
    setHashFile(files[0]);
    setHashSource('file');
  };

  const clearHash = () => {
    setHashText('');
    setHashFile(null);
    setHashSource('text');
    setHashes(null);
    setHashError('');
  };

  const toggleRow = (
    id: string,
    label: string,
    checked: boolean,
    onChange: (v: boolean) => void,
  ) => (
    <label htmlFor={id} className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm dark:border-neutral-800">
      <span>{label}</span>
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 shrink-0 accent-violet-600"
      />
    </label>
  );

  return (
    <div className="space-y-5">
      {/* ---------------- Password generator ---------------- */}
      <section className="panel space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 font-semibold">
            <KeyRound className="h-5 w-5 text-violet-500" /> Password generator
          </h2>
          <span className="flex items-center gap-1.5 text-xs opacity-60">
            <ShieldCheck className="h-4 w-4" /> Generated locally with crypto.getRandomValues — never sent anywhere.
          </span>
        </div>

        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Generator mode">
          <button type="button" role="tab" aria-selected={mode === 'password'}
            className={`chip ${mode === 'password' ? 'chip-active' : ''}`}
            onClick={() => setMode('password')}>
            Password
          </button>
          <button type="button" role="tab" aria-selected={mode === 'passphrase'}
            className={`chip ${mode === 'passphrase' ? 'chip-active' : ''}`}
            onClick={() => setMode('passphrase')}>
            Passphrase
          </button>
        </div>

        {mode === 'password' ? (
          <div className="space-y-4">
            <div>
              <label className="label" htmlFor="pw-length">Length: {length} characters</label>
              <div className="flex items-center gap-3">
                <input id="pw-length" type="range" min={8} max={64} value={length}
                  onChange={(e) => setLength(Number(e.target.value))} className="flex-1" />
                <input aria-label="Length in characters" type="number" min={8} max={64}
                  value={length}
                  onChange={(e) => {
                    const n = Number(e.target.value);
                    if (Number.isFinite(n)) setLength(Math.min(64, Math.max(8, n || 8)));
                  }}
                  className="input !w-20 text-center" />
              </div>
              <div className="flex justify-between text-xs opacity-60"><span>8</span><span>64</span></div>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {(Object.keys(CLASSES) as ClassKey[]).map((key) =>
                toggleRow(`pw-class-${key}`, CLASSES[key].label, classes[key], (v) =>
                  setClasses((prev) => ({ ...prev, [key]: v })),
                ),
              )}
              {toggleRow('pw-ambiguous', 'Exclude ambiguous (I, l, 1, O, 0…)', excludeAmbiguous, setExcludeAmbiguous)}
              {toggleRow('pw-batch', 'Generate a batch of 5', batch, setBatch)}
            </div>
            {noClassSelected && (
              <p className="flex items-start gap-1.5 text-sm text-red-600 dark:text-red-400" role="alert">
                <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
                Select at least one character type to generate a password.
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="label" htmlFor="pp-words">Words: {wordCount}</label>
              <input id="pp-words" type="range" min={3} max={10} value={wordCount}
                onChange={(e) => setWordCount(Number(e.target.value))} className="w-full" />
              <div className="flex justify-between text-xs opacity-60"><span>3</span><span>10</span></div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="pp-separator">Separator</label>
                <CustomSelect id="pp-separator" ariaLabel="Separator" value={separator}
                  onChange={setSeparator}
                  options={[
                    { value: '-', label: 'Hyphen ( - )' }, { value: '_', label: 'Underscore ( _ )' },
                    { value: '.', label: 'Dot ( . )' }, { value: ' ', label: 'Space' }, { value: '', label: 'None' },
                  ]} />
              </div>
              <div className="grid gap-2">
                {toggleRow('pp-capitalize', 'Capitalize each word', capitalize, setCapitalize)}
                {toggleRow('pp-number', 'Add a random number', addNumber, setAddNumber)}
                {toggleRow('pp-batch', 'Generate a batch of 5', batch, setBatch)}
              </div>
            </div>
            <p className="text-xs opacity-60">
              Words are drawn uniformly from a built-in list of {WORDLIST.length} common words
              (~{Math.log2(WORDLIST.length).toFixed(1)} bits of entropy per word).
            </p>
          </div>
        )}

        {/* Strength meter */}
        <div>
          <div className="mb-1.5 flex items-center justify-between text-sm">
            <span className="font-medium">
              Strength: <span className="font-semibold">{noClassSelected && mode === 'password' ? '—' : strength.label}</span>
            </span>
            <span className="tabular-nums opacity-70">
              {noClassSelected && mode === 'password' ? '0' : entropy.toFixed(0)} bits of entropy
            </span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800"
            role="meter" aria-label="Password strength" aria-valuenow={Math.round(entropy)} aria-valuemin={0} aria-valuemax={128}>
            <div
              className={`h-full rounded-full transition-all ${strength.color}`}
              style={{ width: `${Math.min(100, (entropy / 128) * 100)}%` }}
            />
          </div>
        </div>

        {/* Output */}
        {generated.length > 0 ? (
          <ul className="space-y-2">
            {generated.map((value, i) => (
              <li key={`${i}-${value}`}
                className="flex items-center gap-2 rounded-xl bg-neutral-100 px-3.5 py-2.5 dark:bg-neutral-800">
                <code className="min-w-0 flex-1 font-mono text-sm break-all select-all">{value}</code>
                <CopyButton text={value} label="Copy" className="shrink-0 !px-3 !py-1.5" />
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-xl border-2 border-dashed border-neutral-300 px-4 py-8 text-center text-sm opacity-70 dark:border-neutral-700">
            Nothing generated yet — adjust the options above.
          </p>
        )}

        <button type="button" className="btn-primary"
          disabled={mode === 'password' && noClassSelected}
          onClick={() => { regenerate(); toast('New password generated'); }}>
          {batch ? <Dices className="h-4 w-4" /> : <RefreshCw className="h-4 w-4" />}
          Regenerate{batch ? ' batch' : ''}
        </button>
      </section>

      {/* ---------------- Hash calculator ---------------- */}
      <section className="panel space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 font-semibold">
            <Hash className="h-5 w-5 text-violet-500" /> Hash calculator
          </h2>
          <button type="button" className="btn-secondary" onClick={clearHash}
            disabled={!hashText && !hashFile && !hashes}>
            <Eraser className="h-4 w-4" /> Clear
          </button>
        </div>

        <div>
          <label className="label" htmlFor="hash-text">Text to hash (UTF-8)</label>
          <textarea
            id="hash-text"
            className="input min-h-24 font-mono"
            placeholder="Type or paste text — hashes update as you type…"
            value={hashText}
            onChange={(e) => {
              setHashText(e.target.value);
              setHashSource('text');
              setHashFile(null);
            }}
            spellCheck={false}
          />
          <p className="mt-1 text-xs opacity-60">{hashText.length} characters</p>
        </div>

        <div>
          <span className="label">…or hash a file</span>
          <Dropzone
            compact
            onFiles={onHashFiles}
            hint="Drop any file to hash its exact bytes. It never leaves this device."
          />
          {hashFile && hashSource === 'file' && (
            <div className="mt-2 flex items-center gap-2 rounded-xl border border-violet-300 bg-violet-500/5 px-3.5 py-2.5 text-sm dark:border-violet-800">
              <FileText className="h-5 w-5 shrink-0 text-violet-500" aria-hidden />
              <p className="min-w-0 flex-1">
                <span className="font-medium break-all">{hashFile.name}</span>{' '}
                <span className="opacity-60">({formatBytes(hashFile.size)}) — showing hashes for this file</span>
              </p>
              <button type="button" aria-label="Remove file and hash text instead"
                onClick={() => { setHashFile(null); setHashSource('text'); }}
                className="shrink-0 rounded-full p-1 hover:bg-neutral-200 dark:hover:bg-neutral-700">
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {hashError && (
          <p className="flex items-start gap-1.5 text-sm text-red-600 dark:text-red-400" role="alert">
            <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" /> {hashError}
          </p>
        )}

        {hashing ? (
          <LoadingSpinner label={hashSource === 'file' ? 'Hashing file…' : 'Hashing…'} />
        ) : hashes ? (
          <div className="space-y-2">
            <p className="text-sm opacity-70">
              {hashSource === 'file' && hashFile
                ? <>Hashes of <span className="font-medium break-all">{hashFile.name}</span>:</>
                : 'Hashes of the text above:'}
            </p>
            {ALGORITHMS.map((algo) => (
              <div key={algo}
                className="flex items-center gap-2 rounded-xl bg-neutral-100 px-3.5 py-2.5 dark:bg-neutral-800">
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-semibold tracking-wide opacity-60">
                    {algo}
                    {algo === 'SHA-1' && (
                      <span className="ml-2 font-medium text-amber-600 normal-case dark:text-amber-400">
                        legacy — not safe for security use
                      </span>
                    )}
                  </p>
                  <code className="block font-mono text-xs break-all select-all sm:text-sm">
                    {hashes[algo]}
                  </code>
                </div>
                <CopyButton text={hashes[algo]} label="Copy" className="shrink-0 !px-3 !py-1.5" />
              </div>
            ))}
          </div>
        ) : (
          !hashError && (
            <p className="rounded-xl border-2 border-dashed border-neutral-300 px-4 py-8 text-center text-sm opacity-70 dark:border-neutral-700">
              Enter text or drop a file to see its SHA-1, SHA-256, SHA-384 and SHA-512 hashes.
            </p>
          )
        )}
      </section>
    </div>
  );
}
