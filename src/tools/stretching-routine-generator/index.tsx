import { useState } from 'react';
import { Chips } from '../../components/texttool';
import { GenShell, unique } from '../../components/fungen';
import { pick } from '../../components/gen';
const S: Record<string,string[]> = {
  morning: ['Standing side bend — 30s each side','Cat-cow stretches — 1 minute','Standing forward fold — 45s','Chest opener doorway stretch — 30s','Neck rolls — 30s each direction','Standing quad stretch — 30s each leg','Arm circles — 30s each way','Gentle spinal twist — 30s each side'],
  desk: ['Seated neck stretch — 30s each side','Shoulder rolls — 30s','Seated spinal twist — 30s each side','Wrist flexor stretch — 30s each hand','Seated figure-four stretch — 45s each side','Chest opener with clasped hands — 30s','Seated forward fold — 45s','Ankle circles — 30s each foot'],
  evening: ['Child\'s pose — 1 minute','Supine spinal twist — 45s each side','Legs up the wall — 2 minutes','Seated forward fold — 1 minute','Figure-four stretch lying down — 45s each side','Butterfly stretch — 1 minute','Neck release — 30s each side','Deep breathing with long exhales — 2 minutes'],
  runners: ['Standing calf stretch — 45s each leg','Half-kneeling hip flexor stretch — 45s each side','Standing hamstring stretch — 45s each leg','Figure-four glute stretch — 45s each side','Standing quad stretch — 45s each leg','IT band side bend — 30s each side','Ankle mobility rocks — 30s each foot','Downward dog pedal — 1 minute'],
};
export default function StretchingRoutineGenerator() {
  const [kind, setKind] = useState('morning');
  return <GenShell label="Generate routine" downloadName="stretching-routine.txt" rows defaultCount="6"
    note="Move gently into each stretch — never bounce or force. Stop if you feel pain. General wellness inspiration, not medical advice."
    controls={<Chips label="Routine" value={kind} onChange={setKind} options={[
      {id:'morning',label:'Morning wake-up'},{id:'desk',label:'Desk break'},{id:'evening',label:'Evening wind-down'},{id:'runners',label:'After running'}]} />}
    generate={(n) => unique(Math.min(n, S[kind].length), () => pick(S[kind]))} />;
}
