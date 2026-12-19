import { useMemo, useState } from 'react';
import { Chips, TextIO, Toggle } from '../../components/texttool';

const SAMPLE = 'Visit https://example.com/path?q=1, see www.mika.tools and https://example.com/path?q=1 again. Mail a@b.com.';

const URL_RE = /\b(?:https?:\/\/|www\.)[^\s<>"')\]]+/gi;

export default function ExtractUrls() {
  const [input, setInput] = useState(SAMPLE);
  const [unique, setUnique] = useState(true);
  const [addScheme, setAddScheme] = useState(false);
  const [separator, setSeparator] = useState<'lines' | 'comma'>('lines');

  const { output, found, shown } = useMemo(() => {
    const raw = (input.match(URL_RE) ?? []).map((u) => u.replace(/[.,;:!?]+$/, ''));
    let list = addScheme ? raw.map((u) => (/^www\./i.test(u) ? 'https://' + u : u)) : raw;
    if (unique) list = [...new Set(list)];
    return {
      output: list.join(separator === 'lines' ? '\n' : ', '),
      found: raw.length, shown: list.length,
    };
  }, [input, unique, addScheme, separator]);

  return (
    <TextIO input={input} onInput={setInput} output={output} sample={SAMPLE}
      outputLabel="URLs found" downloadName="urls.txt"
      stats={`${shown} ${unique ? 'unique ' : ''}URLs · ${found} total matches`}
      options={<div className="flex flex-wrap items-end gap-6">
        <Chips label="Separator" value={separator} onChange={setSeparator}
          options={[{ id: 'lines', label: 'One per line' }, { id: 'comma', label: 'Comma' }]} />
        <Toggle label="Remove duplicates" checked={unique} onChange={setUnique} />
        <Toggle label="Add https:// to www. links" checked={addScheme} onChange={setAddScheme} />
      </div>}
      below={<p className="text-sm opacity-70">
        Finds http(s):// and www. links; trailing sentence punctuation is trimmed. Bare domains
        without www. (like example.com) are not matched, to avoid catching filenames and emails.
      </p>} />
  );
}
