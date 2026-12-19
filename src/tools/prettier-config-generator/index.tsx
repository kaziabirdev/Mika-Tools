import { useMemo, useState } from 'react';
import { CheckField, grid3, Note, SelectField, TextField } from '../../components/batch28';
import { ErrorBox, OutputPanel } from '../../components/devtool';

export default function PrettierConfigGenerator() {
  const [printWidth, setPrintWidth] = useState('80');
  const [tabWidth, setTabWidth] = useState('2');
  const [semi, setSemi] = useState(true);
  const [singleQuote, setSingleQuote] = useState(true);
  const [trailingComma, setTrailingComma] = useState('all');
  const [bracketSpacing, setBracketSpacing] = useState(true);
  const [arrowParens, setArrowParens] = useState('always');
  const [useTabs, setUseTabs] = useState(false);

  const error = !(Number(printWidth) >= 20 && Number(printWidth) <= 300)
    ? 'Print width should be between 20 and 300.'
    : !(Number(tabWidth) >= 1 && Number(tabWidth) <= 8) ? 'Tab width should be between 1 and 8.' : '';

  const json = useMemo(() => JSON.stringify({
    printWidth: Number(printWidth), tabWidth: Number(tabWidth), useTabs,
    semi, singleQuote, trailingComma, bracketSpacing, arrowParens,
  }, null, 2) + '\n', [printWidth, tabWidth, semi, singleQuote, trailingComma, bracketSpacing, arrowParens, useTabs]);

  const sample = `const greet = (name) => { return ${singleQuote ? "'Hello, '" : '"Hello, "'} + name${semi ? ';' : ''} }${semi ? ';' : ''}`;
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid3}>
          <TextField label="Print width" value={printWidth} onChange={setPrintWidth} />
          <TextField label="Tab width" value={tabWidth} onChange={setTabWidth} />
          <SelectField label="Trailing commas" value={trailingComma} onChange={setTrailingComma} options={[
            { value: 'all', label: 'all (where valid)' }, { value: 'es5', label: 'es5' }, { value: 'none', label: 'none' },
          ]} />
          <SelectField label="Arrow parens" value={arrowParens} onChange={setArrowParens} options={[
            { value: 'always', label: 'always — (x) => x' }, { value: 'avoid', label: 'avoid — x => x' },
          ]} />
        </div>
        <div className="flex flex-wrap gap-5">
          <CheckField label="Semicolons" checked={semi} onChange={setSemi} />
          <CheckField label="Single quotes" checked={singleQuote} onChange={setSingleQuote} />
          <CheckField label="Bracket spacing { a: 1 }" checked={bracketSpacing} onChange={setBracketSpacing} />
          <CheckField label="Use tabs" checked={useTabs} onChange={setUseTabs} />
        </div>
        <ErrorBox message={error} />
        <p className="rounded-xl bg-neutral-100 px-4 py-3 font-mono text-sm dark:bg-neutral-800/60">{sample}</p>
      </div>
      <OutputPanel label=".prettierrc" value={error ? '' : json} downloadName=".prettierrc" />
      <Note>Save as .prettierrc in your project root. Prettier's own defaults are printWidth 80, tabWidth 2, semicolons on, double quotes — this file only needs the options you change, but listing them all makes the style explicit for your team.</Note>
    </div>
  );
}
