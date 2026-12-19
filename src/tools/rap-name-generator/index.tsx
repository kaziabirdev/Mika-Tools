import { useState } from 'react';
import { Chips } from '../../components/texttool';
import { GenShell, unique } from '../../components/fungen';
import { pick, randInt } from '../../components/gen';

const FIRST = ['Lil', 'Young', 'Big', 'King', 'Queen', 'DJ', 'MC', 'Kid', 'Baby', 'Sir', 'Lord', 'Lady', 'Prince', 'Princess', 'Captain', 'Doctor'];
const CORE = ['Verse', 'Cipher', 'Tempo', 'Echo', 'Nova', 'Blaze', 'Frost', 'Wave', 'Orbit', 'Quartz', 'Velvet', 'Onyx', 'Cobra', 'Falcon', 'Rhythm', 'Lyric', 'Metro', 'Cosmic', 'Phantom', 'Sable', 'Titan', 'Vortex', 'Zenith', 'Mirage', 'Havoc', 'Summit', 'Drift', 'Ember', 'Static', 'Royal'];
const SUFFIX = ['', '', '', ' Flow', ' Bars', ' Wave', ' the Great', ' Jr.', ' X', ' Supreme'];

export default function RapNameGenerator() {
  const [style, setStyle] = useState('classic');
  return (
    <GenShell label="Generate rap names" downloadName="rap-names.txt"
      note="Original combinations — check the name is not already used by an artist before adopting it."
      controls={<Chips label="Style" value={style} onChange={setStyle} options={[
        { id: 'classic', label: 'Classic (Lil / Young…)' }, { id: 'royal', label: 'Royal' },
        { id: 'oneword', label: 'One word' }, { id: 'numbered', label: 'With numbers' }]} />}
      generate={(n) => unique(n, () => {
        if (style === 'royal') return `${pick(['King', 'Queen', 'Prince', 'Princess', 'Lord', 'Lady', 'Emperor', 'Empress'])} ${pick(CORE)}`;
        if (style === 'oneword') return `${pick(CORE)}${pick(['z', 'x', 'q', ''])}${pick(['', 'wave', 'flow', 'verse'])}`.replace(/^./, (c) => c.toUpperCase());
        if (style === 'numbered') return `${pick(FIRST)} ${pick(CORE)} ${randInt(2, 99)}`;
        return `${pick(FIRST)} ${pick(CORE)}${pick(SUFFIX)}`;
      })}
    />
  );
}
