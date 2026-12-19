import { useState } from 'react';
import { Chips } from '../../components/texttool';
import { GenShell, unique } from '../../components/fungen';
import { pick } from '../../components/gen';
const A: Record<string,string[]> = {
  confidence: [
    'I am capable of more than I think.','I trust myself to figure things out.',
    'My voice matters and deserves to be heard.','I have overcome hard things before; I can do it again.',
    'I am proud of how far I have come.','Mistakes help me grow; they do not define me.',
    'I belong in the rooms I walk into.','I am enough, exactly as I am today.',
    'I choose courage over comfort.','My potential is not limited by my past.',
    'I can do hard things, one step at a time.','I radiate calm, capable energy.',
  ],
  calm: [
    'I breathe in calm and breathe out tension.','This moment is enough.',
    'I release what I cannot control.','Peace begins with a single breath.',
    'I am safe, grounded and present.','Slow is still progress.',
    'My mind can rest; not everything needs solving today.','I let go of yesterday and welcome today.',
    'Stillness is productive too.','I move through today with ease.',
    'I trust the timing of my life.','Quiet moments recharge me.',
  ],
  success: [
    'Small daily steps build big results.','I focus on progress, not perfection.',
    'My work creates value for others.','I am building the life I imagine.',
    'Challenges are training, not obstacles.','I finish what I start.',
    'Opportunities find me because I keep showing up.','I learn quickly and adapt well.',
    'My goals are worth my effort.','I turn ideas into action.',
    'Consistency beats intensity.','I deserve the success I am working for.',
  ],
  health: [
    'I take care of my body with kindness.','Rest is part of my routine, not a reward.',
    'I nourish myself with good food and water.','Movement makes me feel alive.',
    'I listen to what my body needs.','Sleep restores me; I protect it.',
    'I am grateful for everything my body does.','Healthy choices come naturally to me.',
    'I breathe deeply and release stress.','Energy flows through me today.',
    'I treat myself with patience and care.','Wellness is a journey I enjoy.',
  ],
};
export default function AffirmationGenerator() {
  const [cat, setCat] = useState('confidence');
  return <GenShell label="Generate affirmations" downloadName="affirmations.txt" rows defaultCount="5"
    note="Say one out loud each morning. Affirmations work best paired with small real actions."
    controls={<Chips label="Focus" value={cat} onChange={setCat} options={[
      {id:'confidence',label:'Confidence'},{id:'calm',label:'Calm'},{id:'success',label:'Success'},{id:'health',label:'Health'}]} />}
    generate={(n) => unique(Math.min(n, A[cat].length), () => pick(A[cat]))} />;
}
