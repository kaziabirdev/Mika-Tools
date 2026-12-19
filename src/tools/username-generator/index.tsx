import { useCallback, useEffect, useState } from 'react';
import { Chips, Toggle } from '../../components/texttool';
import { NumField } from '../../components/calc';
import { GenerateButton, ResultList, pick, randInt } from '../../components/gen';

const ADJ = ['swift','brave','cosmic','silent','golden','velvet','crimson','lunar','solar','misty','rapid','clever','happy','wild','noble','atomic','electric','frosty','amber','jade','onyx','scarlet','turbo','ultra','vivid','zephyr','quantum','neon','rustic','stellar'];
const NOUN = ['falcon','tiger','river','comet','wolf','phoenix','harbor','summit','echo','orbit','willow','cobra','raven','atlas','nova','drift','ember','glacier','harvest','island','jaguar','karma','lagoon','meadow','nebula','onyx','pioneer','quest','ridge','sierra'];
type Style = 'adj-noun' | 'noun-only' | 'gamer' | 'professional';

export default function UsernameGenerator() {
  const [style, setStyle] = useState<Style>('adj-noun');
  const [numbers, setNumbers] = useState(true);
  const [symbols, setSymbols] = useState(false);
  const [count, setCount] = useState('12');
  const [items, setItems] = useState<string[]>([]);
  const gen = useCallback(() => {
    const n = Math.min(100, Math.max(1, parseInt(count) || 12));
    const out = new Set<string>();
    let guard = 0;
    while (out.size < n && guard++ < n * 50) {
      let u: string;
      if (style === 'adj-noun') u = pick(ADJ) + pick(['', '_', '.']) + pick(NOUN);
      else if (style === 'noun-only') u = pick(NOUN) + pick(['', 's', 'ly', 'er']);
      else if (style === 'gamer') u = pick(['xX', 'Itz', 'Mr', 'Dr', '']) + pick(ADJ) + pick(NOUN) + pick(['Xx', 'TTV', 'GG', '']);
      else u = pick(NOUN) + pick(['.', '_']) + pick(ADJ);
      if (numbers) u += String(randInt(2, 999));
      if (symbols) u += pick(['_', '.', '-']) + pick(['pro', 'hq', 'io', 'dev', 'official']);
      out.add(u);
    }
    setItems([...out]);
  }, [style, numbers, symbols, count]);
  useEffect(() => { gen(); }, []); // eslint-disable-line
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <Chips label="Style" value={style} onChange={setStyle} options={[
          { id: 'adj-noun', label: 'Adjective + noun' }, { id: 'noun-only', label: 'Short & clean' },
          { id: 'gamer', label: 'Gamer' }, { id: 'professional', label: 'Professional' }]} />
        <div className="flex flex-wrap items-end gap-5">
          <Toggle label="Add numbers" checked={numbers} onChange={setNumbers} />
          <Toggle label="Add suffix" checked={symbols} onChange={setSymbols} />
          <div className="w-32"><NumField label="How many" value={count} onChange={setCount} min="1" step="1" /></div>
          <GenerateButton onClick={gen} label="Generate usernames" />
        </div>
      </div>
      <ResultList items={items} downloadName="usernames.txt" mono />
    </div>
  );
}
