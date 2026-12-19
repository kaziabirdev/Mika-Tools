import { useMemo, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Stat } from '../../components/calc';

const COMMON = ['password', '123456', 'qwerty', 'letmein', 'admin', 'welcome', 'monkey', 'dragon', 'football', 'iloveyou', 'abc123', '111111', 'sunshine', 'princess', 'superman', 'michael', 'shadow', 'master', 'killer', 'hunter'];

interface Analysis {
  bits: number; pool: number; score: number; label: string;
  classes: { name: string; on: boolean }[]; suggestions: string[]; warnings: string[];
}

function analyze(pw: string): Analysis {
  const classes = [
    { name: 'Lowercase', on: /[a-z]/.test(pw), size: 26 },
    { name: 'Uppercase', on: /[A-Z]/.test(pw), size: 26 },
    { name: 'Digits', on: /[0-9]/.test(pw), size: 10 },
    { name: 'Symbols', on: /[^A-Za-z0-9\s]/.test(pw), size: 33 },
    { name: 'Spaces', on: /\s/.test(pw), size: 1 },
  ];
  const pool = classes.filter((c) => c.on).reduce((s, c) => s + c.size, 0);
  let bits = pool > 0 ? pw.length * Math.log2(pool) : 0;
  const warnings: string[] = [];
  const lower = pw.toLowerCase();
  if (COMMON.some((c) => lower.includes(c))) { bits = Math.min(bits, 12); warnings.push('Contains a very common password word/sequence.'); }
  if (/(.)\1{2,}/.test(pw)) { bits *= 0.8; warnings.push('Repeated characters (aaa, 111) are easy to guess.'); }
  if (/(?:012|123|234|345|456|567|678|789|abc|bcd|cde|qwe|wer|asd|zxc)/i.test(pw)) { bits *= 0.85; warnings.push('Keyboard/alphabet sequences (abc, qwe, 123) weaken it.'); }
  if (/^(19|20)\d{2}$/.test(pw.trim()) || /\b(19|20)\d{2}\b/.test(pw)) warnings.push('Years/dates are among the first things attackers try.');
  bits = Math.max(0, Math.round(bits * 10) / 10);
  const score = bits < 28 ? 0 : bits < 45 ? 1 : bits < 65 ? 2 : bits < 90 ? 3 : 4;
  const label = ['Very weak', 'Weak', 'Fair', 'Strong', 'Excellent'][score];
  const suggestions: string[] = [];
  if (pw.length < 14) suggestions.push('Use at least 14 characters — length beats complexity.');
  if (!classes[1].on) suggestions.push('Add uppercase letters.');
  if (!classes[2].on) suggestions.push('Add digits.');
  if (!classes[3].on) suggestions.push('Add symbols, or use a multi-word passphrase.');
  if (!suggestions.length && score >= 3) suggestions.push('Looks good. Use a unique password for every site (a password manager helps).');
  return { bits, pool, score, label, classes, suggestions, warnings };
}

/** Seconds to exhaust half the keyspace at a given guess rate -> human range. */
function crackTime(bits: number, guessesPerSec: number): string {
  if (bits <= 0) return 'instantly';
  const seconds = Math.pow(2, bits - 1) / guessesPerSec;
  if (seconds < 1) return 'under a second';
  const units: [number, string][] = [[60, 'seconds'], [3600, 'minutes'], [86400, 'hours'], [86400 * 365, 'days'], [86400 * 365 * 100, 'years'], [86400 * 365 * 1e6, 'centuries']];
  let prev = 1;
  for (const [limit, name] of units) {
    if (seconds < limit) {
      const v = seconds / prev;
      return `≈ ${v >= 100 ? Math.round(v).toLocaleString('en-US') : v.toFixed(1)} ${name}`;
    }
    prev = limit;
  }
  return `≈ ${(seconds / (86400 * 365)).toExponential(1)} years`;
}

export default function PasswordStrengthChecker() {
  const [pw, setPw] = useState('');
  const [show, setShow] = useState(false);
  const a = useMemo(() => analyze(pw), [pw]);
  const colors = ['#dc2626', '#ea580c', '#ca8a04', '#16a34a', '#059669'];

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <label className="block">
          <span className="label">Password to check (never leaves your device)</span>
          <span className="relative block">
            <input type={show ? 'text' : 'password'} aria-label="Password to check" autoComplete="off"
              className="input w-full pr-12 font-mono" value={pw} placeholder="Type or paste a password…"
              onChange={(e) => setPw(e.target.value)} />
            <button type="button" aria-label={show ? 'Hide password' : 'Show password'}
              onClick={() => setShow(!show)}
              className="absolute right-3 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100">
              {show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </span>
        </label>
        <div>
          <div className="flex gap-1.5" role="img" aria-label={`Strength: ${pw ? a.label : 'empty'}`}>
            {[0, 1, 2, 3, 4].map((i) => (
              <span key={i} className="h-2.5 flex-1 rounded-full transition-colors"
                style={{ background: pw && i <= a.score ? colors[a.score] : 'rgba(120,120,120,0.25)' }} />
            ))}
          </div>
          <p className="mt-2 text-lg font-bold">{pw ? `${a.label} — ≈ ${a.bits} bits of entropy` : 'Start typing to see the strength'}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {a.classes.map((c) => (
            <span key={c.name} className={`chip ${c.on ? 'chip-active' : 'opacity-50'}`}>{c.on ? '✓' : '✗'} {c.name}</span>
          ))}
          <span className="chip">{pw.length} characters</span>
          <span className="chip">Pool size {a.pool}</span>
        </div>
      </div>
      {pw && (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat label="Online attack (100 guesses/s)" value={crackTime(a.bits, 100)} sub="Rate-limited login form — estimate" />
            <Stat label="Offline, slow hash (10k/s)" value={crackTime(a.bits, 1e4)} sub="bcrypt/argon2 leak — estimate" />
            <Stat label="Offline, fast hash (10B/s)" value={crackTime(a.bits, 1e10)} sub="MD5/SHA GPU rig — estimate" />
          </div>
          {(a.warnings.length > 0 || a.suggestions.length > 0) && (
            <div className="panel space-y-2">
              {a.warnings.map((w) => <p key={w} className="text-sm font-medium text-red-600 dark:text-red-400">⚠ {w}</p>)}
              {a.suggestions.map((s) => <p key={s} className="text-sm">💡 {s}</p>)}
              <p className="pt-1 text-xs opacity-60">
                Entropy and crack times are estimates based on character pool and common patterns — a password
                reused from a breached site is weak no matter what this meter says.
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
