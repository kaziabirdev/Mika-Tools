import { useState } from 'react';
import { Chips } from '../../components/texttool';
import { GenShell, unique } from '../../components/fungen';
import { pick } from '../../components/gen';
const MOODS: Record<string,[string[],string[]]> = {
  chill: [['Sunday','Rainy Day','Slow','Cozy','Golden Hour','Lazy'],['Coffee','Blanket','Sunset','Acoustic','Breeze','Daydream']],
  workout: [['Beast','Power','No Excuses','Iron','Turbo','Sweat'],['Mode','Fuel','Grind','Energy','Pump','Rush']],
  focus: [['Deep','Quiet','Library','Midnight','Steady','Clear'],['Focus','Flow','Mind','Study','Concentration','Zen']],
  party: [['Neon','Friday','Dancefloor','Confetti','Electric','Weekend'],['Nights','Vibes','Anthems','Heat','Groove','Fever']],
  sad: [['Blue','Rainy','Midnight','Faded','Lonely','Paper'],['Hours','Letters','Echoes','Memories','Goodbyes','Rain']],
  road: [['Highway','Open Road','Sunset Drive','Miles','Wander','Coastal'],['Tunes','Journey','Wheels','Horizons','Escape','Route']],
};
export default function PlaylistNameGenerator() {
  const [mood, setMood] = useState('chill');
  return <GenShell label="Generate playlist names" downloadName="playlist-names.txt" defaultCount="10"
    controls={<Chips label="Mood" value={mood} onChange={setMood} options={[
      {id:'chill',label:'Chill'},{id:'workout',label:'Workout'},{id:'focus',label:'Focus'},
      {id:'party',label:'Party'},{id:'sad',label:'In my feelings'},{id:'road',label:'Road trip'}]} />}
    generate={(n) => unique(n, () => `${pick(MOODS[mood][0])} ${pick(MOODS[mood][1])}`)} />;
}
