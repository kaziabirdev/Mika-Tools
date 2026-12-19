import { useEffect, useState } from 'react';
import { minify } from 'terser';
import { TextIO, Toggle } from '../../components/texttool';
import { savings } from '../../components/devtool';

const SAMPLE = `// Greet the user by name
function greetUser(name) {
  const message = "Hello, " + name + "!";
  console.log(message);
  return message;
}
greetUser("Kazi Abir");`;

export default function JsMinifier() {
  const [input, setInput] = useState(SAMPLE);
  const [mangle, setMangle] = useState(true);
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    let live = true;
    if (!input.trim()) { setOutput(''); setError(''); return; }
    minify(input, { compress: true, mangle })
      .then((r) => { if (live) { setOutput(r.code ?? ''); setError(''); } })
      .catch((e) => { if (live) { setOutput(''); setError(e instanceof Error ? e.message : 'JavaScript parse error'); } });
    return () => { live = false; };
  }, [input, mangle]);
  return (
    <TextIO input={input} onInput={setInput} output={output} sample={SAMPLE} mono error={error}
      inputLabel="JavaScript" outputLabel="Minified JavaScript" downloadName="script.min.js"
      stats={output ? savings(input.length, output.length) + ' — minified with Terser, bundled locally (no CDN).' : undefined}
      options={<Toggle label="Mangle variable names" checked={mangle} onChange={setMangle} />} />
  );
}
