import { useState } from 'react';
import { Chips } from '../../components/texttool';
import { GenShell, unique } from '../../components/fungen';
import { pick } from '../../components/gen';

const PREFIX = ['get', 'try', 'use', 'go', 'my', 'the', 'join', 'meet', 'hello', 'hey', 'with', 'for', ''];
const SUFFIX = ['hub', 'lab', 'labs', 'hq', 'app', 'io', 'ly', 'ify', 'base', 'nest', 'forge', 'works', 'studio', 'zone', 'spot', 'kit', 'box', 'ly', 'wise', 'loop'];
const TLDS = ['.com', '.io', '.co', '.app', '.dev', '.xyz', '.site', '.online', '.tech', '.store'];
const clean = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 24) || 'brand';

export default function DomainNameGenerator() {
  const [keyword, setKeyword] = useState('mika');
  const [style, setStyle] = useState('all');
  const k = clean(keyword);
  return (
    <GenShell label="Generate domain ideas" downloadName="domain-ideas.txt" mono defaultCount="15"
      note="Ideas only — this tool does NOT check whether a domain is available or trademarked. Verify availability and trademarks with a registrar before buying or branding."
      controls={(
        <div className="space-y-4">
          <label className="block max-w-sm">
            <span className="label">Keyword / brand word</span>
            <input aria-label="Keyword" value={keyword} onChange={(e) => setKeyword(e.target.value)} className="input w-full" placeholder="e.g. mika" />
          </label>
          <Chips label="Style" value={style} onChange={setStyle} options={[
            { id: 'all', label: 'All styles' }, { id: 'prefix', label: 'Prefix (get/try…)' },
            { id: 'suffix', label: 'Suffix (hub/lab…)' }, { id: 'short', label: 'Short & brandable' }]} />
        </div>
      )}
      generate={(n) => unique(n, () => {
        const mode = style === 'all' ? pick(['prefix', 'suffix', 'short', 'plain']) : style;
        let base: string;
        if (mode === 'prefix') base = `${pick(PREFIX.filter(Boolean))}${k}`;
        else if (mode === 'suffix') base = `${k}${pick(SUFFIX)}`;
        else if (mode === 'short') base = `${k}${pick(['ly', 'fy', 'io', 'qo', 'va', 'zo', 'ra', 'mi'])}`;
        else base = k;
        return `${base}${pick(TLDS)}`;
      })}
    />
  );
}
