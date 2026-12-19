import { useState } from 'react';
import { Chips } from '../../components/texttool';
import { GenShell, unique } from '../../components/fungen';
import { pick, randInt } from '../../components/gen';
const EX: Record<string,string[]> = {
  full: ['Squats','Push-ups','Glute bridges','Plank hold','Lunges','Superman holds','Mountain climbers','Wall sit','Bird-dogs','Calf raises'],
  upper: ['Push-ups','Pike push-ups','Chair dips','Plank shoulder taps','Diamond push-ups','Wall angels','Superman holds','Dead hangs (doorframe bar)','Incline push-ups','Bear crawl'],
  lower: ['Squats','Reverse lunges','Glute bridges','Single-leg deadlifts','Wall sit','Calf raises','Step-ups','Side lunges','Hip thrusts','Donkey kicks'],
  core: ['Plank hold','Dead bugs','Bicycle crunches','Russian twists','Leg raises','Bird-dogs','Side plank','Hollow hold','Mountain climbers','Flutter kicks'],
  cardio: ['Jumping jacks','High knees','Burpees','Skaters','Fast feet','Squat jumps','March in place','Shadow boxing','Star jumps','Butt kicks'],
};
export default function WorkoutGenerator() {
  const [focus, setFocus] = useState('full');
  const [level, setLevel] = useState('beginner');
  const sets = level === 'beginner' ? 2 : level === 'intermediate' ? 3 : 4;
  const reps = level === 'beginner' ? '8–10 reps' : level === 'intermediate' ? '12–15 reps' : '15–20 reps';
  return <GenShell label="Generate workout" downloadName="workout.txt" rows defaultCount="6"
    note={`Bodyweight only. Do ${sets} rounds with 60–90 seconds rest between rounds. Warm up first, stop if anything hurts, and check with a doctor before starting a new exercise programme — this is general fitness inspiration, not medical advice.`}
    controls={<div className="space-y-4">
      <Chips label="Focus" value={focus} onChange={setFocus} options={[
        {id:'full',label:'Full body'},{id:'upper',label:'Upper body'},{id:'lower',label:'Lower body'},
        {id:'core',label:'Core'},{id:'cardio',label:'Cardio'}]} />
      <Chips label="Level" value={level} onChange={setLevel} options={[
        {id:'beginner',label:'Beginner'},{id:'intermediate',label:'Intermediate'},{id:'advanced',label:'Advanced'}]} />
    </div>}
    generate={(n) => unique(Math.min(n, EX[focus].length), () => {
      const e = pick(EX[focus]);
      const timed = /hold|sit|plank|hang|crawl|march|boxing|feet/i.test(e);
      return timed ? `${e} — ${randInt(3,6)*10} seconds × ${sets} sets` : `${e} — ${reps} × ${sets} sets`;
    })} />;
}
