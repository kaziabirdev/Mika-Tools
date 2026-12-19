import { useMemo, useState } from 'react';
import { Stat } from '../../components/calc';
import { ErrorBox } from '../../components/devtool';

interface SemVer { major: number; minor: number; patch: number; pre: string[] }

function parse(v: string): SemVer | null {
  const m = /^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/.exec(v.trim());
  if (!m) return null;
  return { major: +m[1], minor: +m[2], patch: +m[3], pre: m[4] ? m[4].split('.') : [] };
}

function compare(a: SemVer, b: SemVer): number {
  for (const k of ['major', 'minor', 'patch'] as const)
    if (a[k] !== b[k]) return a[k] < b[k] ? -1 : 1;
  if (!a.pre.length && !b.pre.length) return 0;
  if (!a.pre.length) return 1; // release > prerelease
  if (!b.pre.length) return -1;
  for (let i = 0; i < Math.max(a.pre.length, b.pre.length); i++) {
    if (a.pre[i] === undefined) return -1;
    if (b.pre[i] === undefined) return 1;
    const na = /^\d+$/.test(a.pre[i]);
    const nb = /^\d+$/.test(b.pre[i]);
    if (na && nb && +a.pre[i] !== +b.pre[i]) return +a.pre[i] < +b.pre[i] ? -1 : 1;
    if (na !== nb) return na ? -1 : 1; // numeric < alphanumeric
    if (a.pre[i] !== b.pre[i]) return a.pre[i] < b.pre[i] ? -1 : 1;
  }
  return 0;
}

const show = (v: SemVer) =>
  `${v.major}.${v.minor}.${v.patch}${v.pre.length ? '-' + v.pre.join('.') : ''}`;

/** Basic range subset: exact, ^, ~, >=, >, <=, <, 1.2.x, space = AND. */
function satisfies(version: SemVer, range: string): boolean | null {
  const parts = range.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return null;
  for (const part of parts) {
    const m = /^(\^|~|>=|<=|>|<|=)?v?(\d+|[xX*])(?:\.(\d+|[xX*]))?(?:\.(\d+|[xX*]))?(?:-([0-9A-Za-z.-]+))?$/.exec(part);
    if (!m) return null;
    const op = m[1] ?? '=';
    const wild = (s?: string) => s === undefined || /^[xX*]$/.test(s);
    if (wild(m[2])) continue;
    const base: SemVer = {
      major: +m[2], minor: wild(m[3]) ? 0 : +m[3], patch: wild(m[4]) ? 0 : +m[4],
      pre: m[5] ? m[5].split('.') : [],
    };
    const cmp = compare(version, base);
    let ok: boolean;
    if (op === '^') {
      const upper: SemVer = base.major > 0
        ? { major: base.major + 1, minor: 0, patch: 0, pre: [] }
        : base.minor > 0
          ? { major: 0, minor: base.minor + 1, patch: 0, pre: [] }
          : { major: 0, minor: 0, patch: base.patch + 1, pre: [] };
      ok = cmp >= 0 && compare(version, upper) < 0;
    } else if (op === '~') {
      const upper: SemVer = wild(m[3])
        ? { major: base.major + 1, minor: 0, patch: 0, pre: [] }
        : { major: base.major, minor: base.minor + 1, patch: 0, pre: [] };
      ok = cmp >= 0 && compare(version, upper) < 0;
    } else if (op === '>=') ok = cmp >= 0;
    else if (op === '>') ok = cmp > 0;
    else if (op === '<=') ok = cmp <= 0;
    else if (op === '<') ok = cmp < 0;
    else if (wild(m[3])) ok = version.major === base.major;
    else if (wild(m[4])) ok = version.major === base.major && version.minor === base.minor;
    else ok = cmp === 0;
    if (!ok) return false;
  }
  return true;
}

export default function SemverCalculator() {
  const [a, setA] = useState('1.2.3');
  const [b, setB] = useState('1.3.0');
  const [range, setRange] = useState('^1.2.0');

  const va = parse(a);
  const vb = parse(b);
  const r = useMemo(() => {
    if (!va || !vb) return null;
    const cmp = compare(va, vb);
    return {
      cmp,
      verdict: cmp === 0 ? 'Versions are equal'
        : cmp < 0 ? `${show(vb)} is newer than ${show(va)}`
        : `${show(va)} is newer than ${show(vb)}`,
      bumpMajor: show({ major: va.major + 1, minor: 0, patch: 0, pre: [] }),
      bumpMinor: show({ major: va.major, minor: va.minor + 1, patch: 0, pre: [] }),
      bumpPatch: show({ major: va.major, minor: va.minor, patch: va.patch + 1, pre: [] }),
      satisfies: satisfies(va, range),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [a, b, range]);

  return (
    <div className="space-y-5">
      <div className="panel grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="sv-a" className="label">Version A</label>
          <input id="sv-a" className="input font-mono" value={a} onChange={(e) => setA(e.target.value)} />
        </div>
        <div>
          <label htmlFor="sv-b" className="label">Version B</label>
          <input id="sv-b" className="input font-mono" value={b} onChange={(e) => setB(e.target.value)} />
        </div>
        <div>
          <label htmlFor="sv-range" className="label">Range to test A against</label>
          <input id="sv-range" className="input font-mono" value={range} onChange={(e) => setRange(e.target.value)} />
        </div>
      </div>
      <ErrorBox message={!va ? `Version A "${a}" is not valid SemVer (expected MAJOR.MINOR.PATCH).`
        : !vb ? `Version B "${b}" is not valid SemVer (expected MAJOR.MINOR.PATCH).` : undefined} />
      {r && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Stat hero label="Comparison" value={r.verdict} />
          <Stat label={`Bump ${a}`} value={`major ${r.bumpMajor}`}
            sub={`minor ${r.bumpMinor} · patch ${r.bumpPatch}`} />
          <Stat label={`Does ${a} satisfy ${range}?`}
            value={r.satisfies === null ? 'Unsupported range' : r.satisfies ? 'Yes ✓' : 'No ✗'}
            sub="Subset: exact, ^, ~, >=, >, <=, <, 1.2.x, space = AND" />
        </div>
      )}
      <p className="text-sm opacity-70">
        Precedence follows semver.org, including prerelease ordering (1.0.0-alpha &lt; 1.0.0).
        Build metadata (+build) is ignored in comparisons. Hyphen ranges and || unions are not
        supported in the range tester.
      </p>
    </div>
  );
}
