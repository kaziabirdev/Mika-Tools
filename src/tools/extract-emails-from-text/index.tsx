import { useMemo, useState } from 'react';
import { Chips, TextIO, Toggle } from '../../components/texttool';

const SAMPLE = 'Contact kazi@example.com or support@mika.tools. Again: KAZI@example.com, and invalid a@b.';

const EMAIL_RE = /[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)+/g;

export default function ExtractEmails() {
  const [input, setInput] = useState(SAMPLE);
  const [unique, setUnique] = useState(true);
  const [separator, setSeparator] = useState<'lines' | 'comma' | 'semicolon'>('lines');

  const { output, found, shown } = useMemo(() => {
    const all: string[] = input.match(EMAIL_RE) ?? [];
    let list = all;
    if (unique) {
      const seen = new Map<string, string>();
      for (const e of all) if (!seen.has(e.toLowerCase())) seen.set(e.toLowerCase(), e);
      list = [...seen.values()];
    }
    const joiner = separator === 'lines' ? '\n' : separator === 'comma' ? ', ' : '; ';
    return { output: list.join(joiner), found: all.length, shown: list.length };
  }, [input, unique, separator]);

  return (
    <TextIO input={input} onInput={setInput} output={output} sample={SAMPLE}
      outputLabel="Email addresses found" downloadName="emails.txt"
      stats={`${shown} ${unique ? 'unique ' : ''}emails · ${found} total matches`}
      options={<div className="flex flex-wrap items-end gap-6">
        <Chips label="Separator" value={separator} onChange={setSeparator} options={[
          { id: 'lines', label: 'One per line' }, { id: 'comma', label: 'Comma' },
          { id: 'semicolon', label: 'Semicolon' },
        ]} />
        <Toggle label="Remove duplicates (case-insensitive)" checked={unique} onChange={setUnique} />
      </div>}
      below={<p className="text-sm opacity-70">
        Extraction is pattern-based: it finds address-shaped text but cannot verify that a mailbox
        actually exists or accepts mail.
      </p>} />
  );
}
