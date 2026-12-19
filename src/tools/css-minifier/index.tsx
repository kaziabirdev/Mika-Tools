import { useMemo, useState } from 'react';
import { minify } from 'csso';
import { TextIO } from '../../components/texttool';
import { savings } from '../../components/devtool';

const SAMPLE = `/* Header styles */
.header {
  display: flex;
  justify-content: space-between;
  padding: 16px 24px;
  background-color: #ffffff;
  color: #111111;
}
.header .logo { font-weight: bold; font-size: 20px; margin: 0px; }`;

export default function CssMinifier() {
  const [input, setInput] = useState(SAMPLE);
  const { output, error } = useMemo(() => {
    if (!input.trim()) return { output: '', error: '' };
    try { return { output: minify(input).css, error: '' }; }
    catch (e) { return { output: '', error: e instanceof Error ? e.message : 'CSS parse error' }; }
  }, [input]);
  return (
    <TextIO input={input} onInput={setInput} output={output} sample={SAMPLE} mono error={error}
      inputLabel="CSS" outputLabel="Minified CSS" downloadName="styles.min.css"
      stats={output ? savings(input.length, output.length) + ' — minified with csso, bundled locally (no CDN).' : undefined} />
  );
}
