import { useMemo, useState } from 'react';
import { Chips, TextIO, Toggle } from '../../components/texttool';

const SAMPLE = 'First line\nsecond line\n\nNew paragraph\ncontinues here.';

export default function RemoveLineBreaks() {
  const [input, setInput] = useState(SAMPLE);
  const [mode, setMode] = useState<'paragraphs' | 'all' | 'blank-only'>('paragraphs');
  const [joinHyphens, setJoinHyphens] = useState(true);
  const [collapseSpaces, setCollapseSpaces] = useState(true);

  const output = useMemo(() => {
    let text = input.replace(/\r\n?/g, '\n');
    if (joinHyphens) text = text.replace(/([\p{L}])-\n([\p{L}])/gu, '$1$2');
    if (mode === 'paragraphs') {
      text = text.split(/\n[ \t]*\n+/).map((p) => p.replace(/\n/g, ' ')).join('\n\n');
    } else if (mode === 'all') {
      text = text.replace(/\n+/g, ' ');
    } else {
      text = text.replace(/\n[ \t]*\n+/g, '\n');
    }
    if (collapseSpaces) text = text.replace(/[ \t]{2,}/g, ' ').replace(/ +\n/g, '\n');
    return text.trim();
  }, [input, mode, joinHyphens, collapseSpaces]);

  return (
    <TextIO input={input} onInput={setInput} output={output} sample={SAMPLE}
      outputLabel="Joined text" downloadName="joined-text.txt"
      stats={`${(input.match(/\n/g) ?? []).length} line breaks in · ${(output.match(/\n/g) ?? []).length} out`}
      options={<div className="flex flex-wrap items-end gap-6">
        <Chips label="Mode" value={mode} onChange={setMode} options={[
          { id: 'paragraphs', label: 'Join lines, keep paragraphs' },
          { id: 'all', label: 'Remove all breaks' },
          { id: 'blank-only', label: 'Remove blank lines only' },
        ]} />
        <Toggle label="Join hyphenated words (exam-\nple)" checked={joinHyphens} onChange={setJoinHyphens} />
        <Toggle label="Collapse extra spaces" checked={collapseSpaces} onChange={setCollapseSpaces} />
      </div>} />
  );
}
