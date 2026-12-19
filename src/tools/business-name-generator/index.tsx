import { useCallback, useEffect, useState } from 'react';
import { Chips } from '../../components/texttool';
import { GenerateButton, ResultList, pick } from '../../components/gen';

const PRE = ['Nova','Apex','Prime','Blue','Bright','Swift','True','Ever','North','Grand','Pure','Bold','Clear','Fresh','Smart','Peak','Core','Next','Pro','Ultra'];
const SUF = ['Labs','Works','Studio','Hub','Nest','Forge','Wave','Point','Path','Bridge','Spark','Bloom','Craft','Loop','Scale','Shift','Vault','Wing','Root','Peak'];
type Style = 'modern' | 'classic' | 'playful' | 'tech';

export default function BusinessNameGenerator() {
  const [keyword, setKeyword] = useState('coffee');
  const [style, setStyle] = useState<Style>('modern');
  const [items, setItems] = useState<string[]>([]);
  const gen = useCallback(() => {
    const kw = keyword.trim().replace(/[^a-zA-Z ]/g, '');
    const cap = kw ? kw[0].toUpperCase() + kw.slice(1).toLowerCase() : 'Nova';
    const out = new Set<string>();
    let guard = 0;
    while (out.size < 16 && guard++ < 500) {
      let name: string;
      if (style === 'modern') name = pick([`${pick(PRE)}${cap}`, `${cap}${pick(SUF)}`, `${pick(PRE)} ${cap} ${pick(SUF)}`, `${cap} & ${pick(SUF)}`]);
      else if (style === 'classic') name = pick([`${cap} & Co.`, `The ${cap} ${pick(['House','Company','Group','Partners'])}`, `${pick(['Harbor','Summit','Crown','Elm'])} ${cap}`, `${cap} ${pick(['Brothers','Sons','Associates'])}`]);
      else if (style === 'playful') name = pick([`The ${pick(['Happy','Wandering','Sleepy','Dancing'])} ${cap}`, `${cap}${pick(['ly','ify','sy','pop'])}`, `Mr. ${cap}`, `${cap} ${pick(['Corner','Nook','Den','Club'])}`]);
      else name = pick([`${cap}${pick(['ly','io','ai','hq','os','base','stack','cloud'])}`, `${pick(PRE)}${cap} ${pick(['Systems','Digital','Tech','Software'])}`, `${cap} ${pick(['Labs','AI','Cloud','Data'])}`]);
      out.add(name);
    }
    setItems([...out]);
  }, [keyword, style]);
  useEffect(() => { gen(); }, []); // eslint-disable-line
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div>
          <label className="label" htmlFor="biz-kw">Keyword</label>
          <input id="biz-kw" aria-label="Keyword" className="input w-full" value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="e.g. coffee, fitness, design" />
        </div>
        <Chips label="Style" value={style} onChange={setStyle} options={[
          { id: 'modern', label: 'Modern' }, { id: 'classic', label: 'Classic' },
          { id: 'playful', label: 'Playful' }, { id: 'tech', label: 'Tech / startup' }]} />
        <GenerateButton onClick={gen} label="Generate names" />
        <p className="text-sm opacity-70">Ideas only — always check trademark and domain availability before using a name.</p>
      </div>
      <ResultList items={items} downloadName="business-names.txt" />
    </div>
  );
}
