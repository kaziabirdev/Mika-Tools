import { useMemo, useState } from 'react';
import { TextIO, Toggle } from '../../components/texttool';

const SAMPLE = 'The cat sat on the mat. The cat was happy, and the CAT slept.';

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function findReplace(
  text: string,
  find: string,
  replace: string,
  useRegex: boolean,
  caseSensitive: boolean,
  wholeWord: boolean,
): { output: string; count: number; error?: string } {
  if (!text || !find) return { output: text, count: 0 };
  let pattern: string;
  if (useRegex) pattern = find;
  else {
    pattern = escapeRegExp(find);
    if (wholeWord) pattern = `\\b${pattern}\\b`;
  }
  let re: RegExp;
  try {
    re = new RegExp(pattern, caseSensitive ? 'g' : 'gi');
  } catch (e) {
    return { output: '', count: 0, error: `Invalid regular expression: ${(e as Error).message}` };
  }
  let count = 0;
  const output = text.replace(re, (...args: unknown[]) => {
    count++;
    if (!useRegex) return replace;
    // Support $1..$9 and $& in regex mode like native replace.
    const groups = args.slice(1, -2) as (string | undefined)[];
    return replace.replace(/\$(\$|&|\d)/g, (m, g: string) => {
      if (g === '$') return '$';
      if (g === '&') return String(args[0]);
      return groups[parseInt(g, 10) - 1] ?? m;
    });
  });
  return { output, count };
}

export default function FindAndReplaceText() {
  const [input, setInput] = useState('');
  const [find, setFind] = useState('');
  const [replace, setReplace] = useState('');
  const [useRegex, setUseRegex] = useState(false);
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [wholeWord, setWholeWord] = useState(false);

  const { output, count, error } = useMemo(
    () => findReplace(input, find, replace, useRegex, caseSensitive, wholeWord),
    [input, find, replace, useRegex, caseSensitive, wholeWord],
  );

  return (
    <TextIO
      input={input}
      onInput={setInput}
      output={output}
      sample={SAMPLE}
      outputLabel="Text after replacement"
      downloadName="replaced.txt"
      stats={input && find && !error ? `${count} replacement${count === 1 ? '' : 's'} made` : undefined}
      error={error}
      options={
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="fr-find" className="label">Find</label>
              <input id="fr-find" type="text" className="input font-mono" placeholder="cat"
                value={find} onChange={(e) => setFind(e.target.value)} />
            </div>
            <div>
              <label htmlFor="fr-replace" className="label">Replace with</label>
              <input id="fr-replace" type="text" className="input font-mono" placeholder="dog"
                value={replace} onChange={(e) => setReplace(e.target.value)} />
            </div>
          </div>
          <div className="flex flex-wrap gap-6">
            <Toggle label="Regular expression" checked={useRegex} onChange={setUseRegex} />
            <Toggle label="Case-sensitive" checked={caseSensitive} onChange={setCaseSensitive} />
            {!useRegex && (
              <Toggle label="Whole word only" checked={wholeWord} onChange={setWholeWord} />
            )}
          </div>
          {useRegex && (
            <p className="text-sm opacity-60">
              Regex mode supports capture groups in the replacement: $1, $2, $&amp; (whole match),
              $$ (literal $).
            </p>
          )}
        </div>
      }
    />
  );
}
