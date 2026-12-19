import { useMemo, useState } from 'react';
import { DownloadButton } from '../../components/ui/primitives';
import { TextIO, Toggle } from '../../components/texttool';
import { downloadText } from '../../lib/utils';

const SAMPLE =
  'Mika Tools makes free browser tools. The tools run in your browser, so your files stay private. Free tools, private tools, Mika tools.';

const STOPWORDS = new Set(
  ('a an the and or but if then else of at by for with about into through after over between ' +
   'out against during without before under around among is are was were be been being have has ' +
   'had do does did will would shall should can could may might must i you he she it we they ' +
   'me him her us them my your his its our their this that these those am as to in on not no so ' +
   'than too very just').split(' '),
);

export interface WordCount { word: string; count: number; pct: number }

export function wordFrequency(
  text: string,
  minLength: number,
  removeStopwords: boolean,
): { rows: WordCount[]; total: number; unique: number } {
  const words = (text.toLowerCase().match(/[\p{L}\p{N}]+(?:['’][\p{L}]+)?/gu) ?? [])
    .filter((w) => w.length >= minLength && !(removeStopwords && STOPWORDS.has(w)));
  const counts = new Map<string, number>();
  for (const w of words) counts.set(w, (counts.get(w) ?? 0) + 1);
  const rows = [...counts.entries()]
    .map(([word, count]) => ({ word, count, pct: words.length ? (count / words.length) * 100 : 0 }))
    .sort((a, b) => b.count - a.count || a.word.localeCompare(b.word));
  return { rows, total: words.length, unique: counts.size };
}

export default function WordFrequencyCounter() {
  const [input, setInput] = useState('');
  const [minLength, setMinLength] = useState(1);
  const [removeStopwords, setRemoveStopwords] = useState(false);
  const [topN, setTopN] = useState(50);

  const { rows, total, unique } = useMemo(
    () => wordFrequency(input, Math.max(1, minLength || 1), removeStopwords),
    [input, minLength, removeStopwords],
  );
  const shown = rows.slice(0, Math.max(1, topN || 1));
  const output = shown
    .map((r, i) => `${i + 1}. ${r.word} — ${r.count} (${r.pct.toFixed(1)}%)`)
    .join('\n');

  const downloadCsv = () => {
    const csv = 'rank,word,count,percent\n' + rows
      .map((r, i) => `${i + 1},"${r.word.replace(/"/g, '""')}",${r.count},${r.pct.toFixed(2)}`)
      .join('\n');
    downloadText(csv, 'word-frequency.csv', 'text/csv;charset=utf-8');
  };

  return (
    <TextIO
      input={input}
      onInput={setInput}
      output={output}
      sample={SAMPLE}
      outputLabel="Most frequent words"
      downloadName="word-frequency.txt"
      stats={input ? `${total.toLocaleString()} words counted · ${unique.toLocaleString()} unique` : undefined}
      extraActions={
        <DownloadButton label="Download CSV" disabled={!rows.length} onClick={downloadCsv} />
      }
      options={
        <div className="flex flex-wrap items-end gap-6">
          <div>
            <label htmlFor="wf-min" className="label">Min word length</label>
            <input id="wf-min" type="number" min={1} max={20} className="input w-24"
              value={minLength} onChange={(e) => setMinLength(parseInt(e.target.value, 10) || 0)} />
          </div>
          <div>
            <label htmlFor="wf-top" className="label">Show top</label>
            <input id="wf-top" type="number" min={1} max={1000} className="input w-24"
              value={topN} onChange={(e) => setTopN(parseInt(e.target.value, 10) || 0)} />
          </div>
          <Toggle label="Remove English stopwords (the, and, of…)"
            checked={removeStopwords} onChange={setRemoveStopwords} />
        </div>
      }
      below={
        shown.length > 0 ? (
          <div className="panel overflow-x-auto">
            <span className="label">Frequency table</span>
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-neutral-200 dark:border-neutral-800">
                  <th className="py-2 pr-3 font-semibold">#</th>
                  <th className="py-2 pr-3 font-semibold">Word</th>
                  <th className="py-2 pr-3 font-semibold">Count</th>
                  <th className="py-2 font-semibold">Share</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((r, i) => (
                  <tr key={r.word} className="border-b border-neutral-100 dark:border-neutral-800/60">
                    <td className="py-1.5 pr-3 opacity-60">{i + 1}</td>
                    <td className="py-1.5 pr-3 font-medium">{r.word}</td>
                    <td className="py-1.5 pr-3">{r.count}</td>
                    <td className="py-1.5">{r.pct.toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : undefined
      }
    />
  );
}
