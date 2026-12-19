import { GenShell, unique } from '../../components/fungen';
import { pick } from '../../components/gen';

const A = [
  'always whisper', 'always shout', 'only whisper-sing everything you say', 'have hiccups for a week',
  'live without music', 'live without movies', 'never use a phone again', 'never watch TV again',
  'be able to fly', 'be able to breathe underwater', 'be invisible for a day each week', 'read minds for one hour a day',
  'live in a treehouse', 'live on a houseboat', 'live in a lighthouse', 'live in a tiny cabin in the mountains',
  'always have wet socks', 'always have an itchy nose', 'sneeze glitter', 'burp bubbles',
  'fight one horse-sized duck', 'fight a hundred duck-sized horses',
  'know the date of your last day', 'know the cause but not the date',
  'travel 100 years into the past', 'travel 100 years into the future',
  'have unlimited battery life', 'have unlimited free Wi-Fi everywhere',
  'speak every language', 'play every instrument',
  'always arrive 10 minutes early', 'always arrive 20 minutes late',
  'give up coffee forever', 'give up tea forever',
  'have a personal chef', 'have a personal driver',
  'live without the internet', 'live without air conditioning and heating',
  'be famous for something silly', 'be unknown but very wealthy',
  'explore the deep ocean', 'explore outer space',
  'always have to hop instead of walk', 'always have to skip instead of walk',
  'have fingers as long as legs', 'have legs as short as fingers',
  'only eat sweet food', 'only eat savory food',
  'work your dream job for low pay', 'work a boring job for double pay',
  'have a dragon', 'have a unicorn',
  'be able to pause time', 'be able to rewind time by 10 seconds',
];
const B = [
  'always sing instead of speak', 'have a permanent clown nose', 'only communicate by rhyming',
  'have to dance everywhere you go', 'laugh at the end of every sentence',
  'have hair that changes color with your mood', 'have eyebrows that move on their own',
];

export default function WouldYouRatherGenerator() {
  return (
    <GenShell label="Generate dilemmas" downloadName="would-you-rather.txt" rows defaultCount="5"
      generate={(n) => unique(n, () => {
        const a = pick(A);
        let b = pick(A);
        if (b === a) b = pick(B);
        return `Would you rather ${a}, or ${b}?`;
      })}
    />
  );
}
