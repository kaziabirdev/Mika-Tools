import { useState } from 'react';
import { Chips } from '../../components/texttool';
import { GenShell, unique } from '../../components/fungen';
import { pick } from '../../components/gen';
import { COUNTRIES } from '../../components/batch26';
export default function RandomCountryGenerator() {
  const [region, setRegion] = useState('all');
  const pool = region === 'all' ? COUNTRIES : COUNTRIES.filter((c) => c.region === region);
  return <GenShell label="Generate countries" downloadName="countries.txt" rows defaultCount="5"
    note={`${COUNTRIES.length} countries with capitals. Great for quizzes, travel ideas and geography practice.`}
    controls={<Chips label="Region" value={region} onChange={setRegion} options={[
      {id:'all',label:'All regions'},{id:'Asia',label:'Asia'},{id:'Europe',label:'Europe'},
      {id:'Americas',label:'Americas'},{id:'Africa',label:'Africa'},{id:'Oceania',label:'Oceania'}]} />}
    generate={(n) => unique(Math.min(n, pool.length), () => { const c = pick(pool); return `${c.flag} ${c.name} — capital: ${c.capital} (${c.region})`; })} />;
}
