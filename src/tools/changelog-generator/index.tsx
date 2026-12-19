import { useMemo, useState } from 'react';
import { AreaField, grid2, Note, TextField } from '../../components/batch28';
import { OutputPanel } from '../../components/devtool';

const SECTIONS = [
  ['added', 'Added', 'New QR generator tool\nDark mode toggle'],
  ['changed', 'Changed', 'Faster image compression'],
  ['fixed', 'Fixed', 'Crash when uploading empty files'],
  ['removed', 'Removed', ''],
] as const;

export default function ChangelogGenerator() {
  const [version, setVersion] = useState('1.2.0');
  const [date, setDate] = useState('2026-12-19');
  const [values, setValues] = useState<Record<string, string>>(
    Object.fromEntries(SECTIONS.map(([k, , sample]) => [k, sample])),
  );

  const md = useMemo(() => {
    const parts = ['# Changelog', '', 'All notable changes to this project will be documented in this file.', '',
      'The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),',
      'and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).', '',
      `## [${version}] - ${date}`, ''];
    for (const [key, title] of SECTIONS) {
      const items = values[key].split('\n').map((s) => s.trim()).filter(Boolean);
      if (!items.length) continue;
      parts.push(`### ${title}`, '', ...items.map((i) => `- ${i}`), '');
    }
    return parts.join('\n');
  }, [version, date, values]);

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid2}>
          <TextField label="Version" value={version} onChange={setVersion} />
          <TextField label="Release date" value={date} onChange={setDate} hint="YYYY-MM-DD" />
        </div>
        <div className={grid2}>
          {SECTIONS.map(([key, title]) => (
            <AreaField key={key} label={`${title} (one per line)`} value={values[key]} rows={3}
              onChange={(v) => setValues({ ...values, [key]: v })} />
          ))}
        </div>
      </div>
      <OutputPanel label="CHANGELOG.md" value={md} downloadName="CHANGELOG.md" />
      <Note>Follows the Keep a Changelog format. For the next release, prepend a new version block above this one and keep an "Unreleased" section at the top while you work.</Note>
    </div>
  );
}
