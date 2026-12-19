import { useState } from 'react';
import { Chips } from '../../components/texttool';
import { GenShell, unique } from '../../components/fungen';
import { pick } from '../../components/gen';
const C: Record<string,string[]> = {
  easy: [
    'Drink a full glass of water right now.','Take a 10-minute walk outside.',
    'Text a friend something kind.','Tidy one small surface completely.',
    'Stretch for five minutes.','Write down three things you are grateful for.',
    'Step outside and get five minutes of daylight.','Make your bed properly.',
    'Eat a piece of fruit.','Put your phone in another room for 30 minutes.',
    'Read five pages of a book.','Do 20 squats, in sets if you like.',
  ],
  medium: [
    'Cook a meal you have never made before.','Walk 8,000 steps today.',
    'No social media until lunch.','Learn ten words in a new language.',
    'Write 500 words about anything.','Call someone you have not spoken to in a month.',
    'Take a cold shower finish for 30 seconds.','Declutter one drawer or shelf fully.',
    'Do a 20-minute workout at home.','Photograph five interesting things on a walk.',
    'Teach someone something you know.','Plan tomorrow in writing tonight.',
  ],
  hard: [
    'Wake up one hour earlier than usual.','No phone for the first two hours of the day.',
    'Run or brisk-walk 5 kilometres.','Cook all three meals from scratch.',
    'Write 1,000 words before noon.','Spend a full day without buying anything.',
    'Do 100 push-ups across the day, in sets.','Learn a complete song or poem by heart.',
    'Have a conversation entirely in a language you are learning.','Meditate for 30 minutes.',
    'Finish a task you have been avoiding for weeks.','Go to bed by 10 pm, screens off at 9.',
  ],
  kind: [
    'Leave a kind note for someone to find.','Compliment a stranger sincerely.',
    'Donate something you no longer need.','Help someone carry something heavy.',
    'Write a thank-you message to a teacher or mentor.','Buy a coffee for the person behind you.',
    'Listen to someone without interrupting for five minutes.','Water a plant that is not yours.',
    'Share a useful skill with a friend.','Forgive a small annoyance completely.',
    'Check in on someone who has been quiet lately.','Leave a generous tip or review.',
  ],
};
export default function RandomChallengeGenerator() {
  const [level, setLevel] = useState('easy');
  return <GenShell label="Generate challenges" downloadName="challenges.txt" rows defaultCount="3"
    note="Pick one and do it today. Small challenges, done daily, beat big plans."
    controls={<Chips label="Difficulty" value={level} onChange={setLevel} options={[
      {id:'easy',label:'Easy'},{id:'medium',label:'Medium'},{id:'hard',label:'Hard'},{id:'kind',label:'Kindness'}]} />}
    generate={(n) => unique(Math.min(n, C[level].length), () => pick(C[level]))} />;
}
