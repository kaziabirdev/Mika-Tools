import { useMemo, useState } from 'react';
import { Chips, TextIO, Toggle } from '../../components/texttool';

const NAMED: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export default function HtmlEncoderDecoder() {
  const [input, setInput] = useState('<p class="greeting">Hello & "welcome" — 5 > 3</p>');
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');
  const [nonAscii, setNonAscii] = useState(false);
  const output = useMemo(() => {
    if (mode === 'decode') {
      const ta = document.createElement('textarea');
      ta.innerHTML = input;
      return ta.value;
    }
    let out = input.replace(/[&<>"']/g, (c) => NAMED[c]);
    if (nonAscii) out = [...out].map((c) => (c.codePointAt(0)! > 127 ? `&#${c.codePointAt(0)};` : c)).join('');
    return out;
  }, [input, mode, nonAscii]);
  return (
    <TextIO input={input} onInput={setInput} output={output} mono
      sample={mode === 'encode' ? '<a href="https://example.com/?a=1&b=2">Link</a>' : '&lt;p&gt;Hello &amp; welcome&lt;/p&gt;'}
      inputLabel={mode === 'encode' ? 'HTML / text' : 'Encoded entities'}
      outputLabel={mode === 'encode' ? 'Encoded entities' : 'Decoded HTML / text'}
      downloadName="html-encoded.txt"
      options={<>
        <Chips label="Mode" value={mode} onChange={setMode} options={[{ id: 'encode', label: 'Encode' }, { id: 'decode', label: 'Decode' }]} />
        {mode === 'encode' && <Toggle label="Also encode non-ASCII as &#…;" checked={nonAscii} onChange={setNonAscii} />}
      </>} />
  );
}
