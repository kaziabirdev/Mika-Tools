import { useState } from 'react';
import { Chips } from '../../components/texttool';
import { GenShell, unique } from '../../components/fungen';
import { pick } from '../../components/gen';
const PARTS: Record<string,[string[],string[]]> = {
  pop: [['Midnight','Golden','Electric','Paper','Neon','Summer','Crystal','Velvet'],['Hearts','City Lights','Heartbeat','Daydream','Fireworks','Skyline','Melody','Sunshine']],
  rock: [['Broken','Iron','Wild','Burning','Hollow','Thunder','Rusty','Savage'],['Highway','Wolves','Engines','Static','Avalanche','Rebellion','Chains','Horizon']],
  folk: [['Willow','River','Harvest','Lantern','Meadow','Cedar','Ember','Juniper'],['Road','Song','Winter','Valley','Letters','Garden','Morning','Home']],
  electronic: [['Digital','Laser','Cyber','Pulse','Vector','Quantum','Plasma','Chrome'],['Dreams','Circuit','Frequency','Mirage','Signal','Orbit','Afterglow','Protocol']],
  romantic: [['Tender','Endless','Moonlit','Gentle','Scarlet','Honey','Whispering','Eternal'],['Embrace','Promise','Serenade','Devotion','Lullaby','Kiss','Vow','Heart']],
};
export default function SongNameGenerator() {
  const [genre, setGenre] = useState('pop');
  return <GenShell label="Generate song names" downloadName="song-names.txt" defaultCount="10"
    note="Title ideas for your next track. Check streaming platforms before releasing under a name."
    controls={<Chips label="Genre" value={genre} onChange={setGenre} options={[
      {id:'pop',label:'Pop'},{id:'rock',label:'Rock'},{id:'folk',label:'Folk'},{id:'electronic',label:'Electronic'},{id:'romantic',label:'Romantic'}]} />}
    generate={(n) => unique(n, () => `${pick(PARTS[genre][0])} ${pick(PARTS[genre][1])}`)} />;
}
