import { useMemo, useState } from 'react';
import { Chips, TextIO, Toggle } from '../../components/texttool';

const SAMPLE = 'banana Apple cherry apple Banana date';

export default function AlphabeticalWordSorter() {
  const [input, setInput] = useState(SAMPLE);
  const [order, setOrder] = useState<'asc' | 'desc'>('asc');
  const [unique, setUnique] = useState(true);
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [separator, setSeparator] = useState<'lines' | 'comma' | 'space'>('lines');

  const { output, total, shown } = useMemo(() => {
    const words: string[] = input.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) ?? [];
    let list = words;
    if (unique) {
      const seen = new Map<string, string>();
      for (const w of words) {
        const key = caseSensitive ? w : w.toLowerCase();
        if (!seen.has(key)) seen.set(key, w);
      }
      list = [...seen.values()];
    }
    const sorted = [...list].sort((a, b) =>
      a.localeCompare(b, undefined, { sensitivity: caseSensitive ? 'variant' : 'base', numeric: true }));
    if (order === 'desc') sorted.reverse();
    const joiner = separator === 'lines' ? '\n' : separator === 'comma' ? ', ' : ' ';
    return { output: sorted.join(joiner), total: words.length, shown: sorted.length };
  }, [input, order, unique, caseSensitive, separator]);

  return (
    <TextIO input={input} onInput={setInput} output={output} sample={SAMPLE}
      outputLabel="Sorted words" downloadName="sorted-words.txt"
      stats={`${shown.toLocaleString()} ${unique ? 'unique ' : ''}words shown · ${total.toLocaleString()} total`}
      options={<div className="flex flex-wrap items-end gap-6">
        <Chips label="Order" value={order} onChange={setOrder}
          options={[{ id: 'asc', label: 'A → Z' }, { id: 'desc', label: 'Z → A' }]} />
        <Chips label="Separator" value={separator} onChange={setSeparator}
          options={[{ id: 'lines', label: 'One per line' }, { id: 'comma', label: 'Comma' }, { id: 'space', label: 'Space' }]} />
        <Toggle label="Unique words only" checked={unique} onChange={setUnique} />
        <Toggle label="Case-sensitive" checked={caseSensitive} onChange={setCaseSensitive} />
      </div>} />
  );
}
