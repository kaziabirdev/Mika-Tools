import { GenShell, unique } from '../../components/fungen';
import { pick, randInt } from '../../components/gen';
const F = [
  'A pleasant surprise is waiting for you.','Your kindness will return to you multiplied.',
  'A journey of a thousand miles begins with a single step.','Good news will come from far away.',
  'Your hard work will soon pay off.','An old friend will bring new joy.',
  'Patience is your greatest strength this week.','A small act of courage will change everything.',
  'Luck favours the prepared mind.','You will discover a hidden talent.',
  'The best is yet to come.','A smile is your passport to many hearts.',
  'Your creativity will open a new door.','Trust your instincts; they know the way.',
  'An unexpected gift is on its way.','You will be surrounded by good company.',
  'Today is a good day to try something new.','Your generosity will be remembered.',
  'A calm mind brings inner strength.','Adventure awaits around the corner.',
  'Your dreams are closer than they appear.','Wisdom comes to those who listen.',
  'A fresh start will put you on your way.','Happiness is not a destination, it is a way of life.',
];
export default function FortuneCookieGenerator() {
  return <GenShell label="Crack open fortunes" downloadName="fortunes.txt" rows defaultCount="3"
    note="For entertainment — plus classic lucky numbers with each fortune."
    generate={(n) => unique(Math.min(n, F.length), () => {
      const nums = Array.from({length: 6}, () => randInt(1, 49));
      return `🥠 ${pick(F)}  Lucky numbers: ${nums.join(', ')}`;
    })} />;
}
