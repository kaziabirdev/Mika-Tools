import { useMemo, useState } from 'react';
import { Stat } from '../../components/calc';
import { TextIO } from '../../components/texttool';

const SAMPLE = [
  '# App config',
  'PORT=3000',
  'API_KEY=abc123',
  'PORT=4000',
  'BAD LINE HERE',
  'EMPTY_VALUE=',
  'DATABASE_URL="postgres://localhost:5432/app?ssl=true"',
  'lowercase_key=ok',
].join('\n');

interface Issue { line: number; level: 'error' | 'warning'; message: string }

export default function EnvFileValidator() {
  const [input, setInput] = useState(SAMPLE);

  const r = useMemo(() => {
    const issues: Issue[] = [];
    const seen = new Map<string, number>();
    let vars = 0;
    input.split(/\r\n?|\n/).forEach((raw, idx) => {
      const line = idx + 1;
      const text = raw.trim();
      if (!text || text.startsWith('#')) return;
      const body = text.startsWith('export ') ? text.slice(7).trim() : text;
      const eq = body.indexOf('=');
      if (eq < 0) {
        issues.push({ line, level: 'error', message: 'No "=" found — expected KEY=value.' });
        return;
      }
      const key = body.slice(0, eq).trim();
      const value = body.slice(eq + 1).trim();
      if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)) {
        issues.push({ line, level: 'error', message: `Invalid variable name "${key}".` });
        return;
      }
      vars += 1;
      if (key !== key.toUpperCase())
        issues.push({ line, level: 'warning', message: `"${key}" is not UPPER_SNAKE_CASE (convention).` });
      if (seen.has(key))
        issues.push({ line, level: 'warning', message: `Duplicate key "${key}" (first set on line ${seen.get(key)}); the later value usually wins.` });
      else seen.set(key, line);
      if (value === '')
        issues.push({ line, level: 'warning', message: `"${key}" has an empty value.` });
      if ((value.startsWith('"') && !value.endsWith('"')) ||
          (value.startsWith("'") && !value.endsWith("'")))
        issues.push({ line, level: 'error', message: `"${key}" has an unclosed quote.` });
      if (/\s/.test(value) && !/^["'].*["']$/.test(value))
        issues.push({ line, level: 'warning', message: `"${key}" value contains spaces but is not quoted.` });
      if (body.slice(0, eq) !== key)
        issues.push({ line, level: 'warning', message: `Spaces around "=" for "${key}" break some parsers.` });
    });
    const errors = issues.filter((i) => i.level === 'error').length;
    const warnings = issues.length - errors;
    const output = issues.length
      ? issues.map((i) => `Line ${i.line} [${i.level}] ${i.message}`).join('\n')
      : 'No issues found ✓';
    return { issues, vars, errors, warnings, output };
  }, [input]);

  return (
    <div className="space-y-5">
      <TextIO input={input} onInput={setInput} output={r.output} sample={SAMPLE} mono
        inputLabel=".env file content" outputLabel="Validation report"
        downloadName="env-report.txt"
        stats={`${r.vars} variables · ${r.errors} errors · ${r.warnings} warnings`} />
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat hero label="Variables" value={String(r.vars)} />
        <Stat label="Errors" value={String(r.errors)} sub="Will break or mislead parsers" />
        <Stat label="Warnings" value={String(r.warnings)} sub="Duplicates, empty, style" />
      </div>
      <p className="text-sm opacity-70">
        Checked locally — nothing is uploaded, so real secrets stay on your device. Still, avoid
        pasting production secrets into any website, including this one.
      </p>
    </div>
  );
}
