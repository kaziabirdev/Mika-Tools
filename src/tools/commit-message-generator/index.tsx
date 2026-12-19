import { useState } from 'react';
import { AreaField, CheckField, grid3, Note, SelectField, TextField } from '../../components/batch28';
import { ErrorBox, OutputPanel } from '../../components/devtool';

export default function CommitMessageGenerator() {
  const [type, setType] = useState('feat');
  const [scope, setScope] = useState('tools');
  const [subject, setSubject] = useState('add csv splitter tool');
  const [body, setBody] = useState('');
  const [breaking, setBreaking] = useState(false);
  const [breakingNote, setBreakingNote] = useState('');

  const header = `${type}${scope.trim() ? `(${scope.trim()})` : ''}${breaking ? '!' : ''}: ${subject.trim()}`;
  const error = !subject.trim() ? 'Write a short subject in imperative mood, e.g. "add csv splitter tool".'
    : header.length > 72 ? `Header is ${header.length} characters — keep it at 72 or fewer so it reads well in git log.` : '';
  const message = [header, ...(body.trim() ? ['', body.trim()] : []),
    ...(breaking && breakingNote.trim() ? ['', `BREAKING CHANGE: ${breakingNote.trim()}`] : [])].join('\n') + '\n';

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid3}>
          <SelectField label="Type" value={type} onChange={setType} options={[
            ['feat', 'feat — new feature'], ['fix', 'fix — bug fix'], ['docs', 'docs — documentation'],
            ['style', 'style — formatting'], ['refactor', 'refactor — no behaviour change'],
            ['perf', 'perf — performance'], ['test', 'test — tests'], ['build', 'build — build/deps'],
            ['ci', 'ci — CI config'], ['chore', 'chore — maintenance'],
          ].map(([value, label]) => ({ value, label }))} />
          <TextField label="Scope (optional)" value={scope} onChange={setScope} />
          <TextField label="Subject" value={subject} onChange={setSubject} hint={`${header.length}/72 characters`} />
        </div>
        <AreaField label="Body (optional — why, not what)" value={body} onChange={setBody} rows={3} />
        <CheckField label="Breaking change" checked={breaking} onChange={setBreaking} />
        {breaking && <TextField label="Breaking change description" value={breakingNote} onChange={setBreakingNote} />}
        <ErrorBox message={error} />
      </div>
      <OutputPanel label="Commit message" value={error ? '' : message} downloadName="commit.txt" />
      <Note>Conventional Commits format — tools like semantic-release can turn feat/fix/BREAKING CHANGE into version bumps and changelogs automatically.</Note>
    </div>
  );
}
