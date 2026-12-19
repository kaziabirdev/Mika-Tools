import { useState } from 'react';
import { Chips } from '../../components/texttool';
import { GenShell, unique } from '../../components/fungen';
import { pick } from '../../components/gen';

const TRUTHS = [
  'What is the funniest thing that has happened to you this year?',
  'What is a talent you have that nobody here knows about?',
  'What was your most embarrassing moment at school or work?',
  'What is the silliest fear you have?',
  'What is your guilty-pleasure song?',
  'What is the weirdest food you have ever tried?',
  'Who was your childhood hero?',
  'What is a movie that always makes you cry?',
  'What is the longest you have gone without sleep, and why?',
  'What is your most-used emoji, and what does it say about you?',
  'What is a compliment you still remember?',
  'What is the strangest dream you can remember?',
  'What is one thing you pretend to understand but do not?',
  'What was your favorite toy as a child?',
  'What is the best gift you have ever received?',
  'What is a small thing that instantly annoys you?',
  'What is your hidden snack stash food?',
  'What is the bravest thing you have ever done?',
  'What song do you know every word to?',
  'What is your most irrational superstition?',
];
const DARES = [
  'Do your best impression of a famous movie character for 30 seconds.',
  'Speak in an accent of the group\'s choice for the next two rounds.',
  'Dance with no music for one minute.',
  'Balance a book on your head and walk across the room.',
  'Sing the chorus of your favorite song, loudly.',
  'Act out an animal until someone guesses it.',
  'Talk without using the letter "e" for one minute.',
  'Do 10 jumping jacks while counting backward.',
  'Make up a 30-second advertisement for a spoon.',
  'Wear socks on your hands until your next turn.',
  'Tell a joke; if nobody laughs, do a silly dance.',
  'Draw a portrait of the person on your left with your eyes closed.',
  'Speak only in questions for the next two minutes.',
  'Pretend to be a news reporter describing this room.',
  'Hold a plank for 30 seconds.',
  'Invent a handshake with the person next to you.',
  'Mime brushing your teeth, then eating spaghetti.',
  'Say the alphabet backward as fast as you can.',
  'Act like a cat for one minute.',
  'Give a dramatic reading of the nearest label or sign.',
];

export default function TruthOrDareGenerator() {
  const [mode, setMode] = useState('both');
  return (
    <GenShell label="Generate prompts" downloadName="truth-or-dare.txt" rows defaultCount="5"
      note="Family-friendly prompts only — nothing embarrassing or unsafe. Anyone can pass on a prompt, no questions asked."
      controls={<Chips label="Mode" value={mode} onChange={setMode} options={[
        { id: 'both', label: 'Truth & dare mix' }, { id: 'truth', label: 'Truth only' }, { id: 'dare', label: 'Dare only' }]} />}
      generate={(n) => unique(n, () => {
        const truth = mode === 'truth' || (mode === 'both' && pick([true, false]));
        return truth ? `TRUTH: ${pick(TRUTHS)}` : `DARE: ${pick(DARES)}`;
      })}
    />
  );
}
