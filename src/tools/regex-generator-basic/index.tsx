import { useMemo, useState } from 'react';
import { CheckField, grid2, Note, SelectField, TextField } from '../../components/batch28';
import { OutputPanel } from '../../components/devtool';

const PATTERNS: Record<string, { label: string; pattern: string; sample: string; note: string }> = {
  email: { label: 'Email address', pattern: '[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}', sample: 'hello@example.com', note: 'Practical email pattern — full RFC 5322 validation needs a confirmation email, not a regex.' },
  phone: { label: 'Phone number (international)', pattern: '\\+?[0-9][0-9\\s\\-()]{6,14}[0-9]', sample: '+880 1712-345678', note: 'Accepts digits, spaces, dashes and parentheses with an optional leading +. It does not verify the number exists.' },
  url: { label: 'URL (http/https)', pattern: 'https?://[^\\s/$.?#].[^\\s]*', sample: 'https://example.com/tools', note: 'Matches http:// or https:// URLs without spaces.' },
  date: { label: 'Date (YYYY-MM-DD)', pattern: '\\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\\d|3[01])', sample: '2026-12-19', note: 'Checks the shape and month/day ranges, but not real calendar dates like Feb 30.' },
  ipv4: { label: 'IPv4 address', pattern: '(25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)(\\.(25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)){3}', sample: '192.168.1.10', note: 'Each octet is limited to 0–255.' },
  hex: { label: 'Hex colour', pattern: '#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})', sample: '#7c3aed', note: 'Matches #RGB and #RRGGBB colour codes.' },
  username: { label: 'Username (3–16 chars)', pattern: '[a-zA-Z0-9_]{3,16}', sample: 'kazi_abir', note: 'Letters, digits and underscores, 3 to 16 characters.' },
  password: { label: 'Strong password', pattern: '(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^A-Za-z0-9]).{8,}', sample: 'Str0ng!pass', note: 'At least 8 characters with lower, upper, digit and symbol. Length matters more than symbols — consider a passphrase.' },
  slug: { label: 'URL slug', pattern: '[a-z0-9]+(?:-[a-z0-9]+)*', sample: 'my-first-post', note: 'Lowercase words joined by single hyphens.' },
  number: { label: 'Decimal number', pattern: '-?\\d+(\\.\\d+)?', sample: '-42.5', note: 'Integers and decimals, optional leading minus.' },
};

export default function RegexGeneratorBasic() {
  const [kind, setKind] = useState('email');
  const [anchored, setAnchored] = useState(true);
  const [test, setTest] = useState(PATTERNS.email.sample);
  const p = PATTERNS[kind];
  const pattern = anchored ? `^${p.pattern}$` : p.pattern;
  const matches = useMemo(() => {
    try { return new RegExp(pattern).test(test); } catch { return false; }
  }, [pattern, test]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid2}>
          <SelectField label="Pattern for" value={kind}
            onChange={(v) => { setKind(v); setTest(PATTERNS[v].sample); }}
            options={Object.entries(PATTERNS).map(([value, v]) => ({ value, label: v.label }))} />
          <TextField label="Test string" value={test} onChange={setTest} />
        </div>
        <CheckField label="Anchor to whole string (^…$)" checked={anchored} onChange={setAnchored} />
        <p className={`rounded-xl px-4 py-3 text-sm font-medium ${matches ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300' : 'bg-red-500/10 text-red-700 dark:text-red-300'}`}>
          {matches ? '✓ Test string matches this pattern' : '✗ Test string does not match'}
        </p>
      </div>
      <OutputPanel label="Regular expression" value={pattern} downloadName="pattern.txt" />
      <Note>{p.note} For building and debugging your own patterns, use the Regex Tester tool.</Note>
    </div>
  );
}
