import { useMemo, useState } from 'react';
import { CheckField, grid3, Note, SelectField, TextField } from '../../components/batch28';
import { OutputPanel } from '../../components/devtool';

export default function TsconfigGenerator() {
  const [target, setTarget] = useState('ES2022');
  const [moduleKind, setModuleKind] = useState('ESNext');
  const [jsx, setJsx] = useState('react-jsx');
  const [strict, setStrict] = useState(true);
  const [declaration, setDeclaration] = useState(false);
  const [sourceMap, setSourceMap] = useState(true);
  const [outDir, setOutDir] = useState('dist');
  const [rootDir, setRootDir] = useState('src');

  const json = useMemo(() => {
    const compilerOptions: Record<string, unknown> = {
      target, module: moduleKind,
      moduleResolution: moduleKind === 'CommonJS' ? 'node' : 'bundler',
      lib: [target, 'DOM', 'DOM.Iterable'],
      strict, esModuleInterop: true, skipLibCheck: true,
      forceConsistentCasingInFileNames: true,
      resolveJsonModule: true, isolatedModules: true,
      declaration, sourceMap, outDir, rootDir,
    };
    if (jsx !== 'none') compilerOptions.jsx = jsx;
    return JSON.stringify({ compilerOptions, include: [rootDir] }, null, 2) + '\n';
  }, [target, moduleKind, jsx, strict, declaration, sourceMap, outDir, rootDir]);

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid3}>
          <SelectField label="Target" value={target} onChange={setTarget}
            options={['ES2018', 'ES2020', 'ES2022', 'ESNext'].map((v) => ({ value: v, label: v }))} />
          <SelectField label="Module" value={moduleKind} onChange={setModuleKind} options={[
            { value: 'ESNext', label: 'ESNext (bundlers: Vite, webpack)' },
            { value: 'NodeNext', label: 'NodeNext (Node ESM)' },
            { value: 'CommonJS', label: 'CommonJS' },
          ]} />
          <SelectField label="JSX" value={jsx} onChange={setJsx} options={[
            { value: 'react-jsx', label: 'react-jsx (React 17+)' },
            { value: 'react', label: 'react (classic)' },
            { value: 'preserve', label: 'preserve (Next.js)' },
            { value: 'none', label: 'No JSX' },
          ]} />
          <TextField label="Output folder" value={outDir} onChange={setOutDir} />
          <TextField label="Source folder" value={rootDir} onChange={setRootDir} />
        </div>
        <div className="flex flex-wrap gap-5">
          <CheckField label="Strict mode" checked={strict} onChange={setStrict} />
          <CheckField label="Emit .d.ts declarations" checked={declaration} onChange={setDeclaration} />
          <CheckField label="Source maps" checked={sourceMap} onChange={setSourceMap} />
        </div>
      </div>
      <OutputPanel label="tsconfig.json" value={json} downloadName="tsconfig.json" />
      <Note>moduleResolution follows your module choice: "bundler" for Vite/webpack projects, "node" for CommonJS. Keep strict on for new projects — it catches whole classes of bugs.</Note>
    </div>
  );
}
