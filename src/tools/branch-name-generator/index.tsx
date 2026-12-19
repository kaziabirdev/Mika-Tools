import { useState } from 'react';
import { grid3, Note, SelectField, TextField, slugify } from '../../components/batch28';
import { ErrorBox, OutputPanel } from '../../components/devtool';

export default function BranchNameGenerator() {
  const [type, setType] = useState('feature');
  const [ticket, setTicket] = useState('MT-42');
  const [description, setDescription] = useState('Add CSV splitter tool');
  const [author, setAuthor] = useState('');

  const slug = slugify(description);
  const branch = [type, author.trim() ? slugify(author) : '', ticket.trim().toLowerCase(), slug]
    .filter(Boolean).join('/');
  const error = !slug ? 'Describe the branch in a few words.' : '';
  const commands = `git checkout -b ${branch}\n# when done:\ngit push -u origin ${branch}\n`;

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid3}>
          <SelectField label="Branch type" value={type} onChange={setType} options={[
            ['feature', 'feature'], ['bugfix', 'bugfix'], ['hotfix', 'hotfix'],
            ['release', 'release'], ['chore', 'chore'], ['docs', 'docs'], ['experiment', 'experiment'],
          ].map(([value, label]) => ({ value, label }))} />
          <TextField label="Ticket (optional)" value={ticket} onChange={setTicket} />
          <TextField label="Your name (optional)" value={author} onChange={setAuthor} />
        </div>
        <TextField label="Description" value={description} onChange={setDescription} />
        <ErrorBox message={error} />
        {!error && <p className="rounded-xl bg-neutral-100 px-4 py-3 font-mono text-sm font-semibold dark:bg-neutral-800/60">{branch}</p>}
      </div>
      <OutputPanel label="Git commands" value={error ? '' : commands} downloadName="branch.txt" />
      <Note>Lowercase kebab-case with a type prefix keeps branch lists scannable and lets CI rules match feature/*, hotfix/* and so on.</Note>
    </div>
  );
}
