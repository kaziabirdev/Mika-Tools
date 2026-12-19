import { GenShell, unique } from '../../components/fungen';
import { pick } from '../../components/gen';
const RIDDLES: [string,string][] = [
  ['I speak without a mouth and hear without ears. What am I?','An echo'],
  ['The more of me you take, the more you leave behind. What am I?','Footsteps'],
  ['What has keys but cannot open a single lock?','A piano'],
  ['What gets wetter the more it dries?','A towel'],
  ['I have cities but no houses, forests but no trees, and rivers without water. What am I?','A map'],
  ['What can you catch, but never throw?','A cold'],
  ['What has a head and a tail, but no body?','A coin'],
  ['The person who makes me has no need of me; the person who buys me has no use for me. What am I?','A coffin'],
  ['What runs but never walks, has a mouth but never talks, has a bed but never sleeps?','A river'],
  ['What belongs to you, but other people use it more than you do?','Your name'],
  ['I am tall when I am young and short when I am old. What am I?','A candle'],
  ['What has many teeth but cannot bite?','A comb'],
  ['What can fill a room without taking up any space?','Light'],
  ['Forward I am heavy, but backward I am not. What am I?','The word "ton"'],
  ['What has one eye but cannot see?','A needle'],
  ['What gets bigger the more you take away from it?','A hole'],
  ['I have branches, but no fruit, trunk or leaves. What am I?','A bank'],
  ['What can travel all around the world without leaving its corner?','A stamp'],
  ['What has hands but cannot clap?','A clock'],
  ['The more there is of me, the less you see. What am I?','Darkness'],
  ['What kind of band never plays music?','A rubber band'],
  ['What has a neck but no head?','A bottle'],
  ['What comes once in a minute, twice in a moment, but never in a thousand years?','The letter M'],
  ['What word is spelled incorrectly in every dictionary?','Incorrectly'],
  ['I shave every day, but my beard stays the same. Who am I?','A barber'],
  ['What has legs but does not walk?','A table'],
  ['What can be broken without being touched?','A promise'],
  ['What goes up but never comes down?','Your age'],
  ['What has a thumb and four fingers but is not alive?','A glove'],
  ['What invention lets you look right through a wall?','A window'],
];
export default function RiddleGenerator() {
  return <GenShell label="Generate riddles" downloadName="riddles.txt" rows defaultCount="5"
    note="Classic riddles with the answer after each one — cover the answer while you guess!"
    generate={(n) => unique(Math.min(n, RIDDLES.length), () => { const [q,a] = pick(RIDDLES); return `${q}  (Answer: ${a})`; })} />;
}
