import { useState } from 'react';
import { Chips } from '../../components/texttool';
import { GenShell, unique } from '../../components/fungen';
import { pick } from '../../components/gen';

const COMPLIMENTS: Record<string, string[]> = {
  friend: [
    'You make ordinary days feel like good stories.',
    'Your laugh is genuinely contagious.',
    'You remember the small things people tell you — that is rare.',
    'Talking to you always makes the day feel lighter.',
    'You have a gift for making people feel included.',
    'Your advice has quietly saved me more than once.',
    'You are the person everyone hopes shows up.',
    'Your kindness is not an act; it is just who you are.',
    'You make hard things feel doable.',
    'The world is measurably better with you in it.',
    'You listen like it actually matters — because to you, it does.',
    'Your enthusiasm for other people\'s wins is beautiful.',
    'You have excellent taste in friends, obviously.',
    'You turn setbacks into stories worth telling.',
    'Being around you feels like a deep breath.',
  ],
  work: [
    'Your work is consistently thoughtful and reliable.',
    'You ask the questions that make the whole project better.',
    'Meetings are more productive when you are in them.',
    'You explain complicated things with unusual clarity.',
    'Your calm under pressure steadies the whole team.',
    'You notice problems early and fix them quietly.',
    'Your feedback is honest and genuinely helpful.',
    'You make new people feel welcome from day one.',
    'Your attention to detail has saved us more than once.',
    'You follow through — people trust your word.',
    'Your ideas regularly make the final result better.',
    'You bring energy to work that could otherwise feel routine.',
    'You are generous with credit and quick to help.',
    'Your organization makes everyone else\'s job easier.',
    'You handle difficult conversations with real grace.',
  ],
  partner: [
    'You make home feel like my favorite place.',
    'Your smile still does something to me.',
    'I love how your mind works.',
    'You make even grocery shopping fun.',
    'Thank you for believing in me before I did.',
    'Your hand is my favorite place for mine.',
    'You are my favorite notification.',
    'Life is simply better with you in it.',
    'I admire how kind you are when nobody is watching.',
    'You make me want to be a better person, gently.',
    'Your laugh is my favorite sound.',
    'Every ordinary day with you feels like a gift.',
    'You are beautiful in ways that have nothing to do with mirrors.',
    'I would choose you in every lifetime.',
    'You make hard days survivable and good days unforgettable.',
  ],
  self: [
    'You have survived every hard day so far — that is a perfect record.',
    'Your effort counts, even when results are slow.',
    'You are allowed to be a work in progress and a masterpiece at once.',
    'The way you keep going is quietly impressive.',
    'You have learned things this year that past-you needed.',
    'Resting is not quitting; it is refueling.',
    'Your kindness to others proves your heart works fine.',
    'Small steps are still steps.',
    'You do not have to earn your worth.',
    'Your curiosity is one of your best features.',
    'You handled something hard recently better than you think.',
    'Progress, not perfection — and you are progressing.',
    'You are more capable than your doubts suggest.',
    'Your story is not finished yet.',
    'Be as patient with yourself as you are with everyone else.',
  ],
};

export default function ComplimentGenerator() {
  const [who, setWho] = useState('friend');
  return (
    <GenShell label="Generate compliments" downloadName="compliments.txt" rows defaultCount="5"
      controls={<Chips label="For whom" value={who} onChange={setWho} options={[
        { id: 'friend', label: 'A friend' }, { id: 'work', label: 'A coworker' },
        { id: 'partner', label: 'A partner' }, { id: 'self', label: 'Myself' }]} />}
      generate={(n) => unique(Math.min(n, COMPLIMENTS[who].length), () => pick(COMPLIMENTS[who]))}
    />
  );
}
