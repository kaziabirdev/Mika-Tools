import { useMemo, useState } from 'react';
import { AreaField, CheckField, grid2, grid3, Note, SelectField, TextField } from '../../components/batch28';
import { OutputPanel } from '../../components/devtool';

export default function ReadmeGenerator() {
  const [name, setName] = useState('Mika Tools');
  const [tagline, setTagline] = useState('Free browser tools that never upload your files.');
  const [features, setFeatures] = useState('600 tools in 11 categories\n100% client-side — no uploads, no sign-up\nWorks offline as a PWA');
  const [install, setInstall] = useState('npm install\nnpm run dev');
  const [usage, setUsage] = useState('Open the site, pick a tool, and drop your file in. Everything runs locally in your browser.');
  const [license, setLicense] = useState('MIT');
  const [owner, setOwner] = useState('kaziabirdev');
  const [repo, setRepo] = useState('Mika-Tools');
  const [badges, setBadges] = useState(true);
  const [contributing, setContributing] = useState(true);

  const md = useMemo(() => {
    const parts: string[] = [`# ${name}`, ''];
    if (badges && owner && repo) {
      parts.push(
        `![License](https://img.shields.io/github/license/${owner}/${repo}) ![Stars](https://img.shields.io/github/stars/${owner}/${repo})`,
        '',
      );
    }
    parts.push(tagline, '');
    const feats = features.split('\n').map((f) => f.trim()).filter(Boolean);
    if (feats.length) parts.push('## Features', '', ...feats.map((f) => `- ${f}`), '');
    if (install.trim()) parts.push('## Installation', '', '```bash', install.trim(), '```', '');
    if (usage.trim()) parts.push('## Usage', '', usage.trim(), '');
    if (contributing) parts.push('## Contributing', '', 'Pull requests are welcome. For major changes, please open an issue first to discuss what you would like to change.', '');
    parts.push('## License', '', `[${license}](LICENSE)`, '');
    return parts.join('\n');
  }, [name, tagline, features, install, usage, license, owner, repo, badges, contributing]);

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid2}>
          <TextField label="Project name" value={name} onChange={setName} />
          <TextField label="Tagline" value={tagline} onChange={setTagline} />
        </div>
        <AreaField label="Features (one per line)" value={features} onChange={setFeatures} rows={4} />
        <AreaField label="Installation commands" value={install} onChange={setInstall} rows={3} mono />
        <AreaField label="Usage" value={usage} onChange={setUsage} rows={3} />
        <div className={grid3}>
          <SelectField label="License" value={license} onChange={setLicense}
            options={['MIT', 'Apache-2.0', 'GPL-3.0', 'BSD-3-Clause', 'ISC'].map((v) => ({ value: v, label: v }))} />
          <TextField label="GitHub owner (for badges)" value={owner} onChange={setOwner} />
          <TextField label="Repository (for badges)" value={repo} onChange={setRepo} />
        </div>
        <div className="flex flex-wrap gap-5">
          <CheckField label="Shields.io badges" checked={badges} onChange={setBadges} />
          <CheckField label="Contributing section" checked={contributing} onChange={setContributing} />
        </div>
      </div>
      <OutputPanel label="README.md" value={md} downloadName="README.md" />
      <Note>Badges point at shields.io using your owner/repo — they only render if that repository exists and is public. Add a screenshot near the top for the biggest first-impression win.</Note>
    </div>
  );
}
