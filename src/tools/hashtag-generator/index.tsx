import { useMemo, useState } from 'react';
import { Chips, TextIO, Toggle } from '../../components/texttool';

const SAMPLE = 'Mika Tools, free online tools\nbrowser privacy, no uploads\nweb design tips';

export function toHashtags(
  text: string,
  style: 'camel' | 'lower',
  dedupe: boolean,
): { output: string; count: number } {
  if (!text.trim()) return { output: '', count: 0 };
  const phrases = text.split(/[\n,;]+/).map((p) => p.trim()).filter(Boolean);
  const tags: string[] = [];
  for (const phrase of phrases) {
    const ascii = phrase.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const words = ascii.replace(/[^a-zA-Z0-9 ]+/g, ' ').trim().split(/\s+/).filter(Boolean);
    if (!words.length) continue;
    const tag = style === 'camel'
      ? words.map((w) => w[0].toUpperCase() + w.slice(1)).join('')
      : words.join('').toLowerCase();
    tags.push('#' + tag);
  }
  const final = dedupe
    ? [...new Map(tags.map((t) => [t.toLowerCase(), t])).values()]
    : tags;
  return { output: final.join(' '), count: final.length };
}

export default function HashtagGenerator() {
  const [input, setInput] = useState('');
  const [style, setStyle] = useState<'camel' | 'lower'>('camel');
  const [dedupe, setDedupe] = useState(true);
  const [separator, setSeparator] = useState<'space' | 'newline'>('space');

  const { output: spaced, count } = useMemo(
    () => toHashtags(input, style, dedupe),
    [input, style, dedupe],
  );
  const output = separator === 'newline' ? spaced.split(' ').join('\n') : spaced;

  return (
    <TextIO
      input={input}
      onInput={setInput}
      output={output}
      sample={SAMPLE}
      inputLabel="Keywords or phrases (comma or line separated)"
      outputLabel="Hashtags"
      placeholder={'e.g. web design, free tools\nprivacy first'}
      downloadName="hashtags.txt"
      stats={input ? `${count} hashtags` : undefined}
      options={
        <div className="flex flex-wrap items-end gap-6">
          <Chips
            label="Style"
            value={style}
            onChange={setStyle}
            options={[
              { id: 'camel', label: '#CamelCase (readable)' },
              { id: 'lower', label: '#lowercase' },
            ]}
          />
          <Chips
            label="Separator"
            value={separator}
            onChange={setSeparator}
            options={[
              { id: 'space', label: 'Spaces' },
              { id: 'newline', label: 'One per line' },
            ]}
          />
          <Toggle label="Remove duplicates" checked={dedupe} onChange={setDedupe} />
          <p className="w-full text-sm opacity-60">
            CamelCase hashtags are easier to read and work better with screen readers
            (#FreeOnlineTools vs #freeonlinetools).
          </p>
        </div>
      }
    />
  );
}
