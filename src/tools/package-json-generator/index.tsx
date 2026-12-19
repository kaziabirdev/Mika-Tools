import { useMemo, useState } from 'react';
import { CheckField, grid2, grid3, Note, SelectField, TextField } from '../../components/batch28';
import { ErrorBox, OutputPanel } from '../../components/devtool';

export default function PackageJsonGenerator() {
  const [name, setName] = useState('my-app');
  const [version, setVersion] = useState('1.0.0');
  const [description, setDescription] = useState('A great little app');
  const [author, setAuthor] = useState('Kazi Abir');
  const [license, setLicense] = useState('MIT');
  const [type, setType] = useState('module');
  const [main, setMain] = useState('src/index.js');
  const [scripts, setScripts] = useState({ dev: true, build: true, test: true, start: false });

  const error = !/^(?:@[a-z0-9-~][a-z0-9-._~]*\/)?[a-z0-9-~][a-z0-9-._~]*$/.test(name)
    ? 'Package name must be lowercase, with no spaces (npm naming rules).'
    : !/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(version)
      ? 'Version should look like 1.0.0 (semantic versioning).' : '';

  const json = useMemo(() => {
    const scriptMap: Record<string, string> = {
      dev: 'vite', build: 'vite build', test: 'vitest run', start: 'node src/index.js',
    };
    const obj: Record<string, unknown> = {
      name, version, description, type, main,
      scripts: Object.fromEntries(Object.entries(scripts).filter(([, v]) => v).map(([k]) => [k, scriptMap[k]])),
      keywords: [], author, license,
    };
    return JSON.stringify(obj, null, 2) + '\n';
  }, [name, version, description, author, license, type, main, scripts]);

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid3}>
          <TextField label="Package name" value={name} onChange={setName} />
          <TextField label="Version" value={version} onChange={setVersion} />
          <TextField label="Author" value={author} onChange={setAuthor} />
        </div>
        <TextField label="Description" value={description} onChange={setDescription} />
        <div className={grid3}>
          <SelectField label="License" value={license} onChange={setLicense}
            options={['MIT', 'ISC', 'Apache-2.0', 'GPL-3.0-only', 'BSD-3-Clause', 'UNLICENSED'].map((v) => ({ value: v, label: v }))} />
          <SelectField label="Module type" value={type} onChange={setType} options={[
            { value: 'module', label: 'ES modules ("type": "module")' },
            { value: 'commonjs', label: 'CommonJS' },
          ]} />
          <TextField label="Entry point (main)" value={main} onChange={setMain} />
        </div>
        <div className="flex flex-wrap gap-5">
          {(Object.keys(scripts) as (keyof typeof scripts)[]).map((k) => (
            <CheckField key={k} label={`${k} script`} checked={scripts[k]}
              onChange={(v) => setScripts({ ...scripts, [k]: v })} />
          ))}
        </div>
        <ErrorBox message={error} />
      </div>
      <div className={grid2}>
        <OutputPanel label="package.json" value={error ? '' : json} downloadName="package.json" />
        <Note>Scripts assume Vite + Vitest — edit the commands to match your stack. Add dependencies with npm install &lt;package&gt; so versions stay accurate.</Note>
      </div>
    </div>
  );
}
