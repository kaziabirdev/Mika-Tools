import { useState } from 'react';
import { CheckField, grid3, Note, SelectField, TextField } from '../../components/batch28';
import { OutputPanel } from '../../components/devtool';

export default function ViteConfigGenerator() {
  const [framework, setFramework] = useState('react');
  const [port, setPort] = useState('5173');
  const [base, setBase] = useState('/');
  const [alias, setAlias] = useState(true);
  const [sourcemap, setSourcemap] = useState(false);
  const [open, setOpen] = useState(false);

  const pluginImport = framework === 'react'
    ? `import react from '@vitejs/plugin-react';\n`
    : framework === 'vue' ? `import vue from '@vitejs/plugin-vue';\n` : '';
  const pluginUse = framework === 'none' ? '' : `  plugins: [${framework}()],\n`;
  const code = `import { defineConfig } from 'vite';
${pluginImport}${alias ? `import path from 'node:path';\n` : ''}
export default defineConfig({
${pluginUse}  base: '${base}',
  server: {
    port: ${Number(port) || 5173},${open ? '\n    open: true,' : ''}
  },
  build: {
    outDir: 'dist',
    sourcemap: ${sourcemap},
  },${alias ? `
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },` : ''}
});
`;
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid3}>
          <SelectField label="Framework" value={framework} onChange={setFramework} options={[
            { value: 'react', label: 'React' }, { value: 'vue', label: 'Vue' }, { value: 'none', label: 'Vanilla / none' },
          ]} />
          <TextField label="Dev server port" value={port} onChange={setPort} />
          <TextField label="Base path" value={base} onChange={setBase} hint="'/' for domains, '/repo-name/' for GitHub Pages" />
        </div>
        <div className="flex flex-wrap gap-5">
          <CheckField label="@ → ./src alias" checked={alias} onChange={setAlias} />
          <CheckField label="Build source maps" checked={sourcemap} onChange={setSourcemap} />
          <CheckField label="Open browser on dev start" checked={open} onChange={setOpen} />
        </div>
      </div>
      <OutputPanel label="vite.config.ts" value={code} downloadName="vite.config.ts" />
      <Note>{framework === 'react' ? 'Needs @vitejs/plugin-react installed.' : framework === 'vue' ? 'Needs @vitejs/plugin-vue installed.' : 'No framework plugin needed.'} For the @ alias in TypeScript, also add "paths": {'{ "@/*": ["./src/*"] }'} to tsconfig.</Note>
    </div>
  );
}
