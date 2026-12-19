import { useMemo, useState } from 'react';
import { AreaField, CheckField, Note } from '../../components/batch28';
import { OutputPanel } from '../../components/devtool';

const SAMPLE = `# Database
DATABASE_URL=postgres://user:secretpass@db.example.com:5432/app
DB_POOL_SIZE=10

# API keys
STRIPE_SECRET_KEY=sk_live_51H7exampleSecretValue
SENDGRID_API_KEY=SG.example-secret-key-value
export JWT_SECRET=super-secret-signing-key
DEBUG=true`;

export default function EnvExampleGenerator() {
  const [input, setInput] = useState(SAMPLE);
  const [placeholder, setPlaceholder] = useState(false);

  const { output, keys } = useMemo(() => {
    let count = 0;
    const lines = input.split('\n').map((line) => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) return line;
      const m = line.match(/^(\s*(?:export\s+)?[A-Za-z_][A-Za-z0-9_]*)\s*=/);
      if (!m) return line;
      count++;
      const key = m[1].replace(/^\s*(?:export\s+)?/, '');
      return placeholder ? `${m[1]}=your_${key.toLowerCase()}_here` : `${m[1]}=`;
    });
    return { output: lines.join('\n') + '\n', keys: count };
  }, [input, placeholder]);

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <AreaField label="Your .env file contents" value={input} onChange={setInput} rows={9} mono />
        <CheckField label="Fill placeholder values (your_key_here)" checked={placeholder} onChange={setPlaceholder} />
        <p className="text-sm opacity-70">{keys} variable{keys === 1 ? '' : 's'} found — every value is stripped, comments and blank lines are kept. Nothing leaves your browser.</p>
      </div>
      <OutputPanel label=".env.example" value={output} downloadName=".env.example" />
      <Note>Commit .env.example so teammates know which variables to set, and keep the real .env in .gitignore. If a real secret was ever committed, rotate it — removing it from the file does not remove it from git history.</Note>
    </div>
  );
}
