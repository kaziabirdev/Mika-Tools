import { useState } from 'react';
import { Chips } from '../../components/texttool';
import { GenShell, unique } from '../../components/fungen';
import { pick } from '../../components/gen';

const GENRES: Record<string, { adj: string[]; noun: string[] }> = {
  rock: { adj: ['Electric', 'Velvet', 'Midnight', 'Broken', 'Golden', 'Wild', 'Silent', 'Crimson', 'Paper', 'Iron', 'Neon', 'Hollow'], noun: ['Wolves', 'Highways', 'Rockets', 'Hearts', 'Mirrors', 'Thunder', 'Roses', 'Engines', 'Ghosts', 'Rivers', 'Static', 'Crowns'] },
  pop: { adj: ['Sugar', 'Glitter', 'Honey', 'Bubble', 'Candy', 'Starlight', 'Peachy', 'Velvet', 'Lucky', 'Dreamy', 'Electric', 'Golden'], noun: ['Hearts', 'Kisses', 'Dreams', 'Stars', 'Waves', 'Letters', 'Sundays', 'Mirrors', 'Daisies', 'Echoes', 'Parades', 'Seasons'] },
  metal: { adj: ['Iron', 'Black', 'Doom', 'Blood', 'Ashen', 'Grim', 'Obsidian', 'Raven', 'Frozen', 'Burning', 'Hollow', 'Savage'], noun: ['Throne', 'Requiem', 'Serpent', 'Cathedral', 'Abyss', 'Legion', 'Monolith', 'Tempest', 'Covenant', 'Graveyard', 'Dominion', 'Vortex'] },
  indie: { adj: ['Paper', 'Quiet', 'Amber', 'Little', 'Slow', 'Feral', 'Gentle', 'Borrowed', 'Wooden', 'Distant', 'Pale', 'Tender'], noun: ['Foxes', 'Harvests', 'Letters', 'Meadows', 'Lanterns', 'Seasons', 'Orchards', 'Rivers', 'Windows', 'Gardens', 'Signals', 'Islands'] },
  jazz: { adj: ['Blue', 'Velvet', 'Smoky', 'Golden', 'Midnight', 'Silky', 'Amber', 'Lazy', 'Copper', 'Ivory', 'Mellow', 'Satin'], noun: ['Notes', 'Quartet', 'Moon', 'Avenue', 'Club', 'Smoke', 'Keys', 'Brass', 'Evenings', 'Groove', 'Parade', 'Corner'] },
  electronic: { adj: ['Neon', 'Digital', 'Quantum', 'Laser', 'Synthetic', 'Cosmic', 'Binary', 'Chrome', 'Virtual', 'Solar', 'Crystal', 'Magnetic'], noun: ['Pulse', 'Circuit', 'Horizon', 'Signal', 'Mirage', 'Orbit', 'Waveform', 'Paradox', 'Frequency', 'Spectrum', 'Vector', 'Echo'] },
};

export default function BandNameGenerator() {
  const [genre, setGenre] = useState('rock');
  return (
    <GenShell label="Generate band names" downloadName="band-names.txt"
      note="Original combinations — check that a name is not already in use by another band before adopting it."
      controls={<Chips label="Genre" value={genre} onChange={setGenre} options={[
        { id: 'rock', label: 'Rock' }, { id: 'pop', label: 'Pop' }, { id: 'metal', label: 'Metal' },
        { id: 'indie', label: 'Indie' }, { id: 'jazz', label: 'Jazz' }, { id: 'electronic', label: 'Electronic' }]} />}
      generate={(n) => unique(n, () => {
        const g = GENRES[genre];
        const pattern = pick(['the', 'plain', 'and', 'of']);
        if (pattern === 'the') return `The ${pick(g.adj)} ${pick(g.noun)}`;
        if (pattern === 'and') return `${pick(g.adj)} & the ${pick(g.noun)}`;
        if (pattern === 'of') return `${pick(g.noun)} of ${pick(g.adj)} ${pick(['Light', 'Dust', 'Glass', 'Salt', 'Ember', 'Rain'])}`;
        return `${pick(g.adj)} ${pick(g.noun)}`;
      })}
    />
  );
}
