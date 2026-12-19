import { useState } from 'react';
import { CheckField, grid2, Note, SelectField } from '../../components/batch28';
import { OutputPanel } from '../../components/devtool';

export default function EslintConfigGenerator() {
  const [stack, setStack] = useState('react-ts');
  const [env, setEnv] = useState('browser');
  const [prettier, setPrettier] = useState(true);

  const usesTs = stack.includes('ts');
  const usesReact = stack.includes('react');
  const imports = [
    `import js from '@eslint/js';`,
    `import globals from 'globals';`,
    ...(usesTs ? [`import tseslint from 'typescript-eslint';`] : []),
    ...(usesReact ? [
      `import reactHooks from 'eslint-plugin-react-hooks';`,
      `import reactRefresh from 'eslint-plugin-react-refresh';`,
    ] : []),
    ...(prettier ? [`import eslintConfigPrettier from 'eslint-config-prettier';`] : []),
  ];
  const extendsList = [
    'js.configs.recommended',
    ...(usesTs ? ['...tseslint.configs.recommended'] : []),
    ...(prettier ? ['eslintConfigPrettier'] : []),
  ];
  const code = `${imports.join('\n')}

export default [
  { ignores: ['dist', 'node_modules'] },
  {
    files: ['**/*.{js,jsx${usesTs ? ',ts,tsx' : ''}}'],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.${env},
    },
    extends: [${extendsList.join(', ')}],
${usesReact ? `    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
    },
` : ''}  },
];
`;
  const install = `npm install -D eslint @eslint/js globals${usesTs ? ' typescript-eslint' : ''}${usesReact ? ' eslint-plugin-react-hooks eslint-plugin-react-refresh' : ''}${prettier ? ' eslint-config-prettier' : ''}`;
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid2}>
          <SelectField label="Stack" value={stack} onChange={setStack} options={[
            { value: 'js', label: 'JavaScript' }, { value: 'ts', label: 'TypeScript' },
            { value: 'react', label: 'React (JavaScript)' }, { value: 'react-ts', label: 'React + TypeScript' },
          ]} />
          <SelectField label="Environment globals" value={env} onChange={setEnv} options={[
            { value: 'browser', label: 'Browser' }, { value: 'node', label: 'Node.js' },
          ]} />
        </div>
        <CheckField label="Disable formatting rules that clash with Prettier" checked={prettier} onChange={setPrettier} />
      </div>
      <OutputPanel label="eslint.config.js (flat config)" value={code} downloadName="eslint.config.js" />
      <OutputPanel label="Install the packages" value={install} downloadName="install.txt" />
      <Note>This is the modern ESLint flat config (ESLint 9+). Run it with npx eslint . — add --fix to auto-fix what can be fixed.</Note>
    </div>
  );
}
