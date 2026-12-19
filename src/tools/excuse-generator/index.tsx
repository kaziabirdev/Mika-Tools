import { useState } from 'react';
import { Chips } from '../../components/texttool';
import { GenShell, unique } from '../../components/fungen';
import { pick } from '../../components/gen';

const EXCUSES: Record<string, string[]> = {
  late: [
    'My alarm clock and I had a disagreement about what "morning" means.',
    'Traffic was so slow I aged noticeably.',
    'My cat sat on my keys and refused all negotiations.',
    'I left on time; my house keys did not.',
    'The bus arrived, looked at me, and chose violence by leaving.',
    'I got ready in record time, then could not find one shoe. One.',
    'My coffee needed a refill, and then so did I.',
    'I was trapped in a conversation with a neighbor about tomatoes.',
    'Google Maps took me on a scenic tour of everywhere else.',
    'My umbrella inverted itself and I had to recover emotionally.',
    'I woke up, blinked, and somehow an hour had passed.',
    'The elevator stopped at every floor like it was collecting stamps.',
  ],
  work: [
    'The file is done; it is just emotionally not ready to be sent.',
    'My laptop updated itself into a new personality.',
    'I was waiting for feedback from a plant. It was silent but supportive.',
    'The meeting about the meeting ran long.',
    'My brain buffered at 99% for most of the afternoon.',
    'I named the document "final_v2_REAL" and lost track of reality.',
    'The printer and I are in a complicated relationship.',
    'I did the task, then improved it, then improved the improvement.',
    'My calendar double-booked me with myself.',
    'The Wi-Fi went down and took my motivation with it.',
    'I was researching. Deeply. Possibly too deeply.',
    'Someone scheduled a "quick call" that lasted a geological era.',
  ],
  school: [
    'My homework achieved sentience and left.',
    'I studied so hard the knowledge overflowed.',
    'My dog did not eat it; he is holding it for ransom (treats).',
    'I wrote it, but in invisible ink for security reasons.',
    'The assignment and I needed space to grow.',
    'I was abducted by a very educational documentary.',
    'My backpack zipper staged a protest.',
    'I finished it in my head, which is where it remains, perfectly.',
    'The library book I needed was checked out by my nemesis.',
    'I prioritized sleep, as the health class taught me.',
    'My pencil ran out of lead and my pen ran out of courage.',
    'I did the reading. The reading did not do me.',
  ],
  social: [
    'My social battery is at 2% and the charger is missing.',
    'I have a prior engagement with my sofa.',
    'My houseplants need supervision tonight.',
    'I am in a committed relationship with my bed this evening.',
    'My wallet and I agreed we both need rest.',
    'I already used my "going out" token this week.',
    'My pajamas have achieved sentience and refuse to leave.',
    'I am washing my hair. All of it. Slowly.',
    'My cat has scheduled a meeting and I cannot reschedule.',
    'I am practicing the ancient art of doing nothing.',
    'The weather outside is weather, and I decline.',
    'I have plans to make plans, which is exhausting enough.',
  ],
};

export default function ExcuseGenerator() {
  const [cat, setCat] = useState('late');
  return (
    <GenShell label="Generate excuses" downloadName="excuses.txt" rows defaultCount="5"
      note="For fun only — a friendly, honest explanation almost always works better than a creative excuse."
      controls={<Chips label="Situation" value={cat} onChange={setCat} options={[
        { id: 'late', label: 'Running late' }, { id: 'work', label: 'Work' },
        { id: 'school', label: 'School' }, { id: 'social', label: 'Skipping plans' }]} />}
      generate={(n) => unique(Math.min(n, EXCUSES[cat].length), () => pick(EXCUSES[cat]))}
    />
  );
}
