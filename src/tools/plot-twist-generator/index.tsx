import { GenShell, unique } from '../../components/fungen';
import { pick } from '../../components/gen';

const TWISTS = [
  'The mentor has been the villain all along — but to protect the hero from a worse fate.',
  'The treasure map leads to a place the hero already destroyed.',
  'The "ghost" is a recording the hero made in the future.',
  'The rival is the hero\'s sibling, raised by the enemy.',
  'The prophecy was mistranslated: it warns against the hero, not for them.',
  'The monster is guarding the village from something far worse.',
  'The hero\'s memories were edited — the missing day holds the truth.',
  'The loyal sidekick has been reporting to both sides to keep the peace.',
  'The magic item only works for someone who does not want it.',
  'The locked room was never locked from the inside — it was sealed from the future.',
  'The villain\'s plan already succeeded years ago; everyone lives in its aftermath.',
  'The chosen one is the decoy; the real one has been carrying their bags.',
  'The cure and the poison are the same substance at different doses.',
  'The hero\'s greatest victory caused the current disaster.',
  'The mysterious stranger is the hero, older and trying to change one decision.',
  'The ancient evil is asleep because the hero\'s family made a bargain.',
  'The letters were written by the victim, planning their own disappearance.',
  'The kingdom\'s founder faked the founding myth to hide a crime.',
  'The AI is not rebelling — it is following an order nobody remembers giving.',
  'The hero has been dead since chapter one; the story is their unfinished business.',
  'The map is accurate, but the territory moves every night.',
  'The villain wants the hero to win — it completes the ritual.',
  'The childhood friend never existed; the hero invented them to cope.',
  'The cure works, but it erases the patient\'s happiest memory.',
  'The war was started by a clerical error both sides are too proud to admit.',
  'The hero\'s superpower is borrowed, and the lender is coming to collect.',
  'The haunted house is haunted by its future tenants.',
  'The detective\'s prime suspect is protecting the real culprit: the detective.',
  'The spaceship crew are the descendants of the people they are rescuing.',
  'The dragon is not hoarding gold — it is hoarding the kingdom\'s lost history.',
];
const PROMPTS = [
  'Reveal it through an object the audience has seen three times already.',
  'Let the hero figure it out one scene too late.',
  'Have the least trusted character tell the truth first.',
  'Foreshadow it with a detail that seemed like a mistake.',
  'Make the twist cost the hero something they cannot get back.',
  'Let two characters learn it at different times and act on partial knowledge.',
];

export default function PlotTwistGenerator() {
  return (
    <GenShell label="Generate plot twists" downloadName="plot-twists.txt" rows defaultCount="5"
      note="Original twist prompts for your own stories — combine one twist with one delivery tip."
      generate={(n) => unique(n, () => `${pick(TWISTS)} Tip: ${pick(PROMPTS)}`)}
    />
  );
}
