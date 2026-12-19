import { useState } from 'react';
import { Chips } from '../../components/texttool';
import { GenShell, unique } from '../../components/fungen';
import { pick } from '../../components/gen';

const POWERS: Record<string, { adj: string[]; noun: string[]; power: string[] }> = {
  cosmic: {
    adj: ['Star', 'Nova', 'Cosmic', 'Solar', 'Lunar', 'Astral', 'Void', 'Nebula', 'Comet', 'Eclipse'],
    noun: ['Guardian', 'Sentinel', 'Voyager', 'Warden', 'Champion', 'Herald', 'Watcher', 'Knight', 'Sovereign', 'Drifter'],
    power: ['bends starlight into shields', 'opens portals between worlds', 'absorbs cosmic radiation', 'hears signals from deep space', 'slows time in a small radius'],
  },
  elemental: {
    adj: ['Storm', 'Ember', 'Tide', 'Quake', 'Frost', 'Blaze', 'Tempest', 'Stone', 'Wave', 'Flame'],
    noun: ['Caller', 'Keeper', 'Rider', 'Warden', 'Heart', 'Fist', 'Song', 'Shield', 'Walker', 'Born'],
    power: ['commands wind and rain', 'shapes fire without burning', 'raises stone walls from the earth', 'freezes water mid-air', 'rides lightning between rooftops'],
  },
  tech: {
    adj: ['Circuit', 'Chrome', 'Quantum', 'Neon', 'Vector', 'Pixel', 'Binary', 'Laser', 'Cyber', 'Aero'],
    noun: ['Knight', 'Ghost', 'Pulse', 'Hacker', 'Sentinel', 'Runner', 'Forge', 'Signal', 'Warden', 'Spark'],
    power: ['interfaces with any machine by touch', 'deploys hard-light tools', 'sees through every camera in the city', 'phases through digital networks', 'rewrites code by thinking it'],
  },
  nature: {
    adj: ['Thorn', 'Willow', 'Fern', 'Briar', 'Meadow', 'Root', 'Bloom', 'Antler', 'River', 'Moss'],
    noun: ['Keeper', 'Whisperer', 'Guardian', 'Walker', 'Heart', 'Song', 'Shield', 'Warden', 'Child', 'Friend'],
    power: ['speaks with animals', 'grows plants at will', 'heals by touch, slowly', 'blends into any forest', 'senses danger through the ground'],
  },
  shadow: {
    adj: ['Night', 'Shadow', 'Umbra', 'Midnight', 'Silent', 'Velvet', 'Onyx', 'Dusk', 'Phantom', 'Eclipse'],
    noun: ['Blade', 'Watcher', 'Ghost', 'Warden', 'Step', 'Veil', 'Hand', 'Eye', 'Walker', 'Cloak'],
    power: ['steps between shadows', 'becomes invisible in darkness', 'silences any sound nearby', 'sees perfectly in total darkness', 'leaves no footprints or trace'],
  },
};

export default function SuperheroNameGenerator() {
  const [kind, setKind] = useState('cosmic');
  return (
    <GenShell label="Generate heroes" downloadName="superhero-names.txt" rows defaultCount="5"
      controls={<Chips label="Power theme" value={kind} onChange={setKind} options={[
        { id: 'cosmic', label: 'Cosmic' }, { id: 'elemental', label: 'Elemental' }, { id: 'tech', label: 'Tech' },
        { id: 'nature', label: 'Nature' }, { id: 'shadow', label: 'Shadow' }]} />}
      generate={(n) => unique(n, () => {
        const p = POWERS[kind];
        const name = pick([`Captain ${pick(p.adj)}`, `${pick(p.adj)}${pick(p.noun).toLowerCase()}`, `The ${pick(p.adj)} ${pick(p.noun)}`, `${pick(p.adj)} ${pick(p.noun)}`]);
        return `${name} — ${pick(p.power)}.`;
      })}
    />
  );
}
